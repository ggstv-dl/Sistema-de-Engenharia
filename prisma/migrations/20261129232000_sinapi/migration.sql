CREATE TABLE "SinapiTabela" (
 "id" TEXT PRIMARY KEY, "engenheiroId" TEXT NOT NULL, "uf" TEXT NOT NULL, "competencia" TEXT NOT NULL,
 "regime" TEXT NOT NULL, "fonte" TEXT NOT NULL, "hash" TEXT NOT NULL, "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY ("engenheiroId") REFERENCES "Engenheiro"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SinapiTabela_engenheiroId_uf_competencia_regime_hash_key" ON "SinapiTabela"("engenheiroId","uf","competencia","regime","hash");
CREATE INDEX "SinapiTabela_engenheiroId_criadoEm_idx" ON "SinapiTabela"("engenheiroId","criadoEm");
CREATE TABLE "SinapiItem" (
 "id" TEXT PRIMARY KEY, "tabelaId" TEXT NOT NULL, "codigo" TEXT NOT NULL, "descricao" TEXT NOT NULL, "unidade" TEXT NOT NULL,
 "preco" DECIMAL(12,2), FOREIGN KEY ("tabelaId") REFERENCES "SinapiTabela"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "SinapiItem_tabelaId_codigo_key" ON "SinapiItem"("tabelaId","codigo");
