-- Transformar tabela agencias em sites com novos campos

-- Renomear tabela
ALTER TABLE IF EXISTS agencias RENAME TO sites;

-- Adicionar novos campos
ALTER TABLE sites 
ADD COLUMN IF NOT EXISTS campus VARCHAR(255),
ADD COLUMN IF NOT EXISTS sigla VARCHAR(50),
ADD COLUMN IF NOT EXISTS tipo_site VARCHAR(20) DEFAULT 'normal', -- 'normal' ou 'core'
ADD COLUMN IF NOT EXISTS qtd_switch_core INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS qtd_switch_distribuicao INTEGER DEFAULT 2,
ADD COLUMN IF NOT EXISTS qtd_switch_acesso INTEGER DEFAULT 2;

-- Comentários
COMMENT ON TABLE sites IS 'Tabela de sites (antigo agencias) com informações de topologia';
COMMENT ON COLUMN sites.campus IS 'Nome do site';
COMMENT ON COLUMN sites.sigla IS 'Sigla do site';
COMMENT ON COLUMN sites.tipo_site IS 'Tipo do site: normal ou core';
COMMENT ON COLUMN sites.qtd_switch_core IS 'Quantidade de switches core (apenas para sites core)';
COMMENT ON COLUMN sites.qtd_switch_distribuicao IS 'Quantidade de switches de distribuição';
COMMENT ON COLUMN sites.qtd_switch_acesso IS 'Quantidade de switches de acesso';