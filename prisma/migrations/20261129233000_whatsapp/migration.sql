CREATE TABLE "WhatsappEnvio" (
 "id" TEXT PRIMARY KEY, "engenheiroId" TEXT NOT NULL, "orcamentoId" TEXT, "chave" TEXT NOT NULL,
 "destinatario" TEXT NOT NULL, "mensagem" TEXT NOT NULL, "revisao" INTEGER NOT NULL,
 "provedorId" TEXT, "status" TEXT NOT NULL DEFAULT 'processando', "erro" TEXT,
 "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("engenheiroId") REFERENCES "Engenheiro"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 FOREIGN KEY ("orcamentoId") REFERENCES "Orcamento"("id") ON DELETE SET NULL ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "WhatsappEnvio_provedorId_key" ON "WhatsappEnvio"("provedorId");
CREATE UNIQUE INDEX "WhatsappEnvio_engenheiroId_chave_key" ON "WhatsappEnvio"("engenheiroId","chave");
CREATE INDEX "WhatsappEnvio_engenheiroId_criadoEm_idx" ON "WhatsappEnvio"("engenheiroId","criadoEm");
CREATE TABLE "WhatsappEvento" ("id" TEXT PRIMARY KEY,"status" TEXT NOT NULL,"timestamp" BIGINT NOT NULL,"erro" TEXT,"criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP);
