-- Arquivos existentes continuam no disco; novos uploads podem usar o bucket privado.
ALTER TABLE "Arquivo" ADD COLUMN "armazenamento" TEXT NOT NULL DEFAULT 'local';
