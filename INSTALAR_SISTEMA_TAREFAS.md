# 🚀 Instalação do Sistema de Tarefas

## ⚠️ IMPORTANTE: Execute estas etapas para ativar o Sistema de Tarefas

O sistema de Tarefas foi completamente implementado, mas as tabelas do banco de dados precisam ser criadas. Siga os passos abaixo:

## Passo 1: Executar Migração SQL

### Opção A: Via linha de comando (PostgreSQL)

Se você tiver o cliente PostgreSQL instalado, execute:

```bash
# No terminal, execute:
psql -U redeman -d redeman -f backend/database/migrations/create_tarefas_system.sql
```

### Opção B: Via pgAdmin ou ferramenta visual

1. Abra o **pgAdmin** ou outra ferramenta de administração PostgreSQL
2. Conecte ao banco `redeman`
3. Abra o arquivo `backend/database/migrations/create_tarefas_system.sql`
4. Execute o script SQL

### Opção C: Via interface web (se disponível)

Se você usa phpPgAdmin ou similar:
1. Acesse a interface
2. Selecione o banco `redeman`
3. Vá em SQL → Execute
4. Cole o conteúdo do arquivo `create_tarefas_system.sql`
5. Execute

## Passo 2: Verificar Criação das Tabelas

Execute esta query para confirmar:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'tarefa%'
ORDER BY table_name;
```

**Deve retornar:**
- tarefa_anexos
- tarefa_comentarios
- tarefa_historico
- tarefa_time_logs
- tarefas

## Passo 3: Criar Tarefas de Teste

Após criar as tabelas, teste a API:

### Via navegador/Postman:

```bash
# Criar uma tarefa de teste
POST http://localhost:8000/api/tarefas

Body (JSON):
{
  "nome": "Teste de Migração Site 1234",
  "descricao": "Tarefa de teste do sistema",
  "tipo": "preparacao",
  "fase": "fase_1",
  "analista_id": 1,
  "analista_nome": "Seu Nome",
  "prioridade": "alta",
  "tempo_estimado_minutos": 120,
  "site_nome": "Site Teste"
}
```

## Passo 4: Acessar Interface Web

1. Acesse: http://localhost:5173/tarefas
2. Você deve ver a interface completa com:
   - Botão "Nova Tarefa"
   - Filtros por status e analista
   - Estatísticas no topo
   - Lista de tarefas (vazia inicialmente)

## 🎯 Funcionalidades Disponíveis

### Criar Tarefa
1. Clique em "Nova Tarefa"
2. Preencha os campos
3. Selecione o analista responsável
4. Defina tipo, fase e prioridade
5. Salve

### Iniciar Timer
1. Selecione uma tarefa
2. Clique no botão ▶️ (Play)
3. Timer começa a contar automaticamente
4. Status muda para "Em Andamento"

### Pausar Timer
1. Com tarefa rodando, clique em ⏸️ (Pause)
2. Digite o motivo da pausa (obrigatório)
3. Tempo é acumulado automaticamente

### Retomar Timer
1. Com tarefa pausada, clique em ▶️ (Play)
2. Timer retoma de onde parou

### Parar Timer
1. Com tarefa rodando, clique em ⏹️ (Stop)
2. Confirme a parada
3. Tempo total é salvo

## 🐛 Resolução de Problemas

### "Menu Tarefas está vazio"
**Causa:** Tabelas não foram criadas no banco
**Solução:** Execute o Passo 1 acima

### "Erro 404 - Endpoint not found"
**Causa:** API não encontrada
**Solução:** Verifique se o backend está rodando na porta 8000

### "Erro ao conectar ao banco"
**Causa:** Configurações incorretas em .env.example
**Solução:** Verifique credenciais do PostgreSQL

## 📊 Estrutura Criada

### Tabelas:
✅ `tarefas` - Tabela principal
✅ `tarefa_time_logs` - Registros de tempo (play/pause/stop)
✅ `tarefa_comentarios` - Comentários das tarefas
✅ `tarefa_anexos` - Arquivos anexados
✅ `tarefa_historico` - Histórico de mudanças

### Views:
✅ `tarefas_com_tempo` - Tarefas com tempo calculado
✅ `tarefas_ativas` - Tarefas em andamento/pausadas

### APIs Backend:
✅ 17 endpoints implementados
✅ CRUD completo de tarefas
✅ Time tracking (start/pause/stop)
✅ Comentários e anexos

### Frontend:
✅ Página Tarefas completa
✅ Formulário de criação/edição
✅ Timer interativo em tempo real
✅ Filtros e busca
✅ Estatísticas

## ✅ Checklist de Instalação

- [ ] Executar migração SQL (`create_tarefas_system.sql`)
- [ ] Verificar tabelas criadas
- [ ] Criar tarefa de teste via API
- [ ] Acessar interface web
- [ ] Testar timer (play/pause/stop)
- [ ] Verificar acúmulo de tempo

---

**🎉 Após seguir estes passos, o Sistema de Tarefas estará 100% funcional!**