# 🚀 Executar Localmente no Windows 11 (SEM Docker)

Guia para rodar o sistema **localmente** no Windows 11, sem Docker.

---

## 📋 Pré-requisitos

Certifique-se de ter instalado:

- ✅ **PHP 8.2+** ([Download](https://windows.php.net/download/))
- ✅ **Composer** ([Download](https://getcomposer.org/download/))
- ✅ **Node.js 20+** ([Download](https://nodejs.org/))
- ✅ **PostgreSQL 16+** ([Download](https://www.postgresql.org/download/windows/))

### Verificar Instalações

```powershell
# Abra o PowerShell e execute:
php -v          # PHP 8.2.x ou superior
composer -V     # Composer version 2.x
node -v         # v20.x ou superior
npm -v          # 10.x ou superior
psql --version  # PostgreSQL 16.x
```

---

## 🗄️ Passo 1: Configurar PostgreSQL

### 1.1 Criar Banco de Dados

```powershell
# Entre no PostgreSQL (senha padrão: postgres)
psql -U postgres

# Dentro do psql, execute:
CREATE DATABASE redeman;
CREATE USER redeman WITH PASSWORD 'redeman123';
GRANT ALL PRIVILEGES ON DATABASE redeman TO redeman;

# Saia do psql
\q
```

### 1.2 Testar Conexão

```powershell
# Teste se consegue conectar
psql -U redeman -d redeman -h localhost

# Se conectar, digite \q para sair
```

---

## 🔧 Passo 2: Configurar Backend (Laravel)

### 2.1 Navegar para a Pasta Backend

```powershell
cd c:\projetos\pipeline\backend
```

### 2.2 Instalar Dependências

```powershell
composer install
```

**Tempo estimado:** 1-2 minutos

### 2.3 Configurar Variáveis de Ambiente

```powershell
# Copie o arquivo de exemplo
copy .env.example .env

# Edite o arquivo .env (use notepad ou seu editor favorito)
notepad .env
```

**Configure estas linhas no .env:**
```env
APP_NAME=RedeMan
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=redeman
DB_USERNAME=redeman
DB_PASSWORD=redeman123
```

Salve e feche o arquivo.

### 2.4 Gerar Chave da Aplicação

```powershell
php artisan key:generate
```

**Resultado esperado:** `Application key set successfully.`

### 2.5 Executar Migrations

```powershell
php artisan migrate
```

**Resultado esperado:** 
```
Migration table created successfully.
Migrating: 2024_create_users_table
Migrated:  2024_create_users_table
...
```

### 2.6 Popular Banco com Dados de Exemplo (Opcional)

```powershell
php artisan db:seed
```

### 2.7 Iniciar Servidor Backend

```powershell
php artisan serve
```

**Resultado esperado:**
```
Starting Laravel development server: http://127.0.0.1:8000
[Press Ctrl+C to quit]
```

✅ **Backend rodando em:** http://localhost:8000

**DEIXE ESTE TERMINAL ABERTO!**

### 2.8 Testar Backend (Novo Terminal)

Abra um **NOVO PowerShell** e teste:

```powershell
curl http://localhost:8000/api/health
```

**Resultado esperado:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-07T...",
  "service": "RedeMan API",
  "version": "1.0.0"
}
```

✅ Backend funcionando!

---

## 🎨 Passo 3: Configurar Frontend (React)

### 3.1 Abrir NOVO Terminal

Abra outro PowerShell (o backend deve continuar rodando no primeiro)

### 3.2 Navegar para a Pasta Frontend

```powershell
cd c:\projetos\pipeline\frontend
```

### 3.3 Instalar Dependências

```powershell
npm install
```

**Tempo estimado:** 2-5 minutos (depende da internet)

### 3.4 Iniciar Servidor Frontend

```powershell
npm run dev
```

**Resultado esperado:**
```
VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

✅ **Frontend rodando em:** http://localhost:3000

**DEIXE ESTE TERMINAL ABERTO TAMBÉM!**

---

## ✅ Passo 4: Acessar o Sistema

### 4.1 Abrir no Navegador

```
http://localhost:3000
```

Você deve ver:
- ✅ Título: "Sistema Import/Export"
- ✅ 3 cards: Usuários, Agências BB, Switches
- ✅ Botões funcionando

### 4.2 Testar Funcionalidade

1. **Baixar Template:**
   - Clique em [Baixar Template] no card "Usuários"
   - Escolha CSV
   - Clique em [Download]
   - ✅ Arquivo baixado

2. **Importar Dados:**
   - Edite o CSV:
     ```csv
     nome,email,cargo,nivel,certificacao,disponibilidade,modalidade,status
     João Teste,joao@teste.com,analista,pleno,CCNA,Integral,remoto,true
     ```
   - Clique em [Importar]
   - Arraste o arquivo
   - Clique em [Próximo]
   - Veja o preview
   - Clique em [Importar]
   - ✅ Notificação de sucesso

3. **Exportar Dados:**
   - Clique em [Exportar Dados]
   - ✅ Arquivo baixado com dados

---

## 🔍 Checklist de Verificação

Execute cada item:

### Backend
- [ ] `php artisan serve` rodando sem erros
- [ ] http://localhost:8000/api/health retorna `{"status":"ok"}`
- [ ] Banco PostgreSQL conectado
- [ ] Migrations executadas

### Frontend
- [ ] `npm run dev` rodando sem erros
- [ ] http://localhost:3000 carrega a página
- [ ] Console (F12) sem erros críticos
- [ ] 3 cards visíveis

### Funcionalidades
- [ ] Download de template (CSV e JSON)
- [ ] Upload de arquivo (drag & drop)
- [ ] Preview de importação
- [ ] Importação salva no banco
- [ ] Exportação gera arquivo

---

## 🐛 Problemas Comuns

### "Port 8000 is already in use"

```powershell
# Veja qual processo está usando
netstat -ano | findstr :8000

# Mate o processo (substitua PID)
taskkill /PID 1234 /F

# Ou use outra porta:
php artisan serve --port=8001
# Lembre de atualizar frontend/vite.config.js
```

### "Port 3000 is already in use"

```powershell
# Veja qual processo
netstat -ano | findstr :3000

# Mate o processo
taskkill /PID 1234 /F
```

### "SQLSTATE[08006] Connection refused"

```powershell
# Verifique se PostgreSQL está rodando
# Vá em: Serviços do Windows > PostgreSQL
# Ou pelo PowerShell:
Get-Service -Name postgresql*

# Se não estiver rodando:
Start-Service -Name postgresql-x64-16
```

### "Class 'PDO' not found"

Habilite a extensão PDO no PHP:

```powershell
# Encontre seu php.ini
php --ini

# Edite php.ini e descomente (remova o ;):
extension=pdo_pgsql
extension=pgsql

# Reinicie o servidor Laravel
```

### Erros no `npm install`

```powershell
# Limpe o cache
npm cache clean --force

# Delete node_modules e package-lock.json
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json

# Reinstale
npm install
```

---

## 📊 Estrutura em Execução

```
Terminal 1: Backend Laravel
┌─────────────────────────────────┐
│ cd backend                      │
│ php artisan serve               │
│                                 │
│ ✓ http://localhost:8000         │
│ [Ctrl+C para parar]             │
└─────────────────────────────────┘

Terminal 2: Frontend React
┌─────────────────────────────────┐
│ cd frontend                     │
│ npm run dev                     │
│                                 │
│ ✓ http://localhost:3000         │
│ [Ctrl+C para parar]             │
└─────────────────────────────────┘

PostgreSQL: Serviço Windows
┌─────────────────────────────────┐
│ ✓ postgresql-x64-16             │
│ Port: 5432                      │
│ Database: redeman               │
└─────────────────────────────────┘
```

---

## 🔄 Comandos Úteis

### Backend
```powershell
# Ver logs
tail -f storage/logs/laravel.log

# Limpar cache
php artisan cache:clear
php artisan config:clear
php artisan route:clear

# Reexecutar migrations (CUIDADO: apaga dados!)
php artisan migrate:fresh

# Reexecutar migrations + seeders
php artisan migrate:fresh --seed
```

### Frontend
```powershell
# Build para produção
npm run build

# Preview do build
npm run preview

# Verificar erros de lint
npm run lint
```

---

## 🚀 Próximos Passos

Agora você pode:

1. ✅ **Desenvolver localmente** sem Docker
2. ✅ **Testar todas as funcionalidades** de Import/Export
3. ✅ **Integrar no seu projeto existente** Laravel/React
4. ✅ **Fazer commit no Git** quando estiver satisfeito
5. ✅ **Deploy para produção** quando estiver pronto

---

## 📝 Para Subir no Git

```powershell
# Na raiz do projeto (c:\projetos\pipeline)
git add .
git commit -m "feat: Sistema completo de Import/Export para Users, Agências e Switches"
git push origin main
```

---

## 🌐 Deploy para Produção (Futuro)

Quando estiver pronto para produção:

1. **Configure .env de produção:**
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - Credenciais reais de banco

2. **Build do Frontend:**
   ```powershell
   cd frontend
   npm run build
   ```

3. **Otimize o Laravel:**
   ```powershell
   cd backend
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

4. **Use servidor web real:**
   - Apache + mod_php
   - Nginx + PHP-FPM
   - Ou serviços cloud (AWS, Azure, Heroku)

---

**✅ Sistema rodando localmente sem Docker!**

Ambos os servidores devem estar rodando:
- Backend: http://localhost:8000
- Frontend: http://localhost:3000

**Pressione Ctrl+C em cada terminal para parar os servidores.**