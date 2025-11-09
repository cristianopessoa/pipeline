# Sistema de Tarefas - Documentação Completa

## 📋 Visão Geral

O **Sistema de Tarefas** substitui o antigo módulo de Projetos, oferecendo um gerenciamento mais granular e eficiente das atividades de migração e implantação. O sistema inclui:

- ✅ Gestão de tarefas individualizadas
- ⏱️ **Time Tracking** com play/pause e registro de horas
- 👤 Atribuição de analistas às tarefas
- 💬 Sistema de comentários
- 📊 Histórico completo de alterações
- 📎 Anexos e documentação

## 🗄️ Estrutura do Banco de Dados

### Tabela Principal: `tarefas`

```sql
CREATE TABLE tarefas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    descricao TEXT,
    tipo VARCHAR(50) NOT NULL,          -- 'preparacao', 'migracao', 'implementacao', 'manutencao'
    fase VARCHAR(50),                    -- 'fase_1', 'fase_2', 'fase_3', 'fase_4'
    subtarefa_de INTEGER,                -- Referência para tarefas pai
    
    -- Responsável
    analista_id INTEGER REFERENCES users(id),
    analista_nome VARCHAR(255),
    
    -- Status e Prioridade
    status VARCHAR(50) DEFAULT 'pendente',    -- 'pendente', 'em_andamento', 'pausada', 'concluida', 'cancelada'
    prioridade VARCHAR(20) DEFAULT 'media',   -- 'baixa', 'media', 'alta', 'critica'
    
    -- Tracking de Tempo
    tempo_estimado_minutos INTEGER DEFAULT 0,
    tempo_total_minutos INTEGER DEFAULT 0,
    data_inicio TIMESTAMP,
    data_conclusao TIMESTAMP,
    
    -- Dados específicos
    dados_tarefa JSONB,
    checklist_items JSONB,
    
    -- Sites/Equipamentos
    site_id INTEGER,
    site_nome VARCHAR(255),
    equipamentos JSONB,
    
    -- Metadados
    ordem INTEGER DEFAULT 0,
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabela: `tarefa_time_logs`

Registra cada sessão de trabalho em uma tarefa:

```sql
CREATE TABLE tarefa_time_logs (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id),
    analista_id INTEGER REFERENCES users(id),
    analista_nome VARCHAR(255),
    
    inicio TIMESTAMP NOT NULL,
    fim TIMESTAMP,
    duracao_minutos INTEGER,
    
    tipo VARCHAR(20) DEFAULT 'trabalho',  -- 'trabalho', 'pausa'
    motivo_pausa TEXT,                     -- Comentário quando pausar
    
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabela: `tarefa_comentarios`

```sql
CREATE TABLE tarefa_comentarios (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id),
    user_id INTEGER REFERENCES users(id),
    user_nome VARCHAR(255),
    comentario TEXT NOT NULL,
    tipo VARCHAR(50) DEFAULT 'geral',  -- 'geral', 'tecnico', 'alerta', 'resolucao'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabela: `tarefa_anexos`

```sql
CREATE TABLE tarefa_anexos (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id),
    nome_arquivo VARCHAR(255),
    caminho_arquivo TEXT,
    tipo VARCHAR(50),
    tamanho_kb INTEGER,
    descricao TEXT,
    uploaded_by_id INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tabela: `tarefa_historico`

```sql
CREATE TABLE tarefa_historico (
    id SERIAL PRIMARY KEY,
    tarefa_id INTEGER REFERENCES tarefas(id),
    acao VARCHAR(100),
    campo_alterado VARCHAR(100),
    valor_anterior TEXT,
    valor_novo TEXT,
    user_id INTEGER REFERENCES users(id),
    user_nome VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔌 APIs Disponíveis

### Tarefas CRUD

#### Listar todas as tarefas
```
GET /api/tarefas
```

Resposta:
```json
{
  "data": [
    {
      "id": 1,
      "nome": "Migração Site 1234",
      "tipo": "migracao",
      "fase": "fase_1",
      "status": "em_andamento",
      "analista_id": 5,
      "analista_nome": "João Silva",
      "tempo_total_minutos": 120,
      ...
    }
  ]
}
```

#### Obter tarefa específica
```
GET /api/tarefas/{id}
```

#### Criar nova tarefa
```
POST /api/tarefas

Body:
{
  "nome": "Preparação Site 5678",
  "descricao": "Preparação completa para migração",
  "tipo": "preparacao",
  "fase": "fase_1",
  "analista_id": 5,
  "analista_nome": "João Silva",
  "prioridade": "alta",
  "tempo_estimado_minutos": 240,
  "site_id": 123,
  "site_nome": "Agência Centro",
  "checklist_items": {
    "prep_criar_pasta": false,
    "prep_acessar_nnmi": false,
    ...
  }
}
```

#### Atualizar tarefa
```
PUT /api/tarefas/{id}

