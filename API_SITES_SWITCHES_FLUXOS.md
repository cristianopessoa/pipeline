# API: Sites, Switches, Fluxos

Contrato de API padronizado para listagens com paginação, filtros e ordenação.

Endpoints (método GET)
- `/sites`
- `/switches`
- `/fluxos`

Query params comuns
- `page`: número da página (default: 1)
- `page_size`: itens por página (default: 10, máximo: 100)
- `sort`: coluna para ordenação (ver listas abaixo)
- `order`: `asc` ou `desc` (default: `desc`)
- `q`: busca textual (quando aplicável)

Filtros por endpoint
- `/sites`
  - `status` (se coluna existir)
  - `q` (aplica em `nome`, `codigo`, `sigla`)
  - `data_preparacao_from`, `data_preparacao_to`
  - `data_migracao_from`, `data_migracao_to`
  - `sort` permitido: `created_at`, `nome`, `codigo`, `sigla`, `data_preparacao`, `data_migracao`, `status`

- `/switches`
  - `status`, `role`
  - `site_id` (ou `agencia_id` conforme schema)
  - `q` (aplica em `modelo`, `hostname`, `numero_serie`)
  - `data_preparacao_from`, `data_preparacao_to`
  - `data_instalacao_from`, `data_instalacao_to`
  - `sort` permitido: `created_at`, `status`, `role`, `modelo`, `hostname`, `numero_serie`

- `/fluxos`
  - `status`, `fase`
  - `site_id` (ou `agencia_id` conforme schema)
  - `data_inicio_from`, `data_inicio_to`
  - `data_conclusao_from`, `data_conclusao_to`
  - `sort` permitido: `created_at`, `fase`, `status`, `data_inicio`, `data_conclusao`

Formato de resposta
```json
{
  "data": [
    { "...": "registro" }
  ],
  "pagination": {
    "page": 1,
    "page_size": 10,
    "total": 123,
    "has_next": true,
    "has_prev": false,
    "sort": "created_at",
    "order": "desc"
  },
  "filters": { "...": "eco dos filtros usados" }
}
```

Notas
- O backend detecta dinamicamente `site_id` vs `agencia_id` conforme migrações aplicadas.
- RBAC de escrita: `create`/`update` exigem `admin` ou `coordenador`; `delete` exige `admin`.
- Remoção de `sites` e `switches`: bloqueada quando em uso; removível apenas por `admin` quando sem vínculos.
- Auditoria mínima: ações de remoção e bloqueio são registradas em `backend/storage/audit.log`.
