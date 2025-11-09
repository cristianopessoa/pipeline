-- Adicionar novos campos à tabela switches para o POP 2025

-- Campos de Identificação
ALTER TABLE switches ADD COLUMN IF NOT EXISTS patrimonio_bb VARCHAR(8) NULL;

-- Campos de Rede
ALTER TABLE switches ADD COLUMN IF NOT EXISTS ip_gerenciamento VARCHAR(18) NULL;
ALTER TABLE switches ADD COLUMN IF NOT EXISTS vlan_gerenciamento INTEGER NULL;
ALTER TABLE switches ADD COLUMN IF NOT EXISTS gateway VARCHAR(15) NULL;

-- Python Scripts
ALTER TABLE switches ADD COLUMN IF NOT EXISTS python_scripts TEXT[] NULL;

-- Stack Configuration
ALTER TABLE switches ADD COLUMN IF NOT EXISTS stack_configurado BOOLEAN DEFAULT FALSE;
ALTER TABLE switches ADD COLUMN IF NOT EXISTS stack_id INTEGER NULL CHECK (stack_id IN (1, 2, 3));
ALTER TABLE switches ADD COLUMN IF NOT EXISTS stack_role VARCHAR(10) NULL CHECK (stack_role IN ('master', 'backup', 'slave'));
ALTER TABLE switches ADD COLUMN IF NOT EXISTS stack_priority INTEGER DEFAULT 100;

-- Documentação
ALTER TABLE switches ADD COLUMN IF NOT EXISTS foto_url VARCHAR(500) NULL;
ALTER TABLE switches ADD COLUMN IF NOT EXISTS manual_url VARCHAR(500) NULL;
ALTER TABLE switches ADD COLUMN IF NOT EXISTS datasheet_url VARCHAR(500) NULL;

-- NCE Campus
ALTER TABLE switches ADD COLUMN IF NOT EXISTS nce_campus_id VARCHAR(255) NULL;

-- Atualizar constraint de status para incluir 'manutencao'
ALTER TABLE switches DROP CONSTRAINT IF EXISTS switches_status_check;
ALTER TABLE switches ADD CONSTRAINT switches_status_check 
    CHECK (status IN ('estoque', 'preparado', 'instalado', 'producao', 'rollback', 'manutencao'));

-- Comentários
COMMENT ON COLUMN switches.patrimonio_bb IS 'Número de patrimônio BB (8 dígitos)';
COMMENT ON COLUMN switches.ip_gerenciamento IS 'IP de gerenciamento do switch';
COMMENT ON COLUMN switches.vlan_gerenciamento IS 'VLAN de gerenciamento';
COMMENT ON COLUMN switches.gateway IS 'Gateway padrão';
COMMENT ON COLUMN switches.python_scripts IS 'Scripts Python aplicados';
COMMENT ON COLUMN switches.stack_configurado IS 'Indica se o switch está em stack';
COMMENT ON COLUMN switches.stack_id IS 'ID do stack (1, 2 ou 3)';
COMMENT ON COLUMN switches.stack_role IS 'Papel no stack (master, backup, slave)';
COMMENT ON COLUMN switches.stack_priority IS 'Prioridade no stack (padrão 100)';
COMMENT ON COLUMN switches.foto_url IS 'URL da foto do equipamento';
COMMENT ON COLUMN switches.manual_url IS 'URL do manual em PDF';
COMMENT ON COLUMN switches.datasheet_url IS 'URL do datasheet';
COMMENT ON COLUMN switches.nce_campus_id IS 'ID no NCE Campus (ferramenta Huawei)';

SELECT 'Tabela switches atualizada com sucesso!' AS status;