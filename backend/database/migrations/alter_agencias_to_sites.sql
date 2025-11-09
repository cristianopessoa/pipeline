-- Renomear tabela agencias para sites e adicionar novos campos

-- Renomear tabela
ALTER TABLE agencias RENAME TO sites;

-- Adicionar novos campos
ALTER TABLE sites ADD COLUMN IF NOT EXISTS campus_nome VARCHAR(255) NULL;
ALTER TABLE sites ADD COLUMN IF NOT EXISTS sigla VARCHAR(10) NULL;

-- Campos de quantidade de switches (separados por tipo)
ALTER TABLE sites ADD COLUMN IF NOT EXISTS qtd_switches_distribuicao INTEGER DEFAULT 2;
ALTER TABLE sites ADD COLUMN IF NOT EXISTS qtd_switches_acesso INTEGER DEFAULT 2;
ALTER TABLE sites ADD COLUMN IF NOT EXISTS tem_switch_core BOOLEAN DEFAULT FALSE;

-- Datas de preparação e migração
ALTER TABLE sites ADD COLUMN IF NOT EXISTS data_preparacao DATE NULL;
ALTER TABLE sites ADD COLUMN IF NOT EXISTS data_migracao DATE NULL;

-- Renomear índices
ALTER INDEX IF EXISTS idx_agencias_codigo RENAME TO idx_sites_codigo;
ALTER INDEX IF EXISTS idx_agencias_status RENAME TO idx_sites_status;

-- Renomear constraints (foreign keys em outras tabelas)
-- Switches
ALTER TABLE switches DROP CONSTRAINT IF EXISTS fk_switches_agencia;
ALTER TABLE switches RENAME COLUMN agencia_id TO site_id;
ALTER TABLE switches ADD CONSTRAINT fk_switches_site 
    FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE SET NULL;

-- Fluxos
ALTER TABLE fluxos DROP CONSTRAINT IF EXISTS fk_fluxos_agencia;
ALTER TABLE fluxos RENAME COLUMN agencia_id TO site_id;
ALTER TABLE fluxos ADD CONSTRAINT fk_fluxos_site 
    FOREIGN KEY (site_id) REFERENCES sites(id) ON DELETE CASCADE;

-- Comentários
COMMENT ON TABLE sites IS 'Sites/Agências/Campus onde os switches serão instalados';
COMMENT ON COLUMN sites.campus_nome IS 'Nome do campus/local';
COMMENT ON COLUMN sites.sigla IS 'Sigla do site';
COMMENT ON COLUMN sites.qtd_switches_distribuicao IS 'Quantidade de switches de distribuição (padrão: 2)';
COMMENT ON COLUMN sites.qtd_switches_acesso IS 'Quantidade de switches de acesso (padrão: 2)';
COMMENT ON COLUMN sites.tem_switch_core IS 'Indica se o site tem switch core';
COMMENT ON COLUMN sites.data_preparacao IS 'Data de preparação do site';
COMMENT ON COLUMN sites.data_migracao IS 'Data da migração do site';

SELECT 'Tabela renomeada para sites e campos adicionados com sucesso!' AS status;