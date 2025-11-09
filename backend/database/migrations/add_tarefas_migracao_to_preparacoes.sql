-- Adicionar campo tarefas_migracao à tabela preparacoes
-- Este campo armazenará o progresso do fluxo de migração

ALTER TABLE preparacoes 
ADD COLUMN IF NOT EXISTS tarefas_migracao JSONB DEFAULT '{}';

COMMENT ON COLUMN preparacoes.tarefas_migracao IS 'Estado das tarefas do fluxo de migração (checkboxes)';