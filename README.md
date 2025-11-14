# RedeMan - Sistema de Gerenciamento de Migração Switches Huawei

Sistema refatorado para funcionar apenas na porta 3000, sem dependências de PHP, Apache ou banco de dados externo.

## 🚀 Execução Rápida

### Pré-requisitos
- Node.js 18+ instalado
- npm ou yarn

### Instalação e Execução

1. **Navegar para o diretório do frontend:**
   ```bash
   cd frontend
   ```

2. **Instalar dependências:**
   ```bash
   npm install
   ```

3. **Executar o sistema:**
   ```bash
   npm run dev
   ```

4. **Acessar o sistema:**
   - Abra o navegador em: `http://localhost:3000`
   - Login padrão:
     - **Email:** admin@redeman.com
     - **Senha:** redeman123

## 📋 Funcionalidades

### ✅ Sistema Atual
- **Dashboard** com visão geral do sistema
- **Gestão de Sites** (crud completo)
- **Gestão de Switches** (crud completo)
- **Gestão de Usuários** (crud completo)
- **Gestão de Projetos** (crud completo)
- **Gestão de Tarefas** (crud completo)
- **Import/Export** de dados (CSV/JSON)
- **Sistema de Disponibilidades**
- **Gestão de Agenda Semanal**
- **Sistema de autenticação local**
- **Persistência de dados no navegador** (IndexedDB)

### 📊 Dados de Exemplo
O sistema vem com dados de exemplo pré-carregados:
- Usuário administrador
- Site de exemplo (Campus Brasília)
- Projetos e tarefas de demonstração

## 🏗️ Arquitetura

### Antes (Complexa)
```
Frontend (React) → API (PHP/Laravel) → PostgreSQL + Docker
                ↓
        Apache/Nginx Server
```

### Agora (Simplificada)
```
Frontend (React) → Service Layer (JavaScript) → IndexedDB (Browser)
                ↓
              localhost:3000
```

## 🔧 Tecnologias

- **Frontend:** React 18 + Vite
- **UI:** Tailwind CSS + Flowbite
- **Persistência:** IndexedDB + localStorage
- **Build:** Vite
- **Deploy:** Nenhum servidor externo necessário

## 📁 Estrutura do Projeto

```
c:/projetos/pipeline/
├── frontend/              # Aplicação React completa
│   ├── src/
│   │   ├── components/    # Componentes React
│   │   ├── pages/         # Páginas do sistema
│   │   ├── services/      # Services locais (API simulada)
│   │   └── App.jsx        # App principal
│   ├── public/            # Arquivos públicos
│   └── package.json       # Dependências
├── docs/                  # Documentação adicional
└── README.md              # Este arquivo
```

## 🔐 Autenticação

O sistema possui um sistema de autenticação local simples:
- **Token:** Armazenado no localStorage
- **Sessão:** Mantida durante o uso
- **Validação:** Local, sem servidor

## 💾 Dados

### Persistência
- **IndexedDB:** Para dados estruturados (usuários, sites, projetos, etc.)
- **localStorage:** Para sessão e configurações
- **Dados de exemplo:** Carregados automaticamente na primeira execução

### Backup e Restauração
- **Export:** Funcionalidade de exportar dados em CSV/JSON
- **Import:** Funcionalidade de importar dados
- **Reset:** Limpeza completa da base de dados

## 🚀 Deploy

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm run build
npm run preview
```

O build gerado em `dist/` pode ser servido por qualquer servidor web estático.

## 🛠️ Configurações

### Variáveis de Ambiente (Frontend)
- `VITE_API_URL`: Não utilizada mais (dados são locais)
- Sistema funciona 100% offline

### Configurações Vite
- **Porta:** 3000 (configurado para localhost apenas)
- **Proxy:** Removido (não necessário)
- **Hot Reload:** Ativo para desenvolvimento

## 📝 Comandos

```bash
# Desenvolvimento
npm run dev          # Executar em modo desenvolvimento
npm run build        # Gerar build de produção
npm run preview      # Visualizar build de produção
npm run lint         # Verificar código com ESLint
```

## 🔄 Migração de Dados

Se você possui dados do sistema anterior (com PHP/PostgreSQL):

1. **Exportar dados** do sistema antigo via interface web
2. **Importar dados** no novo sistema usando a funcionalidade de import
3. **Verificar integridade** dos dados importados

## 🐛 Solução de Problemas

### Porta 3000 em uso
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID_DO_PROCESSO> /F

# Ou alterar porta no vite.config.js
```

### Dados não persistem
- Verificar se IndexedDB está habilitado no navegador
- Limpar dados: usar função "Reset Database" na interface

### Performance
- O sistema é otimizado para uso local
- Dados são carregados sob demanda
- Cache automático para melhor performance

## 📞 Suporte

Para questões sobre a nova arquitetura:
1. Verificar console do navegador para erros
2. Confirmar versão do Node.js (18+)
3. Reinstalar dependências: `rm -rf node_modules && npm install`

## 🎯 Próximos Passos

- [ ] Implementar PWA (Progressive Web App)
- [ ] Adicionar mais funcionalidades de relatórios
- [ ] Melhorar sistema de notificações
- [ ] Implementar sincronização em nuvem (opcional)

---

**Versão:** 2.0 (Arquitetura Simplificada)
**Data:** 2025-01-13
**Tecnologia:** React + IndexedDB (Sem Backend PHP)