Body: (campos a atualizar)
{
  "status": "concluida",
  "observacoes": "Tarefa finalizada com sucesso"
}
```

#### Excluir tarefa
```
DELETE /api/tarefas/{id}
```

#### Tarefas por analista
```
GET /api/tarefas/analista/{analista_id}
```

#### Tarefas ativas (em andamento ou pausadas)
```
GET /api/tarefas/ativas
```

### Time Tracking (Rastreamento de Tempo)

#### Listar registros de tempo de uma tarefa
```
GET /api/tarefas/{id}/time-logs
```

#### Iniciar cronômetro
```
POST /api/tarefas/{id}/time-logs/start

Body:
{
  "analista_id": 5,
  "analista_nome": "João Silva"
}
```

Efeitos:
- Cria novo registro de tempo
- Muda status da tarefa para "em_andamento"
- Define data_inicio se for a primeira vez
- Registra no histórico

#### Parar cronômetro
```
POST /api/tarefas/{id}/time-logs/stop

Body:
{
  "analista_id": 5,
  "analista_nome": "João Silva",
  "concluir": true  // opcional, marca tarefa como concluída
}
```

Efeitos:
- Finaliza registro de tempo atual
- Calcula e acumula duração em minutos
- Atualiza tempo_total_minutos da tarefa
- Se concluir=true, marca tarefa como concluída
- Registra no histórico

#### Pausar cronômetro
```
POST /api/tarefas/{id}/time-logs/pause

Body:
{
  "analista_id": 5,
  "analista_nome": "João Silva",
  "motivo": "Pausa para almoço"
}
```

Efeitos:
- Finaliza registro atual com tipo "pausa"
- Acumula tempo trabalhado até o momento
- Muda status da tarefa para "pausada"
- Salva motivo da pausa
- Registra no histórico

### Comentários

#### Listar comentários de uma tarefa
```
GET /api/tarefas/{id}/comentarios
```

#### Adicionar comentário
```
POST /api/tarefas/{id}/comentarios

Body:
{
  "user_id": 5,
  "user_nome": "João Silva",
  "comentario": "Encontrei um problema na configuração",
  "tipo": "tecnico"  // opcional: 'geral', 'tecnico', 'alerta', 'resolucao'
}
```

## 🎯 Tipos de Tarefas

### 1. Preparação (`preparacao`)
Tarefas relacionadas à fase de preparação antes da migração:
- Criação de pastas
- Coleta de informações
- Desenho de topologias
- Criação de templates e scripts

### 2. Migração (`migracao`)
Tarefas do dia da migração:
- Troca de equipamentos
- Aplicação de configurações
- Testes de validação

### 3. Implementação (`implementacao`)
Tarefas de implementação de novos sistemas ou funcionalidades.

### 4. Manutenção (`manutencao`)
Tarefas de manutenção preventiva ou corretiva.

## 📊 Fases da Tarefa

As tarefas podem ser organizadas em fases conforme o fluxo de migração:

- **Fase 1**: Preparação inicial
- **Fase 2**: Atividades prévias (reuniões, autorizações)
- **Fase 3**: Dia da preparação (montagem, validação)
- **Fase 4**: Dia da migração (execução, testes)

## 🔄 Status das Tarefas

| Status | Descrição | Cor Sugerida |
|--------|-----------|--------------|
| `pendente` | Tarefa criada, aguardando início | Cinza |
| `em_andamento` | Tarefa sendo executada (cronômetro rodando) | Azul |
| `pausada` | Tarefa pausada temporariamente | Amarelo |
| `concluida` | Tarefa finalizada com sucesso | Verde |
| `cancelada` | Tarefa cancelada | Vermelho |

## ⚡ Prioridades

| Prioridade | Descrição | Cor Sugerida |
|------------|-----------|--------------|
| `baixa` | Pode ser feito quando houver tempo | Verde claro |
| `media` | Prioridade normal | Amarelo |
| `alta` | Deve ser feito em breve | Laranja |
| `critica` | Urgente, máxima prioridade | Vermelho |

## 🚀 Fluxo de Trabalho

### 1. Criação da Tarefa
```javascript
POST /api/tarefas
{
  nome: "Migração Site ABC",
  tipo: "migracao",
  analista_id: 5,
  tempo_estimado_minutos: 180
}
```

### 2. Início do Trabalho
```javascript
POST /api/tarefas/1/time-logs/start
{
  analista_id: 5,
  analista_nome: "João Silva"
}
```
Status: `pendente` → `em_andamento`

### 3. Durante o Trabalho
- Adicionar comentários sobre progresso
- Atualizar checklist_items conforme necessário
- Sistema acumula tempo automaticamente

### 4. Pausar (se necessário)
```javascript
POST /api/tarefas/1/time-logs/pause
{
  motivo: "Aguardando resposta do cliente"
}
```
Status: `em_andamento` → `pausada`

### 5. Retomar
```javascript
POST /api/tarefas/1/time-logs/start
```
Status: `pausada` → `em_andamento`

### 6. Finalizar
```javascript
POST /api/tarefas/1/time-logs/stop
{
  concluir: true
}
```
Status: `em_andamento` → `concluida`

## 📈 Relatórios e Métricas

### Tempo Total por Tarefa
```sql
SELECT 
    t.nome,
    t.tempo_total_minutos,
    t.tempo_estimado_minutos,
    ROUND((t.tempo_total_minutos::numeric / t.tempo_estimado_minutos * 100), 2) as percentual
