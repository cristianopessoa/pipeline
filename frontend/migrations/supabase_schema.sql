-- Schema para Supabase - RedeMan Pipeline
-- Execute este script no SQL Editor do Supabase Dashboard
-- URL: https://meuprojeto.supabase.co
-- Certifique-se de que a autenticação está configurada (RLS pode ser ativada depois)

-- Habilitar RLS (Row Level Security) para segurança (opcional inicialmente)
-- ALTER DATABASE postgres SET app.settings.jwt_secret TO 'sua_jwt_secret_aqui';

-- Tabela: users (Analistas/Usuários)
CREATE TABLE IF NOT EXISTS public.users (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    cargo TEXT DEFAULT 'analista',
    nivel TEXT,
    certificacao TEXT,
    disponibilidade TEXT,
    modalidade TEXT,
    foto TEXT,
    status BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: sites (Agências/Sites)
CREATE TABLE IF NOT EXISTS public.sites (
    id BIGSERIAL PRIMARY KEY,
    codigo TEXT UNIQUE NOT NULL,
    nome TEXT NOT NULL,
    sigla TEXT,
    tipo_site TEXT DEFAULT 'normal',
    qtd_switch_core INTEGER DEFAULT 0,
    qtd_switch_distribuicao INTEGER DEFAULT 2,
    qtd_switch_acesso INTEGER DEFAULT 2,
    cidade TEXT,
    estado TEXT,
    campus TEXT,
    status TEXT DEFAULT 'aguardando',
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: switches (Dispositivos)
CREATE TABLE IF NOT EXISTS public.switches (
    id BIGSERIAL PRIMARY KEY,
    numero_serie TEXT UNIQUE NOT NULL,
    modelo TEXT NOT NULL,
    hostname TEXT,
    site_codigo TEXT REFERENCES public.sites(codigo),
    role TEXT DEFAULT 'acesso',
    status TEXT DEFAULT 'estoque',
    vrp_version TEXT,
    pat_version TEXT,
    patrimonio_bb TEXT,
    ip_gerenciamento TEXT,
    vlan_gerenciamento INTEGER,
    gateway TEXT,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: projetos
CREATE TABLE IF NOT EXISTS public.projetos (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT,
    status TEXT DEFAULT 'planejamento',
    data_inicio DATE,
    data_fim_prevista DATE,
    data_fim_real DATE,
    responsavel_id BIGINT REFERENCES public.users(id),
    prioridade TEXT DEFAULT 'media',
    site_id BIGINT REFERENCES public.sites(id),
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: tarefas
CREATE TABLE IF NOT EXISTS public.tarefas (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT,
    tipo TEXT,
    fase TEXT,
    subtarefa_de BIGINT REFERENCES public.tarefas(id),
    analista_id BIGINT REFERENCES public.users(id),
    analista_nome TEXT,
    status TEXT DEFAULT 'pendente',
    prioridade TEXT DEFAULT 'media',
    tempo_estimado_minutos INTEGER DEFAULT 0,
    tempo_total_minutos INTEGER DEFAULT 0,
    data_inicio DATE,
    data_conclusao DATE,
    dados_tarefa JSONB,
    checklist_items JSONB,
    site_id BIGINT REFERENCES public.sites(id),
    site_nome TEXT,
    equipamentos JSONB,
    ordem INTEGER DEFAULT 0,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: disponibilidades
CREATE TABLE IF NOT EXISTS public.disponibilidades (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES public.users(id) NOT NULL,
    dia_semana TEXT NOT NULL, -- 'segunda', 'terca', etc.
    horario_inicio TIME NOT NULL,
    horario_fim TIME NOT NULL,
    data_inicio DATE,
    data_fim DATE,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: historico (para logs de alterações)
CREATE TABLE IF NOT EXISTS public.historico (
    id BIGSERIAL PRIMARY KEY,
    tarefa_id BIGINT REFERENCES public.tarefas(id),
    acao TEXT NOT NULL,
    campo_alterado TEXT,
    valor_novo TEXT,
    user_id BIGINT REFERENCES public.users(id),
    user_nome TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: alocacoes (para agenda)
CREATE TABLE IF NOT EXISTS public.alocacoes (
    id BIGSERIAL PRIMARY KEY,
    projeto_id BIGINT REFERENCES public.projetos(id),
    site_id BIGINT REFERENCES public.sites(id),
    analista_id BIGINT REFERENCES public.users(id),
    inicio_at TIMESTAMP WITH TIME ZONE,
    fim_at TIMESTAMP WITH TIME ZONE,
    tipo TEXT,
    status TEXT DEFAULT 'planejada',
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: time_logs (logs de tempo)
CREATE TABLE IF NOT EXISTS public.time_logs (
    id BIGSERIAL PRIMARY KEY,
    tarefa_id BIGINT REFERENCES public.tarefas(id),
    user_id BIGINT REFERENCES public.users(id),
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    duration_minutes INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: checklists
CREATE TABLE IF NOT EXISTS public.checklists (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT,
    tipo TEXT, -- 'migracao', 'implantacao', etc.
    itens JSONB, -- Array de itens do checklist
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: implantacoes
CREATE TABLE IF NOT EXISTS public.implantacoes (
    id BIGSERIAL PRIMARY KEY,
    projeto_id BIGINT REFERENCES public.projetos(id),
    site_id BIGINT REFERENCES public.sites(id),
    switch_id BIGINT REFERENCES public.switches(id),
    status TEXT DEFAULT 'pendente',
    data_prevista DATE,
    data_real DATE,
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: comentarios
CREATE TABLE IF NOT EXISTS public.comentarios (
    id BIGSERIAL PRIMARY KEY,
    tarefa_id BIGINT REFERENCES public.tarefas(id),
    user_id BIGINT REFERENCES public.users(id),
    conteudo TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: anexos
CREATE TABLE IF NOT EXISTS public.anexos (
    id BIGSERIAL PRIMARY KEY,
    tarefa_id BIGINT REFERENCES public.tarefas(id),
    nome_arquivo TEXT NOT NULL,
    caminho TEXT NOT NULL,
    tipo TEXT,
    tamanho INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: procedimentos
CREATE TABLE IF NOT EXISTS public.procedimentos (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT,
    tipo TEXT, -- 'preparacao', 'migracao', etc.
    passos JSONB, -- Array de passos
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: fluxos
CREATE TABLE IF NOT EXISTS public.fluxos (
    id BIGSERIAL PRIMARY KEY,
    nome TEXT NOT NULL,
    descricao TEXT,
    etapas JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: planejamentos
CREATE TABLE IF NOT EXISTS public.planejamentos (
    id BIGSERIAL PRIMARY KEY,
    projeto_id BIGINT REFERENCES public.projetos(id),
    data DATE NOT NULL,
    hora_inicio TIME,
    hora_fim TIME,
    analista_id BIGINT REFERENCES public.users(id),
    status TEXT DEFAULT 'planejado',
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela: preparacoes
CREATE TABLE IF NOT EXISTS public.preparacoes (
    id BIGSERIAL PRIMARY KEY,
    projeto_id BIGINT REFERENCES public.projetos(id),
    site_id BIGINT REFERENCES public.sites(id),
    etapa TEXT,
    status TEXT DEFAULT 'pendente',
    observacoes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes para performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_sites_codigo ON public.sites(codigo);
CREATE INDEX IF NOT EXISTS idx_switches_numero_serie ON public.switches(numero_serie);
CREATE INDEX IF NOT EXISTS idx_tarefas_analista_id ON public.tarefas(analista_id);
CREATE INDEX IF NOT EXISTS idx_disponibilidades_user_id ON public.disponibilidades(user_id);
CREATE INDEX IF NOT EXISTS idx_alocacoes_analista_id ON public.alocacoes(analista_id);
CREATE INDEX IF NOT EXISTS idx_projetos_site_id ON public.projetos(site_id);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar trigger para todas as tabelas principais
DO $$
DECLARE
    table_rec RECORD;
BEGIN
    FOR table_rec IN 
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename IN ('users', 'sites', 'switches', 'projetos', 'tarefas', 'disponibilidades', 'alocacoes', 'checklists', 'implantacoes', 'comentarios', 'anexos', 'procedimentos', 'fluxos', 'planejamentos', 'preparacoes')
    LOOP
        EXECUTE 'CREATE TRIGGER update_' || table_rec.tablename || '_updated_at BEFORE UPDATE ON public.' || table_rec.tablename || ' FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();';
    END LOOP;
END $$;

-- Row Level Security (RLS) - Ativar para produção
-- ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
-- CREATE POLICY "Users can view own data" ON public.users FOR SELECT USING (auth.uid() = id);

-- Comentários para documentação
COMMENT ON TABLE public.users IS 'Analistas e usuários do sistema RedeMan';
COMMENT ON TABLE public.sites IS 'Sites/agências para migração de switches';
COMMENT ON TABLE public.switches IS 'Dispositivos de rede Huawei';
COMMENT ON TABLE public.projetos IS 'Projetos de migração';
COMMENT ON TABLE public.tarefas IS 'Tarefas e atividades do projeto';
COMMENT ON TABLE public.disponibilidades IS 'Disponibilidade de horários dos analistas';

-- Seed inicial (execute após criar tabelas)
-- INSERT INTO public.users (nome, email, cargo, status) VALUES 
-- ('Admin', 'admin@supabase.co', 'admin', true);

-- Para seed completo, use o script de migração de dados