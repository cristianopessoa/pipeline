# 🚀 Como Executar o Sistema RedeMan - Import/Export

Este guia irá ajudá-lo a configurar e executar o sistema completo de Import/Export do RedeMan.

---

## 📋 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- **Docker** e **Docker Compose** (recomendado)
- **Node.js** 20+ e **npm**
- **PHP** 8.2+ e **Composer**
- **PostgreSQL** 16+ (ou use o Docker)

---

## 🐳 Opção 1: Executar com Docker (Recomendado)

### Passo 1: Clone e Prepare o Projeto

```bash
# Na raiz do projeto
cd redeman-project

# Crie os arquivos .env
cd backend
cp .env.example .env
cd ..
```

### Passo 2: Inicie os Containers

```bash
# Na raiz do projeto
docker-compose up -d

# Aguarde alguns segundos para os containers iniciarem
```

### Passo 3: Configure o Backend

```bash
# Entre no container do backend
docker exec -it redeman_backend bash

# Dentro do container:
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed

# Saia do container
exit
```

### Passo 4: Acesse o Sistema

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api
- **PostgreSQL:** localhost:5432

---

## 💻 Opção 2: Executar Localmente (Sem Docker)

### Passo 1: Configure o Backend

```bash
cd backend

# Instale dependências
composer install

# Configure o .env
cp .env.example .env
# Edite o .env com suas configurações de banco

# Gere a chave da aplicação
php artisan key:generate

# Execute as migrations
php artisan migrate

# Execute os seeders (opcional)
php artisan db:seed

# Inicie o servidor
php artisan serve
# Backend rodando em: http://localhost:8000
```

### Passo 2: Configure o Frontend

```bash
# Em outro terminal
cd frontend

# Instale dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
# Frontend rodando em: http://localhost:3000
```

---

## 🧪 Testando o Sistema de Import/Export

### 1️⃣ Baixar Template

1. Acesse http://localhost:3000
2. Escolha um dos CRUDs (Usuários, Agências ou Switches)
3. Clique em **[Baixar Template]**
4. Selecione o formato (CSV ou JSON)
5. Clique em **[Download]**

**Resultado esperado:** Arquivo baixado com a estrutura correta

### 2️⃣ Preencher Dados

Abra o arquivo baixado e preencha com dados de exemplo:

#### Exemplo CSV de Usuários:
```csv
nome,email,cargo,nivel,certificacao,disponibilidade,modalidade,status
João Silva,joao@v2mr.com,analista,pleno,CCNA,Integral,remoto,true
Maria Santos,maria@v2mr.com,coordenador,senior,CCNP,Integral,hibrido,true
```

#### Exemplo CSV de Agências:
```csv
codigo,nome,cidade,estado,endereco,qtd_switches,data_prevista,status
1227-0,Ag Centro,São Paulo,SP,Av Paulista 1000,4,2025-12-01,aguardando
1228-0,Ag Norte,Rio de Janeiro,RJ,Rua XV de Novembro 500,3,2025-12-15,aguardando
```

#### Exemplo CSV de Switches:
```csv
numero_serie,modelo,hostname,agencia_codigo,role,status,vrp_version,pat_version,observacoes
SN123456,S5735-S24T4X,SW-AG1227-01,1227-0,access,estoque,V200R022C00,2.1.0,Novo
SN789012,S5735-S48T4X,SW-AG1227-02,1227-0,access,estoque,V200R022C00,2.1.0,Novo
```

### 3️⃣ Importar Dados

1. Clique em **[Importar]**
2. Arraste o arquivo preenchido ou clique para selecionar
3. Configure as opções:
   - ☐ Substituir duplicados (atualiza registros existentes)
   - ☐ Ignorar erros (continua mesmo com erros)
4. Clique em **[Próximo]**

### 4️⃣ Validar e Confirmar

1. **Revise o Preview:**
   - ✅ Registros válidos (verde)
   - ⚠️ Com avisos (amarelo) - pode importar
   - ❌ Com erros (vermelho) - corrigir antes

2. **Verifique o Resumo:**
   - Total de registros
   - Quantos válidos
   - Quantos com avisos
   - Quantos com erros

3. **Ações disponíveis:**
   - Se houver erros: **[⬇️ Baixar Log]** para ver detalhes
   - Se estiver OK: **[Importar]** para confirmar

4. **Confirme a importação:**
   - Clique em **[Importar (X registros)]**
   - Aguarde o processamento
   - Veja a notificação de sucesso

### 5️⃣ Exportar Dados

1. Clique em **[Exportar Dados]**
2. O arquivo será baixado automaticamente
3. Verifique que contém todos os registros

---

## 🔍 Testando via API (cURL)

### Baixar Template

```bash
# CSV
curl -O -J "http://localhost:8000/api/users/template?format=csv"

# JSON
curl -O -J "http://localhost:8000/api/users/template?format=json"
```

### Validar Importação

```bash
curl -X POST http://localhost:8000/api/users/import/validate \
  -F "file=@usuarios.csv" \
  -F "replace_duplicates=false" \
  -F "ignore_errors=false"
```

### Executar Importação

