# ✅ Checklist de Verificação - Windows 11 + Docker

Este guia é específico para **Windows 11** com **Docker Desktop** já instalado.

---

## 🔍 Pré-requisitos (Verificar)

### ✅ Docker Desktop
```powershell
# Abra o PowerShell e execute:
docker --version
docker-compose --version

# Resultado esperado:
# Docker version 24.x.x
# Docker Compose version v2.x.x
```

**Se não aparecer:** Certifique-se que o Docker Desktop está rodando (ícone na bandeja do sistema)

### ✅ Estrutura do Projeto
```
c:\projetos\pipeline\
├── README.md
├── COMO_EXECUTAR.md
├── docker-compose.yml
├── backend/
│   ├── .env.example
│   ├── app/
│   ├── routes/
│   └── ...
└── frontend/
    ├── package.json
    ├── src/
    └── ...
```

---

## 🚀 Passo a Passo para Executar

### 1️⃣ Abrir PowerShell na Pasta do Projeto

```powershell
# Navegue até a pasta do projeto
cd c:\projetos\pipeline

# Confirme que está no lugar certo
dir

# Deve mostrar: README.md, docker-compose.yml, backend/, frontend/
```

### 2️⃣ Iniciar os Containers Docker

```powershell
# Inicie os containers em modo detached (segundo plano)
docker-compose up -d

# Aguarde alguns segundos...
# Você verá mensagens como:
# Creating redeman_postgres ... done
# Creating redeman_backend  ... done
# Creating redeman_frontend ... done
```

### 3️⃣ Verificar se os Containers Estão Rodando

```powershell
# Liste os containers ativos
docker ps

# Você deve ver 3 containers:
# - redeman_postgres (porta 5432)
# - redeman_backend  (porta 8000)
# - redeman_frontend (porta 3000)
```

**Se algum container não estiver rodando:**
```powershell
# Veja os logs do container com problema
docker logs redeman_backend
docker logs redeman_frontend
docker logs redeman_postgres
```

### 4️⃣ Configurar o Backend (Laravel)

```powershell
# Entre no container do backend
docker exec -it redeman_backend bash

# DENTRO do container, execute (um de cada vez):
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed

# Saia do container
exit
```

**Resultado esperado:**
- ✅ Dependências instaladas
- ✅ Chave da aplicação gerada
- ✅ Tabelas criadas no banco
- ✅ Dados de exemplo inseridos

### 5️⃣ Verificar Backend

```powershell
# Teste o endpoint de health check
curl http://localhost:8000/api/health

# Ou abra no navegador:
# http://localhost:8000/api/health

# Resultado esperado:
# {
#   "status": "ok",
#   "timestamp": "2025-11-07T...",
#   "service": "RedeMan API",
#   "version": "1.0.0"
# }
```

### 6️⃣ Verificar Frontend

```powershell
# Abra o navegador em:
# http://localhost:3000

# Você deve ver a página do sistema com:
# - "Sistema Import/Export" no topo
# - 3 cards: Usuários, Agências BB, Switches
# - Botões: Baixar Template, Importar, Exportar
```

---

## 🧪 Testando o Sistema

### Teste 1: Baixar Template

1. Abra http://localhost:3000
2. No card **"Usuários"**, clique em **[Baixar Template]**
3. Selecione **CSV**
4. Clique em **[Download]**

**✅ Verificação:** Arquivo `template_users_2025-XX-XX.csv` foi baixado

### Teste 2: Visualizar Template

1. Abra o arquivo CSV baixado no Excel ou Bloco de Notas
2. Você deve ver os headers:
   ```
   nome,email,cargo,nivel,certificacao,disponibilidade,modalidade,status
   ```

**✅ Verificação:** Headers estão corretos

### Teste 3: Importar Dados

1. Edite o arquivo CSV e adicione uma linha:
   ```csv
   nome,email,cargo,nivel,certificacao,disponibilidade,modalidade,status
   Teste Silva,teste@v2mr.com,analista,pleno,CCNA,Integral,remoto,true
   ```

2. Salve o arquivo

3. No navegador, clique em **[Importar]**

4. Arraste o arquivo ou clique para selecionar

5. Marque **☐ Substituir duplicados**

6. Clique em **[Próximo]**

7. Você verá o preview:
   - ✅ 1 registro válido (verde)
   - Dados do usuário na tabela

8. Clique em **[Importar (1 registros)]**

**✅ Verificação:** 
- Notificação verde: "Importação concluída! 1 criados, 0 atualizados"
- Modal fecha automaticamente

### Teste 4: Exportar Dados

1. No card **"Usuários"**, clique em **[Exportar Dados]**

