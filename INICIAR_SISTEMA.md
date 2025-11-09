# 🚀 Como Iniciar e Testar o Sistema RedeMan

## ⚡ Início Rápido

### Opção 1: Com Docker (Mais Fácil)

```bash
# Na raiz do projeto
docker-compose up -d

# Aguarde 30 segundos para os serviços iniciarem
```

### Opção 2: Sem Docker (Manual)

**Terminal 1 - Backend:**
```bash
cd backend
php artisan serve
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

---

## 🌐 URLs Disponíveis

### 1️⃣ Página de Status do Sistema
**URL:** http://localhost:3000/status

**O que você verá:**
- ✅ Status em tempo real de todos os serviços
- 🔄 Atualização automática a cada 10 segundos
- 📊 Informações detalhadas de cada componente:
  - **Backend API** - Servidor Laravel
  - **PostgreSQL** - Banco de dados
  - **Storage** - Sistema de arquivos

**Recursos:**
- Indicadores visuais de status (Verde = Ativo, Vermelho = Erro)
- Detalhes técnicos (versão, host, porta, etc.)
- Botão de atualização manual
- Toggle para ativar/desativar auto-refresh

### 2️⃣ Página de Import/Export
**URL:** http://localhost:3000/

Funcionalidades de importação e exportação de dados.

---

## 🔍 Verificação Rápida

### Testando se o Backend está rodando:

```bash
curl http://localhost:8000/api/health
```

**Resposta esperada:**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-08T01:00:00.000000Z",
  "services": {
    "backend": {
      "name": "Backend API",
      "status": "active",
      "version": "1.0.0"
    },
    "database": {
      "name": "PostgreSQL",
      "status": "active",
      "version": "16.x"
    },
    "storage": {
      "name": "Storage",
      "status": "active"
    }
  }
}
```

### Testando se o Frontend está rodando:

Abra o navegador em: http://localhost:3000/status

---

## 🐛 Problemas Comuns

### ❌ Erro: "Connection Refused" no localhost:3000

**Causa:** Frontend não está rodando

**Solução:**
```bash
cd frontend
npm install
npm run dev
```

Aguarde aparecer: `Local: http://localhost:3000`

---

### ❌ Erro: Backend mostra erro na página de status

**Causa:** Backend não está rodando ou não conecta ao banco

**Solução:**

1. **Verifique se o backend está rodando:**
```bash
# Windows
netstat -an | findstr "8000"

# Linux/Mac
lsof -i :8000
```

2. **Se não estiver rodando, inicie:**
```bash
cd backend
php artisan serve
```

3. **Configure o .env:**
```bash
cd backend
copy .env.example .env  # Windows
# ou
cp .env.example .env    # Linux/Mac

php artisan key:generate
```

---

### ❌ Erro: PostgreSQL mostra erro

**Causa:** Banco de dados não está rodando

**Solução com Docker:**
```bash
docker-compose up -d postgres
```

**Solução sem Docker:**
- Certifique-se de que o PostgreSQL está instalado e rodando
- Verifique as credenciais no arquivo `backend/.env`:
  ```env
  DB_CONNECTION=pgsql
  DB_HOST=127.0.0.1
  DB_PORT=5432
  DB_DATABASE=redeman
  DB_USERNAME=redeman
  DB_PASSWORD=redeman123
  ```

---

### ❌ Erro: "404 Not Found" ao acessar /status

**Causa:** Cache do navegador ou problema com rotas do React

**Solução:**
1. Limpe o cache do navegador (Ctrl+Shift+R ou Cmd+Shift+R)
2. Acesse diretamente: http://localhost:3000/status
3. Recarregue o frontend:
```bash
cd frontend
npm run dev
```

---

## 📋 Checklist de Inicialização

Antes de testar, verifique:

- [ ] Docker está rodando (se usar Docker)
- [ ] PostgreSQL está rodando (se não usar Docker)
- [ ] Backend iniciado e respondendo na porta 8000
- [ ] Frontend iniciado e respondendo na porta 3000
- [ ] Arquivo `.env` configurado no backend
- [ ] Migrations executadas (`php artisan migrate`)

---

## 🎯 Testando a Página de Status

1. **Acesse:** http://localhost:3000/status

2. **Você deve ver:**
   - Cabeçalho com título "Status do Sistema"
   - Botão de "Atualizar"
   - Checkbox "Auto-atualizar"
   - Card de status geral (verde se tudo OK)
   - 3 cards de serviços:
     - Backend API
     - PostgreSQL
     - Storage

3. **Teste os recursos:**
   - Clique em "Atualizar" - deve recarregar os status
   - Desmarque "Auto-atualizar" - para as atualizações automáticas
   - Marque novamente - volta a atualizar a cada 10 segundos

4. **Interpretação dos indicadores:**
   - ✅ Verde = Serviço funcionando perfeitamente
   - ⚠️ Amarelo = Serviço com avisos
   - ❌ Vermelho = Serviço com erro ou parado

---

## 🔧 Comandos Úteis

### Parar tudo:
```bash
# Docker
docker-compose down

# Sem Docker (pressione Ctrl+C em cada terminal)
```

### Ver logs:
```bash
# Docker - Backend
docker logs -f redeman_backend

# Docker - Frontend
docker logs -f redeman_frontend

# Sem Docker - Backend
tail -f backend/storage/logs/laravel.log
```

### Reiniciar serviços:
```bash
# Docker
docker-compose restart

# Sem Docker
# Pressione Ctrl+C nos terminais e rode os comandos novamente
```

---

## 🎉 Pronto!

Se todos os serviços mostrarem status "Ativo" (verde), o sistema está funcionando perfeitamente!

A página de status atualiza automaticamente e mostra em tempo real qualquer problema que possa surgir.

### Navegação:
- **Status do Sistema:** http://localhost:3000/status
- **Import/Export:** http://localhost:3000/

Use o menu de navegação no topo da página para alternar entre as funcionalidades.

---

## 💡 Dica

Deixe a página de status aberta em uma aba separada para monitorar o sistema enquanto trabalha com o Import/Export!