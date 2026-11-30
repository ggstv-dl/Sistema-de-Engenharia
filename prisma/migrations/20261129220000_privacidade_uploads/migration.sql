ALTER TABLE "Cliente" ADD COLUMN "donoId" TEXT;
DROP INDEX "Cliente_email_key";
CREATE INDEX "Cliente_email_idx" ON "Cliente"("email");
CREATE TABLE "ClienteAcesso" (
  "clienteId" TEXT NOT NULL,
  "engenheiroId" TEXT NOT NULL,
  CONSTRAINT "ClienteAcesso_pkey" PRIMARY KEY ("clienteId", "engenheiroId")
);
CREATE INDEX "ClienteAcesso_engenheiroId_idx" ON "ClienteAcesso"("engenheiroId");
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_donoId_fkey" FOREIGN KEY ("donoId") REFERENCES "Engenheiro"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ClienteAcesso" ADD CONSTRAINT "ClienteAcesso_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ClienteAcesso" ADD CONSTRAINT "ClienteAcesso_engenheiroId_fkey" FOREIGN KEY ("engenheiroId") REFERENCES "Engenheiro"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- Migração conservadora: somente os engenheiros já vinculados ganham acesso.
INSERT INTO "ClienteAcesso" ("clienteId", "engenheiroId")
SELECT DISTINCT "clienteId", "engenheiroId" FROM "Projeto" WHERE "engenheiroId" IS NOT NULL;
UPDATE "Cliente" c SET "donoId" = p.id FROM (
  SELECT "clienteId", min("engenheiroId") AS id FROM "Projeto"
  WHERE "engenheiroId" IS NOT NULL GROUP BY "clienteId" HAVING count(DISTINCT "engenheiroId") = 1
) p WHERE c.id = p."clienteId";
-- Clientes sem projeto ficam preservados e sem acesso até atribuição administrativa explícita.
ALTER TABLE "Arquivo" ADD COLUMN "temporario" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Arquivo" ADD COLUMN "loteId" TEXT;
ALTER TABLE "DiarioObra" ADD COLUMN "chaveRequisicao" TEXT;
CREATE UNIQUE INDEX "DiarioObra_engenheiroId_chaveRequisicao_key" ON "DiarioObra"("engenheiroId", "chaveRequisicao");
CREATE INDEX "Arquivo_temporario_criadoEm_idx" ON "Arquivo"("temporario", "criadoEm");
CREATE UNIQUE INDEX "Arquivo_projetoId_loteId_nome_key" ON "Arquivo"("projetoId", "loteId", "nome");