```bash
curl -X POST http://localhost:8000/api/users/import/execute \
  -H "Content-Type: application/json" \
  -d '{
    "records": [
      {
        "nome": "João Silva",
        "email": "joao@v2mr.com",
        "cargo": "analista",
        "nivel": "pleno",
        "status": true
      }
    ],
    "replace_duplicates": false,
    "ignore_errors": false
  }'
```

### Exportar Dados

```bash
# CSV
curl -O -J "http://localhost:8000/api/users/export?format=csv"

# JSON
curl -O -J "http://localhost:8000/api/users/export?format=json"

# Com filtros
curl -O -J "http://localhost:8000/api/users/export?format=csv&status=true&cargo=analista"
```

---

## 📊 Estrutura dos Dados

### Usuários (users)
```
- nome: string (obrigatório)
- email: string (obrigatório, único)
- cargo: enum [admin, coordenador, analista, visualizador]
- nivel: enum [junior, pleno, senior]
- certificacao: string (opcional)
- disponibilidade: string (opcional)
- modalidade: string (opcional)
- status: boolean (padrão: true)
```

### Agências (agencias)
```
- codigo: string (obrigatório, único) - ex: "1227-0"
- nome: string (obrigatório)
- cidade: string (obrigatório)
- estado: string (obrigatório, 2 chars) - ex: "SP"
- endereco: text (opcional)
- qtd_switches: integer (obrigatório)
- data_prevista: date (opcional) - formato: YYYY-MM-DD
- status: enum [aguardando, em_andamento, concluido]
```

### Switches (switches)
```
- numero_serie: string (obrigatório, único)
- modelo: string (obrigatório)
- hostname: string (obrigatório)
- agencia_codigo: string (obrigatório) - deve existir em agencias
- role: enum [access, distribution, core]
- status: enum [estoque, preparado, instalado, producao, rollback]
- vrp_version: string (opcional)
- pat_version: string (opcional)
- observacoes: text (opcional)
```

---

## 🐛 Troubleshooting

### Erro: "Connection refused" no frontend

```bash
# Verifique se o backend está rodando
curl http://localhost:8000/api/health

# Se não estiver, inicie:
cd backend
php artisan serve
```

### Erro: "CORS policy" no navegador

Edite `backend/.env` e adicione:
```env
CORS_ALLOWED_ORIGINS=http://localhost:3000
```

Reinicie o backend.

### Erro: "File too large"

O tamanho máximo é 5MB. Configure em `backend/.env`:
```env
IMPORT_MAX_FILE_SIZE=5120
IMPORT_MAX_RECORDS=1000
```

### Erro: "Database connection failed"

```bash
# Verifique se o PostgreSQL está rodando
docker ps | grep postgres

# Se não estiver, inicie:
docker-compose up -d postgres

# Verifique as credenciais em backend/.env:
DB_CONNECTION=pgsql
DB_HOST=localhost  # ou 'postgres' se usando docker
DB_PORT=5432
DB_DATABASE=redeman
DB_USERNAME=redeman
DB_PASSWORD=redeman123
```

### Logs detalhados

```bash
# Backend (Laravel)
tail -f backend/storage/logs/laravel.log

# Frontend (Console do navegador)
# Abra DevTools (F12) > Console
```

---

## 📈 Monitorando Importações

### Logs no Backend

Todos os eventos são logados automaticamente:

```bash
# Ver logs em tempo real
tail -f backend/storage/logs/laravel.log

# Buscar por importações
grep "Importação" backend/storage/logs/laravel.log
```

### Logs no Frontend

Abra o Console do navegador (F12) para ver:
- 📥 Downloads de templates
- 🔍 Validações de arquivos
- ⚡ Execuções de importação
- ✅ Sucessos e ❌ Erros

---

## 🎯 Casos de Uso

### Importação em Massa de Usuários

1. Baixe o template CSV
2. Preencha com os 18 analistas do projeto
3. Importe com "Substituir duplicados" marcado
4. Verifique no preview
5. Confirme a importação

### Atualização de Agências

1. Exporte as agências atuais
2. Edite o CSV com as mudanças
3. Importe com "Substituir duplicados" marcado
4. Novos dados serão atualizados

### Backup de Dados

1. Use "Exportar" para cada CRUD
2. Arquivos CSV podem ser abertos no Excel
3. Arquivos JSON podem ser usados em APIs

---

## 📞 Suporte

Se encontrar problemas:

1. **Verifique os logs** (backend e frontend)
2. **Consulte o troubleshooting** acima
3. **Revise a estrutura dos dados**
4. **Teste via API** para isolar o problema

---

## ✅ Checklist de Validação

- [ ] Backend rodando em http://localhost:8000
- [ ] Frontend rodando em http://localhost:3000
- [ ] PostgreSQL conectado e migrations executadas
- [ ] Templates sendo baixados corretamente
- [ ] Validação de arquivos funcionando
- [ ] Preview de importação exibindo corretamente
- [ ] Importação salvando no banco de dados
- [ ] Exportação gerando arquivos completos
- [ ] Logs sendo gravados no backend
- [ ] Notificações toast aparecendo no frontend

---

**🎉 Sistema pronto para uso!**

Para integrar em seu projeto existente, copie os componentes de `frontend/src/components/ImportExport` para sua aplicação React.