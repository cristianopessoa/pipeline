# 🎯 RedeMan - Sistema de Gerenciamento de Migração Switches Huawei

## 📋 Sobre o Projeto

Sistema desenvolvido para a **V2MR - NUVEMTECH** para gerenciar a migração de 223 agências do Banco do Brasil, substituindo switches Cisco por Huawei.

**Cliente:** Banco do Brasil  
**Parceiros:** ZOOMTECH (supervisão técnica) + BBTS (execução física)

---

## 🏗️ Stack Tecnológica

- **Backend:** PHP 8.2+ (Laravel 11)
- **Frontend:** React 18+ (Vite)
- **Styling:** Tailwind CSS 3+
- **Database:** PostgreSQL 16+
- **Auth:** JWT (Laravel Sanctum)
- **API:** RESTful

---

## 🚀 Instalação e Configuração

### Pré-requisitos

- Docker e Docker Compose
- Node.js 20+
- PHP 8.2+
- Composer

### Passo 1: Clone o Repositório

```bash
git clone <repository-url>
cd redeman-project
```

### Passo 2: Configure o Backend

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
```

### Passo 3: Configure o Frontend

```bash
cd ../frontend
npm install
```

### Passo 4: Inicie os Serviços com Docker

```bash
# Na raiz do projeto
docker-compose up -d
```

### Passo 5: Acesse o Sistema

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000/api
- **PostgreSQL:** localhost:5432

---

## 🔑 Credenciais Padrão

```
Email: admin@v2mr.com
Senha: Admin@123
```

---

## 📦 Estrutura do Projeto

```
redeman-project/
├── backend/                 # Laravel API
│   ├── app/
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   ├── Requests/
│   │   │   └── Resources/
│   │   ├── Models/
│   │   └── Services/       # Lógica de negócio
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   └── routes/
│       └── api.php
│
├── frontend/               # React App
│   ├── src/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── services/
│   │   └── pages/
│   └── package.json
│
└── docker-compose.yml
```

---

## 📥📤 Sistema de Import/Export

### Funcionalidades Disponíveis

O sistema possui import/export para:
- ✅ **Usuários** (Analistas V2MR)
- ✅ **Agências BB**
- ✅ **Switches**
- ✅ **Fluxos** (Equipes Externas)

### Como Usar

#### 1. Baixar Template

1. Acesse a lista do CRUD desejado
2. Clique em **[⬇️ Baixar Template]**
3. Escolha o formato (CSV ou JSON)
4. Clique em **[Download]**

#### 2. Preencher Dados

Edite o arquivo baixado com os dados desejados, respeitando:
- Headers/estrutura do template
- Formatos de dados (emails, datas, enums)
- Campos obrigatórios

#### 3. Importar Dados

1. Na lista do CRUD, clique em **[⬆️ Importar]**
2. Arraste o arquivo ou clique para selecionar
3. Configure opções:
   - `Substituir duplicados`: Atualiza registros existentes
   - `Ignorar erros`: Continua importação mesmo com erros
4. Clique em **[Próximo]**
5. Visualize o preview da importação
6. Confirme ou baixe o log de erros (se houver)
7. Clique em **[Importar]**

### Validações Automáticas

O sistema valida automaticamente:
- ✓ Formato de email
- ✓ Campos obrigatórios
- ✓ Duplicados (por email/código)
- ✓ Valores de enum válidos
- ✓ Formatos de data
- ✓ Relacionamentos (ex: agencia_codigo existe?)

### Formatos de Template

#### Usuários (CSV)
```csv
nome,email,cargo,nivel,certificacao,disponibilidade,modalidade,status
João Silva,joao@v2mr.com,analista,pleno,CCNA,Integral,remoto,ativo
```

#### Agências (CSV)
```csv
codigo,nome,cidade,estado,endereco,qtd_switches,data_prevista,status
1227-0,Ag Centro,São Paulo,SP,Av Paulista 1000,4,2025-12-01,aguardando
```

#### Switches (CSV)
```csv
numero_serie,modelo,hostname,agencia_codigo,role,status,vrp_version,pat_version,observacoes
SN123456,S5735-S24T4X,SW-AG1227-01,1227-0,access,estoque,V200R022C00,2.1.0,Novo
```

---

## 🧪 Testes

### Backend

```bash
cd backend

# Testar autenticação
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@v2mr.com","password":"Admin@123"}'

# Ver logs
tail -f storage/logs/laravel.log
```

### Frontend

```bash
cd frontend

# Desenvolvimento
npm run dev

# Build
npm run build

# Preview
npm run preview
```

---

## 🐳 Comandos Docker

```bash
# Iniciar serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Parar serviços
docker-compose down

# Reconstruir containers
docker-compose up -d --build
```

---

## 📊 Banco de Dados

### Modelos Principais

1. **users** - Analistas V2MR
2. **agencias** - Agências BB
3. **switches** - Switches Huawei
4. **fluxos** - Processo de migração
5. **fluxo_equipes** - Equipes externas (Zoomtech/BBTS)
6. **fluxo_anexos** - Arquivos do fluxo

### Seeds Disponíveis

```bash
php artisan db:seed --class=UserSeeder       # Usuário admin
php artisan db:seed --class=AgenciaSeeder    # 5 agências exemplo
php artisan db:seed --class=SwitchSeeder     # 10 switches exemplo
```

---

## 🔐 Níveis de Acesso

| Perfil | Permissões |
|--------|------------|
| **Admin** | CRUD completo, gerencia usuários, aprova migrações |
| **Coordenador** | Visualiza tudo, edita fluxos e agências |
| **Analista** | Visualiza tudo, edita apenas seus fluxos |
| **Visualizador** | Apenas leitura, dashboard e relatórios |

---

## 📝 Logs e Debug

Todos os controllers possuem logs detalhados:

```php
// Exemplo de log no backend
Log::info('Iniciando importação de usuários', [
    'arquivo' => $nomeArquivo,
    'registros' => count($dados)
]);
```

Para ver logs em tempo real:

```bash
# Backend
tail -f backend/storage/logs/laravel.log

# Frontend (console do browser)
F12 > Console
```

---

## 🆘 Troubleshooting

### Backend não inicia
```bash
php artisan config:clear
php artisan cache:clear
php artisan route:clear
```

### Banco de dados não conecta
```bash
# Verifique se o PostgreSQL está rodando
docker-compose ps

# Recrie o banco
php artisan migrate:fresh --seed
```

### Frontend não carrega
```bash
# Limpe cache do npm
rm -rf node_modules package-lock.json
npm install
```

---

## 📚 Documentação da API

### Endpoints de Import/Export

#### Baixar Template
```
GET /api/{model}/template?format=csv
GET /api/{model}/template?format=json
```

#### Importar Dados
```
POST /api/{model}/import
Body: multipart/form-data
- file: arquivo CSV ou JSON
- replace_duplicates: boolean
- ignore_errors: boolean
```

#### Exportar Dados
```
GET /api/{model}/export?format=csv
GET /api/{model}/export?format=json
```

Onde `{model}` pode ser: `users`, `agencias`, `switches`, `fluxos`

---

## 🤝 Contribuindo

1. Crie uma branch: `git checkout -b feature/nova-funcionalidade`
2. Commit suas mudanças: `git commit -m 'Adiciona nova funcionalidade'`
3. Push para a branch: `git push origin feature/nova-funcionalidade`
4. Abra um Pull Request

---

## 📞 Suporte

**Desenvolvedor:** V2MR - NUVEMTECH  
**Email:** suporte@v2mr.com

---

## 📄 Licença

Este projeto é proprietário da V2MR - NUVEMTECH.