FROM tarefas t
WHERE t.tempo_estimado_minutos > 0;
```

### Tarefas por Analista
```sql
SELECT 
    u.nome as analista,
    COUNT(*) as total_tarefas,
    SUM(CASE WHEN t.status = 'concluida' THEN 1 ELSE 0 END) as concluidas,
    SUM(t.tempo_total_minutos) as minutos_trabalhados
FROM tarefas t
JOIN users u ON t.analista_id = u.id
GROUP BY u.nome;
```

### Sessões de Trabalho
```sql
SELECT 
    t.nome as tarefa,
    tl.analista_nome,
    tl.inicio,
    tl.fim,
    tl.duracao_minutos,
    tl.tipo,
    tl.motivo_pausa
FROM tarefa_time_logs tl
JOIN tarefas t ON tl.tarefa_id = t.id
ORDER BY tl.inicio DESC;
```

## 🎨 Interface Sugerida

### Card de Tarefa
```
┌─────────────────────────────────────────┐
│ 🔴 ALTA  |  Migração Site 1234         │
│                                          │
│ 👤 João Silva                            │
│ ⏱️  02:45:30 / 03:00:00 (estimado)      │
│                                          │
│ Status: 🔵 Em Andamento                 │
│                                          │
│ [⏸️ Pausar] [⏹️ Parar] [💬 Comentar]   │
└─────────────────────────────────────────┘
```

### Botões de Ação
- ▶️ **Iniciar**: Inicia o cronômetro
- ⏸️ **Pausar**: Pausa com motivo
- ⏹️ **Parar**: Para (opção de concluir)
- 💬 **Comentar**: Adiciona observação
- 📎 **Anexar**: Upload de arquivo
- 📊 **Histórico**: Ver todas as mudanças

## 📝 Exemplo Completo de Uso

### Cenário: Analista realiza migração de site

```javascript
// 1. Criar tarefa
const tarefa = await api.post('/tarefas', {
  nome: 'Migração Agência Centro - Site 1234',
  tipo: 'migracao',
  fase: 'fase_4',
  analista_id: 5,
  analista_nome: 'João Silva',
  prioridade: 'alta',
  tempo_estimado_minutos: 180,
  site_id: 1234,
  site_nome: 'Agência Centro',
  checklist_items: {
    retirar_equipamentos: false,
    instalar_novos: false,
    aplicar_config: false,
    validar: false,
    testes: false
  }
});

// 2. Iniciar trabalho (08:00)
await api.post(`/tarefas/${tarefa.id}/time-logs/start`, {
  analista_id: 5,
  analista_nome: 'João Silva'
});

// 3. Adicionar comentário de progresso
await api.post(`/tarefas/${tarefa.id}/comentarios`, {
  user_id: 5,
  comentario: 'Equipamentos antigos removidos com sucesso',
  tipo: 'tecnico'
});

// 4. Atualizar checklist
await api.put(`/tarefas/${tarefa.id}`, {
  checklist_items: {
    ...tarefa.checklist_items,
    retirar_equipamentos: true
  }
});

// 5. Pausar para almoço (12:00)
await api.post(`/tarefas/${tarefa.id}/time-logs/pause`, {
  analista_id: 5,
  motivo: 'Pausa para almoço'
});
// Tempo acumulado: 4h (240 min)

// 6. Retomar trabalho (13:00)
await api.post(`/tarefas/${tarefa.id}/time-logs/start`, {
  analista_id: 5,
  analista_nome: 'João Silva'
});

// 7. Finalizar (14:30)
await api.post(`/tarefas/${tarefa.id}/time-logs/stop`, {
  analista_id: 5,
  concluir: true
});
// Tempo total: 5h 30min (330 min)
```

## 🔒 Regras de Negócio

1. **Uma tarefa só pode ter um time log ativo por vez**
2. **Ao iniciar, a tarefa muda automaticamente para "em_andamento"**
3. **Ao pausar, o tempo é acumulado e o status muda para "pausada"**
4. **Ao parar com concluir=true, a tarefa muda para "concluida"**
5. **Analista pode adicionar comentários a qualquer momento**
6. **Histórico registra todas as mudanças importantes**
7. **Tempo é sempre arredondado para cima (em minutos)**

## 📚 Próximos Passos

1. ✅ Estrutura do banco criada
2. ✅ APIs implementadas
3. ⏳ Interface web (em desenvolvimento)
4. ⏳ Sincronização com fluxo de migração
5. ⏳ Dashboard de métricas
6. ⏳ Notificações por email/push
7. ⏳ Exportação de relatórios

---

**Última Atualização:** Novembro 2025  
**Versão:** 1.0  
**Status:** 🚧 Em Desenvolvimento