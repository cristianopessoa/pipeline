# 📦 Guia de Instalação Completo - Windows 11

Guia passo a passo para instalar **TODOS** os componentes necessários no Windows 11.

---

## 📋 O que vamos instalar:

1. ✅ PHP 8.2+
2. ✅ Composer
3. ✅ Node.js 20+
4. ✅ PostgreSQL 16+

**Tempo total estimado:** 20-30 minutos

---

## 🔧 1. Instalar PHP 8.2

### 1.1 Baixar PHP

1. Acesse: https://windows.php.net/download/
2. Procure por **"PHP 8.2"** (Thread Safe)
3. Clique em **"VS16 x64 Thread Safe"** (arquivo .zip)
4. Baixe o arquivo (ex: `php-8.2.13-Win32-vs16-x64.zip`)

### 1.2 Extrair PHP

```powershell
# Crie uma pasta para o PHP
New-Item -Path "C:\php" -ItemType Directory -Force

# Extraia o ZIP baixado para C:\php
# (Use o Windows Explorer ou execute):
# - Clique com botão direito no arquivo zip
# - "Extrair Tudo..."
# - Escolha C:\php como destino
```

### 1.3 Configurar php.ini

```powershell
# Entre na pasta do PHP
cd C:\php

# Copie o arquivo de exemplo
copy php.ini-development php.ini

# Edite o php.ini
notepad php.ini
```

**No php.ini, encontre e descomente (remova o `;`) estas linhas:**

```ini
extension=curl
extension=fileinfo
extension=mbstring
extension=openssl
extension=pdo_pgsql
extension=pgsql
extension=zip
```

Salve e feche.

### 1.4 Adicionar PHP ao PATH

```powershell
# Abra PowerShell como ADMINISTRADOR
# Clique com botão direito no PowerShell > "Executar como administrador"

# Adicione PHP ao PATH
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\php", "Machine")

# Feche e reabra o PowerShell para aplicar
```

### 1.5 Verificar Instalação

```powershell
# Abra um NOVO PowerShell (normal, não precisa ser admin)
php -v

# Resultado esperado:
# PHP 8.2.13 (cli)...
```

✅ **PHP instalado com sucesso!**

---

## 📦 2. Instalar Composer

### 2.1 Baixar Composer

1. Acesse: https://getcomposer.org/download/
2. Clique em **"Composer-Setup.exe"** (Windows Installer)
3. Baixe o arquivo

### 2.2 Executar Instalador

1. Execute o `Composer-Setup.exe` baixado
2. Na tela "Choose a PHP installation":
   - Clique em **[Browse]**
   - Navegue até `C:\php\php.exe`
   - Selecione e clique **[Next]**
3. Deixe marcado "Add to PATH"
4. Clique em **[Install]**
5. Aguarde a instalação
6. Clique em **[Finish]**

### 2.3 Verificar Instalação

```powershell
# Abra um NOVO PowerShell
composer -V

# Resultado esperado:
# Composer version 2.6.5...
```

✅ **Composer instalado com sucesso!**

---

## 🟢 3. Instalar Node.js 20

### 3.1 Baixar Node.js

1. Acesse: https://nodejs.org/
2. Clique em **"LTS"** (recomendado)
3. Baixe o instalador Windows (`.msi`)

### 3.2 Executar Instalador

1. Execute o arquivo `.msi` baixado
2. Clique em **[Next]**
3. Aceite os termos → **[Next]**
4. Escolha o local de instalação (padrão está OK) → **[Next]**
5. Mantenha todas as opções marcadas → **[Next]**
6. Marque **"Automatically install the necessary tools"** → **[Next]**
7. Clique em **[Install]**
8. Aguarde a instalação
9. Clique em **[Finish]**

### 3.3 Verificar Instalação

```powershell
# Abra um NOVO PowerShell
node -v
npm -v

# Resultado esperado:
# v20.10.0
# 10.2.3
```

✅ **Node.js e NPM instalados com sucesso!**

---

## 🐘 4. Instalar PostgreSQL 16

### 4.1 Baixar PostgreSQL

1. Acesse: https://www.postgresql.org/download/windows/
2. Clique em **"Download the installer"**
3. Escolha **PostgreSQL 16.x** para Windows x86-64
4. Baixe o instalador (`.exe`)

### 4.2 Executar Instalador

1. Execute o arquivo `.exe` baixado
2. Clique em **[Next]**
3. **Installation Directory:** Deixe padrão → **[Next]**
4. **Select Components:** Marque tudo → **[Next]**
5. **Data Directory:** Deixe padrão → **[Next]**
6. **Password:** Digite `postgres` (ou outra senha - **ANOTE ISSO!**)
7. Confirme a senha → **[Next]**
8. **Port:** Deixe `5432` → **[Next]**
9. **Locale:** Deixe padrão → **[Next]**
10. Clique em **[Next]** → **[Next]** → **[Finish]**

