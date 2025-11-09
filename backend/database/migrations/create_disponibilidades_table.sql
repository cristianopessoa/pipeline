-- Tabela de Disponibilidades
-- Armazena os horários disponíveis de cada analista por dia da semana

CREATE TABLE IF NOT EXISTS disponibilidades (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL,
    dia_semana VARCHAR(20) NOT NULL CHECK (dia_semana IN ('segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado')),
    horario_inicio TIME NOT NULL,
    horario_fim TIME NOT NULL,
    data_inicio DATE NOT NULL,
    data_fim DATE NULL,
    observacoes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_disponibilidades_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT check_horario_valido CHECK (horario_fim > horario_inicio)
);

-- Índices para melhorar performance
CREATE INDEX IF NOT EXISTS idx_disponibilidades_user_id ON disponibilidades(user_id);
CREATE INDEX IF NOT EXISTS idx_disponibilidades_dia_semana ON disponibilidades(dia_semana);
CREATE INDEX IF NOT EXISTS idx_disponibilidades_datas ON disponibilidades(data_inicio, data_fim);

-- Comentários
COMMENT ON TABLE disponibilidades IS 'Armazena a disponibilidade de horários dos analistas por dia da semana';
COMMENT ON COLUMN disponibilidades.dia_semana IS 'Dia da semana (segunda a sabado)';
COMMENT ON COLUMN disponibilidades.horario_inicio IS 'Horário de início da disponibilidade';
COMMENT ON COLUMN disponibilidades.horario_fim IS 'Horário de fim da disponibilidade';
COMMENT ON COLUMN disponibilidades.data_inicio IS 'Data de início da vigência desta disponibilidade';
COMMENT ON COLUMN disponibilidades.data_fim IS 'Data de fim da vigência (NULL = indefinido)';

SELECT 'Tabela disponibilidades criada com sucesso!' AS status;