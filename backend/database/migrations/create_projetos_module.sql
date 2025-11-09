-- =====================================================
-- MÓDULO PROJETO - GESTÃO COMPLETA DE PROJETOS BBTS
-- =====================================================

-- Tabela principal de PROJETOS
CREATE TABLE IF NOT EXISTS projetos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    status VARCHAR(50) DEFAULT 'planejamento',
    data_inicio DATE,
    data_fim_prevista DATE,
    data_fim_real DATE,
    responsavel_id INTEGER REFERENCES users(id),
    prioridade VARCHAR(20) DEFAULT 'media',
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de PLANEJAMENTO
CREATE TABLE IF NOT EXISTS planejamentos (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    objetivo TEXT,
    escopo TEXT,
    recursos_necessarios TEXT,
    cronograma_planejado JSONB,
    riscos_identificados TEXT,
    plano_mitigacao TEXT,
    aprovado BOOLEAN DEFAULT FALSE,
    aprovado_por_id INTEGER REFERENCES users(id),
    aprovado_em TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de PREPARAÇÃO
CREATE TABLE IF NOT EXISTS preparacoes (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    materiais_ferramentas JSONB,
    equipe_designada JSONB,
    treinamentos_realizados JSONB,
    documentacao_tecnica JSONB,
    acesso_sistemas JSONB,
    infraestrutura_validada BOOLEAN DEFAULT FALSE,
    status_preparacao VARCHAR(50) DEFAULT 'iniciando',
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela principal de CHECKLIST (Pré-Implantação BBTS)
CREATE TABLE IF NOT EXISTS checklists (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    
    -- Informações Gerais
    nome_tecnico_bbts VARCHAR(255) NOT NULL,
    data_checklist DATE NOT NULL,
    data_agendamento_migracao DATE,
    qtd_equipamentos INTEGER,
    tipo_equipamentos VARCHAR(255),
    
    -- Equipamentos (JSONB para permitir array dinâmico)
    equipamentos JSONB, -- [{numero_serie: '', patrimonio: '', modelo: ''}]
    
    -- Seção 1: Materiais e Ferramentas
    secao1_equipamentos_comunicacao JSONB,
    secao1_ferramentas_manuais JSONB,
    secao1_cabos_acessorios JSONB,
    
    -- Seção 2: Infraestrutura Elétrica
    secao2_energia_rack JSONB,
    secao2_condicoes_sala JSONB,
    
    -- Seção 3: Etiquetagem
    secao3_equipamentos_antigos JSONB,
    secao3_fibras_uplink JSONB,
    secao3_cabos_cpe JSONB,
    secao3_portas_switches JSONB,
    
    -- Seção 4: Vistoria Visual
    secao4_tomadas JSONB,
    secao4_espaco_fisico JSONB,
    secao4_profundidade JSONB,
    secao4_parafusos JSONB,
    
    -- Seção 5: Registro Fotográfico
    secao5_fotos_antes JSONB, -- [{url: '', descricao: '', tipo: ''}]
    secao5_fotos_problemas JSONB,
    
    -- Seção 6: Comunicação
    secao6_antes_vistoria JSONB,
    secao6_checklist_ambiente JSONB,
    secao6_durante_vistoria JSONB,
    
    -- Seção 7: Critérios GO/NO-GO
    secao7_impedimentos_criticos JSONB,
    secao7_impedimentos_moderados JSONB,
    status_go_nogo VARCHAR(50), -- 'GO', 'NO-GO', 'PENDENTE'
    
    -- Seção 8: Aprovação
    secao8_checklist_final JSONB,
    aprovado BOOLEAN DEFAULT FALSE,
    aprovado_por_id INTEGER REFERENCES users(id),
    aprovado_em TIMESTAMP,
    observacoes_finais TEXT,
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de IMPLANTAÇÃO
CREATE TABLE IF NOT EXISTS implantacoes (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    checklist_id INTEGER REFERENCES checklists(id),
    
    -- Dados da Implantação
    data_implantacao TIMESTAMP,
    duracao_minutos INTEGER,
    equipe_execucao JSONB, -- [{user_id: '', nome: '', funcao: ''}]
    
    -- Etapas da Implantação
    etapas_executadas JSONB, -- [{etapa: '', status: '', inicio: '', fim: '', responsavel: ''}]
    
    -- Resultados
    switches_instalados JSONB, -- [{switch_id: '', status: '', observacoes: ''}]
    testes_realizados JSONB,
    incidentes JSONB, -- [{tipo: '', descricao: '', resolucao: '', gravidade: ''}]
    
    -- Status Final
    status_implantacao VARCHAR(50) DEFAULT 'agendada',
    sucesso BOOLEAN,
    rollback_necessario BOOLEAN DEFAULT FALSE,
    rollback_executado BOOLEAN DEFAULT FALSE,
    
    -- Documentação
    relatorio_final TEXT,
    fotos_pos_implantacao JSONB,
    assinaturas JSONB, -- [{nome: '', cargo: '', data: '', tipo: 'digital/fisica'}]
    
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Anexos (para todos os módulos)
CREATE TABLE IF NOT EXISTS projeto_anexos (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    modulo VARCHAR(50), -- 'planejamento', 'preparacao', 'checklist', 'implantacao'
    modulo_id INTEGER,
    tipo VARCHAR(50), -- 'foto', 'documento', 'planilha', 'diagrama'
    nome_arquivo VARCHAR(255),
    caminho_arquivo TEXT,
    tamanho_kb INTEGER,
    descricao TEXT,
    uploaded_by_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Comentários/Observações
CREATE TABLE IF NOT EXISTS projeto_comentarios (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    modulo VARCHAR(50),
    modulo_id INTEGER,
    comentario TEXT NOT NULL,
    user_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Histórico de Mudanças
CREATE TABLE IF NOT EXISTS projeto_historico (
    id SERIAL PRIMARY KEY,
    projeto_id INTEGER REFERENCES projetos(id) ON DELETE CASCADE,
    modulo VARCHAR(50),
    acao VARCHAR(100),
    dados_anteriores JSONB,
    dados_novos JSONB,
    user_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_projetos_status ON projetos(status);
CREATE INDEX IF NOT EXISTS idx_projetos_responsavel ON projetos(responsavel_id);
CREATE INDEX IF NOT EXISTS idx_planejamentos_projeto ON planejamentos(projeto_id);
CREATE INDEX IF NOT EXISTS idx_preparacoes_projeto ON preparacoes(projeto_id);
CREATE INDEX IF NOT EXISTS idx_checklists_projeto ON checklists(projeto_id);
CREATE INDEX IF NOT EXISTS idx_implantacoes_projeto ON implantacoes(projeto_id);
CREATE INDEX IF NOT EXISTS idx_projeto_anexos_projeto ON projeto_anexos(projeto_id);
CREATE INDEX IF NOT EXISTS idx_projeto_comentarios_projeto ON projeto_comentarios(projeto_id);
CREATE INDEX IF NOT EXISTS idx_projeto_historico_projeto ON projeto_historico(projeto_id);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_projetos_timestamp BEFORE UPDATE ON projetos
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_planejamentos_timestamp BEFORE UPDATE ON planejamentos
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_preparacoes_timestamp BEFORE UPDATE ON preparacoes
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_checklists_timestamp BEFORE UPDATE ON checklists
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

CREATE TRIGGER update_implantacoes_timestamp BEFORE UPDATE ON implantacoes
FOR EACH ROW EXECUTE FUNCTION update_timestamp();

-- Comentários nas tabelas
COMMENT ON TABLE projetos IS 'Tabela principal de projetos de migração/implantação';
COMMENT ON TABLE planejamentos IS 'Fase de planejamento dos projetos';
COMMENT ON TABLE preparacoes IS 'Fase de preparação e validação de recursos';
COMMENT ON TABLE checklists IS 'Checklist pré-implantação BBTS baseado no POP 25.1';
COMMENT ON TABLE implantacoes IS 'Registro da execução da implantação';
COMMENT ON TABLE projeto_anexos IS 'Arquivos anexados aos projetos';
COMMENT ON TABLE projeto_comentarios IS 'Comentários e observações dos projetos';
COMMENT ON TABLE projeto_historico IS 'Histórico de alterações dos projetos';