**IMPORTANTE:** Guarde a senha que você criou!

### 4.3 Adicionar PostgreSQL ao PATH

```powershell
# PowerShell como ADMINISTRADOR
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\Program Files\PostgreSQL\16\bin", "Machine")

# Feche e reabra o PowerShell
```

### 4.4 Verificar Instalação

```powershell
# Abra um NOVO PowerShell
psql --version

# Resultado esperado:
# psql (PostgreSQL) 16.1
```
# senha do postgres 
SenhaSegura

### 4.5 Criar Banco de Dados do Projeto

```powershell
# Entre no PostgreSQL (use a senha que você criou)
psql -U postgres

# Dentro do psql, execute (um de cada vez):
CREATE DATABASE redeman;
CREATE USER redeman WITH PASSWORD 'redeman123';
GRANT ALL PRIVILEGES ON DATABASE redeman TO redeman;
ALTER DATABASE redeman OWNER TO redeman;

# Saia do psql
\q
```

### 4.6 Testar Conexão

```powershell
# Teste se consegue conectar ao banco criado
psql -U redeman -d redeman -h localhost

# Se pedir senha, digite: redeman123
# Se conectar, digite \q para sair
```

✅ **PostgreSQL instalado e configurado!**

---

## ✅ Verificação Final - Tudo Instalado

Execute todos os comandos abaixo **em um NOVO PowerShell:**

```powershell
# 1. PHP
php -v
# Deve mostrar: PHP 8.2.x

# 2. Composer
composer -V
# Deve mostrar: Composer version 2.x

# 3. Node.js
node -v
# Deve mostrar: v20.x

# 4. NPM
npm -v
# Deve mostrar: 10.x

# 5. PostgreSQL
psql --version
# Deve mostrar: psql (PostgreSQL) 16.x
```

**Se TODOS mostrarem as versões, está tudo OK!** ✅✅✅

---

## 🚀 Próximo Passo: Executar o Projeto

Agora que tudo está instalado, siga o guia:

👉 **[EXECUTAR_LOCAL_WINDOWS.md](EXECUTAR_LOCAL_WINDOWS.md)**

Resumo rápido:

```powershell
# Terminal 1 - Backend
cd c:\projetos\pipeline\backend
composer install
copy .env.example .env
notepad .env  # Configure o banco
php artisan key:generate
php artisan migrate
php artisan serve  # ✓ http://localhost:8000

# Terminal 2 - Frontend
cd c:\projetos\pipeline\frontend
npm install
npm run dev  # ✓ http://localhost:3000
```

---

## 🐛 Problemas na Instalação

### PHP não aparece no PATH

```powershell
# PowerShell como ADMINISTRADOR
$env:Path += ";C:\php"
[Environment]::SetEnvironmentVariable("Path", $env:Path, "Machine")
```

### Composer não encontra PHP

Durante a instalação do Composer:
1. Marque "Developer mode"
2. Digite manualmente: `C:\php\php.exe`

### PostgreSQL pede senha e não aceita

1. Vá em: `C:\Program Files\PostgreSQL\16\data\pg_hba.conf`
2. Abra no Notepad como Administrador
3. Mude todas as linhas que têm `md5` para `trust`
4. Salve
5. Reinicie o PostgreSQL:
   ```powershell
   Restart-Service postgresql-x64-16
   ```

### Erro "Visual C++ Runtime" ao instalar PHP

Baixe e instale:
- Visual C++ Redistributable: https://aka.ms/vs/17/release/vc_redist.x64.exe

---

## 📊 Resumo das Instalações

| Software | Versão | Instalado em | PATH |
|----------|--------|--------------|------|
| PHP | 8.2+ | C:\php | ✅ |
| Composer | 2.x | C:\ProgramData\ComposerSetup | ✅ |
| Node.js | 20.x | C:\Program Files\nodejs | ✅ |
| PostgreSQL | 16.x | C:\Program Files\PostgreSQL\16 | ✅ |

---

## 🎯 Checklist Pós-Instalação

- [ ] PHP 8.2+ instalado e no PATH
- [ ] Composer instalado e funcionando
- [ ] Node.js 20+ instalado
- [ ] NPM funcionando
- [ ] PostgreSQL instalado e rodando
- [ ] Banco `redeman` criado
- [ ] Usuário `redeman` criado
- [ ] Todas as ferramentas funcionam em PowerShell novo

---

**✅ Parabéns! Tudo instalado e pronto para desenvolver!**

Agora siga o próximo guia: **[EXECUTAR_LOCAL_WINDOWS.md](EXECUTAR_LOCAL_WINDOWS.md)**