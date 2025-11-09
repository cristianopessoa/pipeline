-- =====================================================
-- SISTEMA DE TAREFAS - SUBSTITUINDO PROJETOS
-- =====================================================

-- Tabela principal de TAREFAS
CREATE TABLE IF NOT EXISTS tarefas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    tipo VARCHAR(50) NOT NULL, -- 'preparacao', 'migracao', 'implementacao', 'manutencao'
    fase VARCHAR(50), -- 'fase_1', 'fase_2', 'fase_3', 'fase_4'
    subtarefa_de INTEGER REFERENCES tarefas(id) ON DELETE CASCADE,
    
    -- Responsável
    analista_id INTEGER REFERENCES users(id),
    analista_nome VARCHAR(255),
    
    -- Status e Prioridade
    status VARCHAR(50) DEFAULT 'pendente', -- 'pendente', 'em_andamento', 'pausada', 'concluida', 'cancelada'
    prioridade VARCHAR(20) DEFAULT 'media', -- 'baixa', 'media', 'alta', 'critica'
    
    -- Tracking de Tempo
    tempo_estimado_minutos INTEGER DEFAULT 0,
    tempo_total_minutos INTEGER DEFAULT 0,
    data_inicio TIMESTAMP,
    data_conclusao TIMESTAMP,
    
    -- Dados específicos da tarefa
    dados_tarefa JSONB, -- Dados específicos conforme o tipo de tarefa
    checklist_items JSONB, -- Lista de itens do checklist se aplicável
    
    -- Sites/Equipamentos relacionados
    site_id INTEGER,
    site_nome VARCHAR(255),
    equipamentos JSONB,
    
    -- Metadados
    ordem INTEGER DEFAULT 0,
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de REGISTROS DE TEMPO (Time Tracking)
CREATE TABLE IF NOT EXISTS tarefa_time_logs (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id) ON DELETE CASCADE,
    analista_id INTEGER REFERENCES users(id),
    analista_nome VARCHAR(255),
    
    -- Tempo
    inicio TIMESTAMP NOT NULL,
    fim TIMESTAMP,
    duracao_minutos INTEGER,
    
    -- Status do log
    tipo VARCHAR(20) DEFAULT 'trabalho', -- 'trabalho', 'pausa'
    motivo_pausa TEXT, -- Comentário quando pausar
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de COMENTÁRIOS das Tarefas
CREATE TABLE IF NOT EXISTS tarefa_comentarios (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    user_nome VARCHAR(255),
    comentario TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'geral', -- 'geral', 'tecnico', 'alerta', 'resolucao'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de ANEXOS das Tarefas
CREATE TABLE IF NOT EXISTS tarefa_anexos (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id) ON DELETE CASCADE,
    nome_arquivo VARCHAR(255),
    caminho_arquivo TEXT,
    tipo VARCHAR(50), -- 'foto', 'documento', 'planilha', 'diagrama', 'log'
    tamanho_kb INTEGER,
    descricao TEXT,
    uploaded_by_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de HISTÓRICO de Mudanças
CREATE TABLE IF NOT EXISTS tarefa_historico (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id) ON DELETE CASCADE,
    acao VARCHAR(100), -- 'criada', 'iniciada', 'pausada', 'retomada', 'concluida', 'atualizada'
    campo_alterado VARCHAR(100),
    valor_anterior TEXT,
    valor_novo TEXT,
    user_id INTEGER REFERENCES users(id),
    user_nome VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_tarefas_status ON tarefas(status);
CREATE INDEX IF NOT EXISTS idx_tarefas_analista ON tarefas(analista_id);
CREATE INDEX IF NOT EXISTS idx_tarefas_tipo ON tarefas(tipo);
CREATE INDEX IF NOT EXISTS idx_tarefas_fase ON tarefas(fase);
CREATE INDEX IF NOT EXISTS idx_tarefas_site ON tarefas(site_id);
CREATE INDEX IF NOT EXISTS idx_tarefa_time_logs_tarefa ON tarefa_time_logs(tarefa_id);
CREATE INDEX IF NOT EXISTS idx_tarefa_time_logs_analista ON tarefa_time_logs(analista_id);
CREATE INDEX IF NOT EXISTS idx_tarefa_comentarios_tarefa ON tarefa_comentarios(tarefa_id);
CREATE INDEX IF NOT EXISTS idx_tarefa_anexos_tarefa ON tarefa_anexos(tarefa_id);
CREATE INDEX IF NOT EXISTS idx_tarefa_historico_tarefa ON tarefa_historico(tarefa_id);

-- Triggers para updated_at
CREATE TRIGGER update_tarefas_timestamp BEFORE UPDATE ON tarefas
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Views úteis

-- View de Tarefas com Tempo Total
CREATE OR REPLACE VIEW tarefas_com_tempo AS
SELECT 
    t.*,
    COALESCE(SUM(tl.duracao_minutos), 0) as tempo_trabalhado_minutos,
    COUNT(DISTINCT tl.id) as total_sessoes,
    COUNT(DISTINCT CASE WHEN tl.tipo = 'pausa' THEN tl.id END) as total_pausas
FROM tarefas t
LEFT JOIN tarefa_time_logs tl ON t.id = tl.tarefa_id
GROUP BY t.id;

-- View de Tarefas Ativas (em andamento ou pausadas)
CREATE OR REPLACE VIEW tarefas_ativas AS
SELECT * FROM tarefas
WHERE status IN ('em_andamento', 'pausada')
ORDER BY updated_at DESC;

-- Comentários nas tabelas
COMMENT ON TABLE tarefas IS 'Tabela principal de tarefas do sistema - substitui projetos';
COMMENT ON TABLE tarefa_time_logs IS 'Registro de tempo trabalhado em cada tarefa';
COMMENT ON TABLE tarefa_comentarios IS 'Comentários e observações das tarefas';
COMMENT ON TABLE tarefa_anexos IS 'Arquivos anexados às tarefas';
COMMENT ON TABLE tarefa_historico IS 'Histórico de alterações das tarefas';

COMMENT ON COLUMN tarefas.tempo_total_minutos IS 'Tempo total acumulado em minutos';
COMMENT ON COLUMN tarefas.tipo IS 'Tipo da tarefa: preparacao, migracao, implementacao, manutencao';
COMMENT ON COLUMN tarefas.fase IS 'Fase da tarefa: fase_1, fase_2, fase_3, fase_4';
COMMENT ON COLUMN tarefa_time_logs.tipo IS 'Tipo do registro: trabalho ou pausa';
COMMENT ON COLUMN tarefa_time_logs.duracao_minutos IS 'Duração calculada em minutos';