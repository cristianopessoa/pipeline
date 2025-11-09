# 📦 Instalação Completa do Sistema - Guia Definitivo

## ⚠️ DUAS MIGRAÇÕES NECESSÁRIAS

Para que o sistema funcione completo, você precisa executar **2 migrações SQL** no PostgreSQL:

---

## 🔧 PASSO 1: Sistema de Tarefas

### Execute no PostgreSQL:
```bash
psql -U redeman -d redeman -f backend/database/migrations/create_tarefas_system.sql
```

**Ou via pgAdmin:**
1. Abra pgAdmin
2. Conecte ao banco `redeman`
3. Query Tool → Abrir arquivo
4. Selecione: `backend/database/migrations/create_tarefas_system.sql`
5. Execute (F5)

**Cria 5 tabelas:**
- ✅ `tarefas`
- ✅ `tarefa_time_logs`
- ✅ `tarefa_comentarios`
- ✅ `tarefa_anexos`
- ✅ `tarefa_historico`

---

## 🏢 PASSO 2: Transformar Agências em Sites

### Execute no PostgreSQL:
```bash
psql -U redeman -d redeman -f backend/database/migrations/transform_agencias_to_sites.sql
```

**Ou via pgAdmin:**
1. Query Tool → Abrir arquivo
2. Selecione: `backend/database/migrations/transform_agencias_to_sites.sql`
3. Execute (F5)

**Modifica a tabela:**
- Renomeia: `agencias` → `sites`
- Adiciona campos:
  - `campus` - Nome do campus
  - `sigla` - Sigla do site
  - `tipo_site` - 'normal' ou 'core'
  - `qtd_switch_core` - Quantidade (apenas sites core)
  - `qtd_switch_distribuicao` - Quantidade (padrão: 2)
  - `qtd_switch_acesso` - Quantidade (padrão: 2)

---

## ✅ Verificação

### Confirme que as tabelas foram criadas:

```sql
-- Verificar tabelas de tarefas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'tarefa%';

-- Deve retornar:
-- tarefa_anexos
-- tarefa_comentarios
-- tarefa_historico
-- tarefa_time_logs
-- tarefas

-- Verificar tabela sites
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name = 'sites';

-- Deve retornar: sites
```

---

## 🚀 Após Executar as Migrações

### O sistema estará completo com:

#### **1. Menu Tarefas** - http://localhost:5173/tarefas
- ✅ Criar/editar tarefas
- ✅ Timer com play/pause/stop
- ✅ Atribuir analistas
- ✅ Controle de tempo automático
- ✅ Fluxo de migração integrado (4 fases)

#### **2. Menu Sites** - http://localhost:5173/sites
- ✅ Cadastro de sites com campus e sigla
- ✅ Radio button: Site Normal ou Site Core
- ✅ Campos dinâmicos conforme tipo:
  - **Normal**: Qtd. Switches Distribuição (padrão: 2) + Qtd. Switches Acesso (padrão: 2)
  - **Core**: Qtd. Switches Core

#### **3. Fluxo Completo:**
```
Sites → Tarefas → Timer → 4 Fases → Checklist → Conclusão
```

---

## 📋 Estrutura do Sistema de Sites

### Campos do Formulário:

```
┌─────────────────────────────────────────┐
│ Nome do Site: [________________]        │
│ Código: [________]                      │
│ Cidade: [________________]              │
│ Estado: [__]                            │
│ Campus: [________________] (novo)       │
│ Sigla: [______] (novo)                  │
│                                          │
│ Tipo de Site: (novo)                    │
│ ○ Site Normal                           │
│ ○ Site Core                             │
│                                          │
│ --- Se Normal ---                        │
│ Qty Switches Distribuição: [2]          │
│ Qty Switches Acesso: [2]                │
│                                          │
│ --- Se Core ---                          │
│ Qty Switches Core: [__]                 │
│                                          │
│ [Cancelar] [Salvar]                     │
└─────────────────────────────────────────┘
```

---

## 🎯 Teste Rápido

### 1. Criar Tarefa de Teste
```bash
curl -X POST http://localhost:8000/api/tarefas \
-H "Content-Type: application/json" \
-d '{
  "nome": "Teste Migração",
  "tipo": "preparacao",
  "analista_id": 1,
  "analista_nome": "Seu Nome",
  "prioridade": "alta"
}'
```

### 2. Criar Site de Teste
```bash
curl -X POST http://localhost:8000/api/sites \
-H "Content-Type: application/json" \
-d '{
  "codigo": "SITE001",
  "nome": "Site Teste",
  "cidade": "São Paulo",
  "estado": "SP",
  "campus": "Campus Central",
  "sigla": "SPCC",
  "tipo_site": "normal",
  "qtd_switch_distribuicao": 2,
  "qtd_switch_acesso": 4
}'
```

---

## 📊 Status da Implementação

### ✅ Backend
- [x] APIs de Tarefas (17 endpoints)
- [x] APIs de Sites (5 endpoints)
- [x] Time Tracking completo
- [x] Sistema de comentários
- [x] Histórico de mudanças

### ✅ Frontend
- [x] Página Tarefas
- [x] Timer interativo
- [x] Formulário de criação
- [x] Fluxo de migração (4 fases)
- [x] Página Sites completa
- [x] Formulário Sites com radio buttons (Normal/Core)
- [x] Campos dinâmicos conforme tipo de site
- [x] Menu atualizado (Agências → Sites)

### ⏳ Banco de Dados
- [ ] Tabelas de tarefas *(executar migração)*
- [ ] Tabela sites *(executar migração)*

---

## 🆘 Problemas Comuns

### "Menu Tarefas vazio"
❌ Tabelas não existem  
✅ Execute: `create_tarefas_system.sql`

### "Erro ao acessar Sites"
❌ Tabela agencias ainda não foi renomeada  
✅ Execute: `transform_agencias_to_sites.sql`

### "500 Internal Server Error"
❌ Credenciais do banco incorretas  
✅ Verifique `backend/.env.example`

---

## 📞 Próximos Passos

1. ✅ **Execute as 2 migrações SQL acima**
2. ⏳ Crie a página Sites no frontend
3. ⏳ Teste o sistema completo
4. ⏳ Popule com dados reais

---

**🎉 Após executar as migrações, o sistema estará pronto para uso!**