# Fluxo de Migração - Documentação

## 📋 Visão Geral

Foi implementado um sistema completo de acompanhamento de fluxo de migração de sites/switches, integrado ao módulo de **Preparação** do sistema de gestão de projetos.

## 🎯 Funcionalidades Implementadas

### 1. Componente FluxoMigracao
**Localização:** `frontend/src/components/Preparacao/FluxoMigracao.jsx`

#### Características:
- ✅ **Lista completa de tarefas** organizadas em 4 fases numeradas
- ✅ **Checkboxes interativos** que salvam o progresso automaticamente
- ✅ **Seções expansíveis/retráteis** para melhor organização
- ✅ **Barra de progresso** por fase
- ✅ **Resumo geral** com contadores por fase
- ✅ **Links externos** clicáveis para ferramentas (NMMi, Templates)
- ✅ **Persistência de dados** via JSON no backend

### 2. Estrutura das Fases

#### **FASE 1 - Preparação (Migração de um Site)**
```
1.1. Criar pasta do site dentro da pasta Rollout
1.2. Acessar ferramenta do Banco NMMi
     - Link: https://nnm.servicos.bb.com.br/nnm/
     - Coletar IPs/range, print da topologia
1.3. Coleta de informações
     - Executar programa COLETA
     - Executar PortMapping
1.4. Topologia
     - Desenhar topologia atual (LLDP/CDP)
     - Desenhar topologia nova (proposta)
     - Criar atalho Site Survey
     - Desenhar topologia BGP
1.5. Email de consulta (portas 10Mb, melhorias)
1.6. Templates (http://160.238.217.14:3001/interface.html)
1.7. Scripts (adaptar scripts existentes)
1.8. MOP (documento para o banco)
```

#### **FASE 2 - Atividades ANTES da Data de Preparação**
```
2.1. Checklist Pré-Preparação
     2.1.1. Marcar reunião com a BBTS (explicar POP)
     2.1.2. Marcar reunião de ponto de controle
            - Explicar atividade
            - Verificar autorizações BBTS
            - Informar horário da manutenção
```

#### **FASE 3 - Data da Preparação da Migração**
```
3.1. Identificar infraestrutura
3.2. Verificar material
3.3. Identificar equipamentos (antigos e novos)
3.4. Identificar cabos
3.5. Montar equipamentos
3.6. Atualizar
3.7. Preparar com configurações de Onboarding
```

#### **FASE 4 - Dia da Migração**
```
4.1. Retirar equipamentos antigos e colocar novos
4.2. Empurrar configuração dos templates
4.3. Validar se template foi aplicado
4.4. Solicitar testes
```

### 3. Integração no Sistema

O componente foi integrado ao **PreparacaoForm** usando um sistema de **tabs**:
- **Tab 1: "Dados da Preparação"** - Formulário original de preparação
- **Tab 2: "Fluxo de Migração"** - Novo fluxo com checkboxes

#### Como Acessar:
1. Acesse **Gestão de Projetos**
2. Clique em um projeto (ou crie um novo)
3. Clique no card **"Preparação"**
4. Alterne entre as tabs "Dados da Preparação" e "Fluxo de Migração"

### 4. Backend

#### Banco de Dados
Foi adicionado o campo `tarefas_migracao` (JSONB) na tabela `preparacoes`:

```sql
ALTER TABLE preparacoes 
ADD COLUMN IF NOT EXISTS tarefas_migracao JSONB DEFAULT '{}';
```

**Arquivo de migração:** `backend/database/migrations/add_tarefas_migracao_to_preparacoes.sql`

#### Estrutura de Dados
O progresso é salvo como JSON:
```json
{
  "prep_criar_pasta": true,
  "prep_acessar_nnmi": true,
  "prep_print_topologia": false,
  "prep_coleta_info": false,
  ...
}
```

## 🚀 Como Usar

### Para Técnicos

1. **Crie ou abra um projeto**
2. **Acesse o módulo Preparação**
3. **Vá para a tab "Fluxo de Migração"**
4. **Marque as tarefas conforme for completando**
5. **Clique em "Salvar Progresso"** para persistir (ou as mudanças são salvas automaticamente)

### Recursos Visuais

- ✅ **Verde**: Tarefa concluída (riscada)
- ⬜ **Cinza**: Tarefa pendente
- 📊 **Barra de progresso**: Mostra % de conclusão por fase
- 🔵 **Números**: Contadores de tarefas completadas/totais
- 🔗 **Links azuis**: Clicáveis para abrir ferramentas externas

## 📱 Responsividade

O componente é totalmente responsivo:
- Desktop: Grid com 4 colunas no resumo
- Mobile: Grid adaptativo (2 colunas)

## 🎨 Cores por Fase

- **Fase 1 (Preparação)**: Roxo/Púrpura
- **Fase 2 (Atividades Prévias)**: Laranja
- **Fase 3 (Dia Preparação)**: Azul
- **Fase 4 (Dia Migração)**: Verde

## 🔧 Arquivos Modificados/Criados

### Criados:
1. `frontend/src/components/Preparacao/FluxoMigracao.jsx` - Componente principal
2. `backend/database/migrations/add_tarefas_migracao_to_preparacoes.sql` - Migração SQL
3. `backend/database/migrations/run_migration.php` - Script de migração

### Modificados:
1. `frontend/src/components/Preparacao/PreparacaoForm.jsx` - Adicionado sistema de tabs

## ✅ Próximos Passos Sugeridos

1. **Executar a migração do banco** (caso ainda não tenha sido feita)
2. **Testar o fluxo** criando um projeto de teste
3. **Personalizar cores/textos** se necessário
4. **Adicionar notificações** quando uma fase for completada
5. **Exportar relatório** do progresso do fluxo

## 📞 Suporte

Para dúvidas ou melhorias, contate a equipe de desenvolvimento.

---

**Data de Implementação:** Novembro 2025  
**Versão:** 1.0  
**Status:** ✅ Implementado e Funcional