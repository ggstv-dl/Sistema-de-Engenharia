CREATE TABLE "Art" (
 "id" TEXT PRIMARY KEY, "projetoId" TEXT NOT NULL, "engenheiroId" TEXT NOT NULL,
 "registroProfissional" TEXT NOT NULL, "uf" TEXT NOT NULL, "atividade" TEXT NOT NULL, "objeto" TEXT NOT NULL,
 "valorContrato" DECIMAL(12,2) NOT NULL, "dataInicio" TEXT NOT NULL, "dataFim" TEXT,
 "status" TEXT NOT NULL DEFAULT 'rascunho', "numero" TEXT, "dataRegistro" TEXT, "anexoId" TEXT,
 "observacoes" TEXT, "revisao" INTEGER NOT NULL DEFAULT 1,
 "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("projetoId") REFERENCES "Projeto"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 FOREIGN KEY ("engenheiroId") REFERENCES "Engenheiro"("id") ON DELETE CASCADE ON UPDATE CASCADE,
 FOREIGN KEY ("anexoId") REFERENCES "Arquivo"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
CREATE INDEX "Art_engenheiroId_criadoEm_idx" ON "Art"("engenheiroId","criadoEm");
