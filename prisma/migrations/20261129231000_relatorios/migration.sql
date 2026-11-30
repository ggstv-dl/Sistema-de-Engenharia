CREATE TABLE "Relatorio" (
 "id" TEXT NOT NULL PRIMARY KEY, "engenheiroId" TEXT NOT NULL, "tipo" TEXT NOT NULL,
 "titulo" TEXT NOT NULL, "projeto" TEXT NOT NULL, "de" TEXT, "ate" TEXT, "formato" TEXT NOT NULL,
 "conteudo" JSONB NOT NULL, "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "Relatorio_engenheiroId_fkey" FOREIGN KEY ("engenheiroId") REFERENCES "Engenheiro"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX "Relatorio_engenheiroId_criadoEm_idx" ON "Relatorio"("engenheiroId", "criadoEm");
