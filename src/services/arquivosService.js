const fs = require('node:fs/promises');
const path = require('node:path');
const prisma = require('../lib/prisma');
const ErroHttp = require('../lib/erroHttp');
const armazenamento = require('./armazenamentoService');
const env = require('../config/env');

const camposArquivo = { id: true, nome: true, tipo: true, caminho: true, versao: true };
const assinaturas = {
  pdf: Buffer.from('%PDF'),
  png: Buffer.from([0x89, 0x50, 0x4e, 0x47]),
  jpg: Buffer.from([0xff, 0xd8, 0xff]),
  jpeg: Buffer.from([0xff, 0xd8, 0xff]),
};

async function verificarConteudo(arquivo, tipo) {
  const assinatura = assinaturas[tipo];
  if (!assinatura) return;

  const descritor = await fs.open(arquivo.path, 'r');
  const inicio = Buffer.alloc(assinatura.length);
  try {
    const { bytesRead } = await descritor.read(inicio, 0, inicio.length, 0);
    if (bytesRead !== assinatura.length || !inicio.equals(assinatura)) {
      throw new ErroHttp(400, 'O conteúdo do arquivo não corresponde ao tipo informado.');
    }
  } finally {
    await descritor.close();
  }
}

/**
 * Verifica se o projeto pertence ao engenheiro antes de receber ou listar arquivos.
 * @param {string} id - Identificador do projeto
 * @param {string} engenheiroId - Identificador do token autenticado
 * @returns {Promise<void>}
 * @throws {ErroHttp} 404 se o projeto não existir ou pertencer a outro engenheiro
 */
async function verificarProjeto(id, engenheiroId) {
  const projeto = await prisma.projeto.findFirst({
    where: { id, engenheiroId },
    select: { id: true },
  });

  if (!projeto) throw new ErroHttp(404, 'Projeto não encontrado.');
}

/**
 * Valida o conteúdo e cria uma versão sem modificar os arquivos anteriores.
 * @param {string} projetoId - Projeto autorizado antes do upload
 * @param {object} arquivo - Arquivo recebido pelo multer
 * @returns {Promise<object>} Identificação, nome, tipo, caminho e versão do arquivo
 */
async function criar(projetoId, arquivo, { temporario = false, loteId = null } = {}) {
  let driver;
  let confirmado = false;
  try {
    const nome = path.basename(arquivo.originalname).replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim().slice(0, 150);
    // O modo insensitive usa ILIKE; nomes com curingas devem continuar literais.
    const nomeConsulta = nome.replace(/[\\%_]/g, (caractere) => '\\' + caractere);
    const tipo = path.extname(arquivo.filename).slice(1).toLowerCase();
    await verificarConteudo(arquivo, tipo);
    driver = env.storageDriver;
    // A transferência ocorre antes da transação para não segurar a trava durante a rede.
    await armazenamento.salvar(arquivo);

    const resultado = await prisma.$transaction(async (transacao) => {
      // Serializa uploads do projeto para impedir versões repetidas em requisições simultâneas.
      await transacao.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${projetoId}))`;
      if (loteId) {
        const existente = await transacao.arquivo.findFirst({ where: { projetoId, loteId, nome }, select: camposArquivo });
        if (existente) {
          return existente;
        }
      }
      const anterior = await transacao.arquivo.findFirst({
        where: { projetoId, nome: { equals: nomeConsulta, mode: 'insensitive' } },
        select: { versao: true },
        orderBy: { versao: 'desc' },
      });

      return transacao.arquivo.create({
        data: {
          projetoId,
          temporario,
          loteId,
          nome,
          tipo,
          caminho: `/uploads/${arquivo.filename}`,
          armazenamento: driver,
          versao: (anterior?.versao ?? 0) + 1,
        },
        select: camposArquivo,
      });
    });
    confirmado = resultado.caminho === `/uploads/${arquivo.filename}`;
    if (!confirmado) await armazenamento.remover(driver, arquivo.filename).catch(() => console.error('Falha ao remover cópia de upload repetido.'));
    return resultado;
  } catch (erro) {
    if (driver && !confirmado) await armazenamento.remover(driver, arquivo.filename).catch(() => console.error('Falha ao limpar upload não confirmado.'));
    throw erro;
  } finally {
    if (driver === 'supabase' || !confirmado) await fs.unlink(arquivo.path).catch(() => {});
  }
}

/**
 * Lista as versões do projeto por nome sem diferenciar caixa e por versão decrescente.
 * @param {string} projetoId - Projeto autorizado antes da consulta
 * @returns {Promise<object[]>} Arquivos com identificação, versão e data de criação
 */
async function listar(projetoId) {
  const arquivos = await prisma.arquivo.findMany({
    where: { projetoId, temporario: false },
    select: { ...camposArquivo, criadoEm: true },
  });

  return arquivos.sort((a, b) => a.nome.toLowerCase().localeCompare(b.nome.toLowerCase(), 'pt-BR') || b.versao - a.versao);
}

async function obterConteudo(nome, engenheiroId) {
  if (nome !== path.basename(nome)) throw new ErroHttp(404, 'Arquivo não encontrado.');
  const arquivo = await prisma.arquivo.findFirst({ where: { caminho: `/uploads/${nome}`, projeto: { engenheiroId } } });
  if (!arquivo) throw new ErroHttp(404, 'Arquivo não encontrado.');
  return arquivo;
}
async function limparTemporarios() {
  const limite = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const expirados = await prisma.arquivo.findMany({ where: { temporario: true, criadoEm: { lt: limite } } });
  for (const arquivo of expirados) {
    // A trava por projeto também é usada na confirmação do diário.
    await prisma.$transaction(async db => {
      await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${arquivo.projetoId}))`;
      const atual = await db.arquivo.findFirst({ where: { id: arquivo.id, temporario: true, criadoEm: { lt: limite } } });
      if (!atual) return;
      await armazenamento.remover(atual.armazenamento, path.basename(atual.caminho));
      await db.arquivo.delete({ where: { id: atual.id } });
    }, { timeout: 45000 });
  }
}
module.exports = { verificarProjeto, criar, listar, obterConteudo, limparTemporarios };
