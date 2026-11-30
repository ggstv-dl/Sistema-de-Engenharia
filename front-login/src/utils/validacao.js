import limites from '../../../shared/limites.json';
export { limites };
export const EMAIL_REGEX = new RegExp(limites.email.pattern);
export function validarCliente({ nome, email, telefone }) {
  const erros = {};
  if (nome.trim().length < limites.nome.min || nome.trim().length > limites.nome.max) erros.nome = 'O nome deve ter entre 2 e 100 caracteres.';
  if (email.trim().length > limites.email.max || !EMAIL_REGEX.test(email.trim())) erros.email = 'Informe um endereço de e-mail válido.';
  const digitos = telefone.replace(/\D/g, '');
  if (digitos.length < limites.telefone.min || digitos.length > limites.telefone.max) erros.telefone = 'O telefone deve conter de 10 a 13 dígitos.';
  return erros;
}
export function validarAcesso({ mode, nome, email, senha, confirmar }) {
  const erros = {};
  if (mode === 'criar' && (nome.trim().length < limites.nome.min || nome.trim().length > limites.nome.max)) erros.nome = 'O nome deve ter entre 2 e 100 caracteres.';
  if (!email.trim() || email.trim().length > limites.email.max || !EMAIL_REGEX.test(email.trim())) erros.email = 'Informe um endereço de e-mail válido.';
  if (!senha) erros.senha = 'Informe sua senha.';
  else if (mode === 'criar' && (senha.length < limites.senha.min || new TextEncoder().encode(senha).length > limites.senha.maxBytes)) erros.senha = 'Use ao menos 8 caracteres e no máximo 72 bytes na senha.';
  if (mode === 'criar' && senha && confirmar !== senha) erros.confirmar = 'As senhas não são iguais.';
  return erros;
}
