-- Script SQL para criar todas as tabelas do banco redeman
-- Execute este script conectado ao banco: psql -U redeman -d redeman -h localhost -f create_all_tables.sql

-- ============================================
-- 1. Tabela: users
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    cargo VARCHAR(20) CHECK (cargo IN ('admin', 'coordenador', 'analista', 'visualizador')) DEFAULT 'analista',
    nivel VARCHAR(10) CHECK (nivel IN ('junior', 'pleno', 'senior')) NULL,
    certificacao VARCHAR(255) NULL,
    disponibilidade VARCHAR(255) NULL,
    modalidade VARCHAR(20) CHECK (modalidade IN ('remoto', 'presencial', 'hibrido')) NULL,
    foto VARCHAR(255) NULL,
    status BOOLEAN DEFAULT TRUE,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 2. Tabela: agencias
-- ============================================
CREATE TABLE IF NOT EXISTS agencias (
    id BIGSERIAL PRIMARY KEY,
    codigo VARCHAR(255) UNIQUE NOT NULL,
    nome VARCHAR(255) NOT NULL,
    cidade VARCHAR(255) NOT NULL,
    estado VARCHAR(2) NOT NULL,
    endereco TEXT NULL,
    qtd_switches INTEGER DEFAULT 0,
    status VARCHAR(20) CHECK (status IN ('aguardando', 'em_andamento', 'concluido')) DEFAULT 'aguardando',
    data_prevista DATE NULL,
    observacoes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- 3. Tabela: switches
-- ============================================
CREATE TABLE IF NOT EXISTS switches (
    id BIGSERIAL PRIMARY KEY,
    numero_serie VARCHAR(255) UNIQUE NOT NULL,
    modelo VARCHAR(255) NOT NULL,
    hostname VARCHAR(255) NULL,
    agencia_id BIGINT NULL,
    role VARCHAR(20) CHECK (role IN ('access', 'distribution', 'core')) DEFAULT 'access',
    status VARCHAR(20) CHECK (status IN ('estoque', 'preparado', 'instalado', 'producao', 'rollback')) DEFAULT 'estoque',
    vrp_version VARCHAR(255) NULL,
    pat_version VARCHAR(255) NULL,
    data_preparacao TIMESTAMP NULL,
    data_instalacao TIMESTAMP NULL,
    observacoes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_switches_agencia FOREIGN KEY (agencia_id) REFERENCES agencias(id) ON DELETE SET NULL
);

-- ============================================
-- 4. Tabela: fluxos
-- ============================================
CREATE TABLE IF NOT EXISTS fluxos (
    id BIGSERIAL PRIMARY KEY,
    agencia_id BIGINT NOT NULL,
    user_id BIGINT NULL,
    fase VARCHAR(20) CHECK (fase IN ('planejamento', 'analise', 'scripts', 'rfc', 'preparacao', 'migracao', 'testes', 'rollback', 'asbuilt')) DEFAULT 'planejamento',
    status VARCHAR(20) CHECK (status IN ('pendente', 'em_andamento', 'concluido', 'pausado')) DEFAULT 'pendente',
    data_inicio TIMESTAMP NULL,
    data_conclusao TIMESTAMP NULL,
    observacoes TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fluxos_agencia FOREIGN KEY (agencia_id) REFERENCES agencias(id) ON DELETE CASCADE,
    CONSTRAINT fk_fluxos_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ============================================
-- 5. Tabela: fluxo_equipes
-- ============================================
CREATE TABLE IF NOT EXISTS fluxo_equipes (
    id BIGSERIAL PRIMARY KEY,
    fluxo_id BIGINT NOT NULL,
    tipo VARCHAR(20) CHECK (tipo IN ('zoomtech', 'bbts')) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    nivel VARCHAR(10) CHECK (nivel IN ('junior', 'pleno', 'senior')) NULL,
    regiao VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fluxo_equipes_fluxo FOREIGN KEY (fluxo_id) REFERENCES fluxos(id) ON DELETE CASCADE
);

-- ============================================
-- 6. Tabela: fluxo_anexos
-- ============================================
CREATE TABLE IF NOT EXISTS fluxo_anexos (
    id BIGSERIAL PRIMARY KEY,
    fluxo_id BIGINT NOT NULL,
    nome_arquivo VARCHAR(255) NOT NULL,
    caminho VARCHAR(255) NOT NULL,
    tipo VARCHAR(10) NOT NULL,
    tamanho BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fluxo_anexos_fluxo FOREIGN KEY (fluxo_id) REFERENCES fluxos(id) ON DELETE CASCADE
);

-- ============================================
-- Índices para melhorar performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_cargo ON users(cargo);
CREATE INDEX IF NOT EXISTS idx_agencias_codigo ON agencias(codigo);
CREATE INDEX IF NOT EXISTS idx_agencias_status ON agencias(status);
CREATE INDEX IF NOT EXISTS idx_switches_numero_serie ON switches(numero_serie);
CREATE INDEX IF NOT EXISTS idx_switches_agencia_id ON switches(agencia_id);
CREATE INDEX IF NOT EXISTS idx_fluxos_agencia_id ON fluxos(agencia_id);
CREATE INDEX IF NOT EXISTS idx_fluxos_user_id ON fluxos(user_id);
CREATE INDEX IF NOT EXISTS idx_fluxo_equipes_fluxo_id ON fluxo_equipes(fluxo_id);
CREATE INDEX IF NOT EXISTS idx_fluxo_anexos_fluxo_id ON fluxo_anexos(fluxo_id);

-- ============================================
-- Mensagem de sucesso
-- ============================================
SELECT 'Todas as tabelas foram criadas com sucesso!' AS status;