2. Arquivo será baixado automaticamente

3. Abra o arquivo CSV

**✅ Verificação:** 
- Arquivo contém o usuário "Teste Silva" que você importou
- Todos os campos estão presentes

---

## 🔍 Checklist de Validação Final

Execute cada item e marque ✅:

### Infraestrutura
- [ ] Docker Desktop está rodando
- [ ] 3 containers estão ativos (postgres, backend, frontend)
- [ ] Não há erros nos logs: `docker logs redeman_backend`

### Backend
- [ ] http://localhost:8000/api/health retorna status "ok"
- [ ] Banco de dados conectado (migrations executadas)
- [ ] Logs estão sendo gravados em `backend/storage/logs/laravel.log`

### Frontend
- [ ] http://localhost:3000 está acessível
- [ ] Página carrega sem erros
- [ ] Console do navegador (F12) não mostra erros críticos

### Funcionalidades Import/Export
- [ ] Template CSV é baixado corretamente
- [ ] Template JSON é baixado corretamente
- [ ] Upload de arquivo funciona (drag & drop)
- [ ] Validação detecta erros no arquivo
- [ ] Preview mostra os dados corretamente
- [ ] Importação salva no banco de dados
- [ ] Exportação gera arquivo completo

### Logs e Monitoramento
- [ ] Logs do backend mostram operações: `docker logs -f redeman_backend`
- [ ] Console do navegador mostra mensagens de sucesso/erro
- [ ] Toast notifications aparecem (cantos superior direito)

---

## 🐛 Problemas Comuns no Windows

### Problema: "docker-compose: command not found"

**Solução:**
```powershell
# Use "docker compose" (sem hífen) no Windows moderno
docker compose up -d

# Ou instale docker-compose separadamente
```

### Problema: "Port 3000 is already in use"

**Solução:**
```powershell
# Veja qual processo está usando a porta
netstat -ano | findstr :3000

# Mate o processo (substitua PID pelo número mostrado)
taskkill /PID 1234 /F

# Ou mude a porta no docker-compose.yml:
# "3001:3000" ao invés de "3000:3000"
```

### Problema: "Permission denied" ao criar arquivos

**Solução:**
Execute o PowerShell como Administrador:
1. Clique com botão direito no PowerShell
2. "Executar como administrador"
3. Rode os comandos novamente

### Problema: Containers não iniciam

**Solução:**
```powershell
# Pare todos os containers
docker-compose down

# Remova volumes antigos
docker-compose down -v

# Reconstrua e inicie
docker-compose up -d --build
```

### Problema: Backend não conecta no banco

**Solução:**
```powershell
# Entre no container do backend
docker exec -it redeman_backend bash

# Verifique as variáveis de ambiente
env | grep DB_

# Deve mostrar:
# DB_HOST=postgres (não localhost!)
# DB_DATABASE=redeman
# DB_USERNAME=redeman
# DB_PASSWORD=redeman123

# Se estiver errado, edite backend/.env e reinicie:
exit
docker-compose restart backend
```

---

## 📊 Comandos Úteis do Docker no Windows

```powershell
# Ver containers rodando
docker ps

# Ver TODOS os containers (incluindo parados)
docker ps -a

# Ver logs em tempo real
docker logs -f redeman_backend

# Parar todos os containers
docker-compose down

# Parar e remover volumes (CUIDADO: apaga dados do banco!)
docker-compose down -v

# Reiniciar um container específico
docker-compose restart backend

# Reconstruir containers (após mudar código)
docker-compose up -d --build

# Entrar em um container
docker exec -it redeman_backend bash

# Ver uso de recursos
docker stats
```

---

## 🎯 Próximos Passos Após Validação

Depois que todos os itens da checklist estiverem ✅:

1. **Teste com dados reais** (seus 18 analistas, 223 agências)
2. **Integre no projeto existente** (copie componentes para seu app)
3. **Customize a interface** (cores, logos, textos)
4. **Configure autenticação** (JWT com Laravel Sanctum)
5. **Deploy em produção** (configure .env de produção)

---

## 📞 Suporte Rápido

**Container não inicia:**
```powershell
docker logs redeman_backend
docker logs redeman_frontend
```

**Backend com erro:**
```powershell
docker exec -it redeman_backend bash
tail -f storage/logs/laravel.log
```

**Frontend com erro:**
- Abra http://localhost:3000
- Pressione F12 (DevTools)
- Vá na aba Console
- Veja os erros em vermelho

---

**🎉 Sucesso! Sistema funcionando perfeitamente!**

Se todos os itens do checklist estão ✅, seu sistema está pronto para uso.