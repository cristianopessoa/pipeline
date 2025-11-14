## Diagnóstico
- Frontend chama `axios.get('/api/analistas')` relativo ao host 3000, resultando em 404/HTML em vez de JSON (frontend/src/pages/Disponibilidades.jsx:121–129).
- O serviço central de API já define `baseURL` como `http://localhost:8000/api` (frontend/src/services/api.js:12), mas a página não o utiliza; importa `axios` diretamente.
- A lista filtra por `u.status`, campo ausente no endpoint atual, o que esvazia a lista (frontend/src/pages/Disponibilidades.jsx:333–339).
- Backend possui roteamento via `router.php` e mapeamento de rotas em `public/index.php`, porém o servidor precisa ser iniciado com o router (`php -S localhost:8000 router.php`) para que `GET /api/*` entregue JSON (public/index.php:15–19, router.php:12–21).
- `api/analistas.php` usa variáveis `PG*`, enquanto o `.env` do backend usa `DB_*` (backend/.env:11–16), podendo quebrar a conexão caso `PG*` não estejam disponíveis.

## Plano de Implementação
1. Frontend
- Trocar importação para usar o cliente central: `import api from '../services/api'`.
- Substituir chamadas diretas por `api.get('/analistas')`, `api.get('/disponibilidades', { params })`, `api.post('/disponibilidades/batch', ...)`, etc.
- Remover o filtro que exclui usuários sem `status`: retirar `.filter(u => u.status)` para exibir os analistas retornados.
- Manter UI intacta; `cargo`/`nivel` ausentes serão tratados com valores padrão já no JSX.

2. Backend (API PHP)
- Garantir o roteamento: iniciar servidor PHP com router: `php -S localhost:8000 router.php` para que `/api/analistas` direcione a `api/analistas.php`.
- Ajustar `api/analistas.php` para ler `backend/.env` (campos `DB_*`) e conectar via Postgres (`pgsql`), retornando `{ status: 'ok', data: [...] }` com pelo menos `id` e `nome`.
- Adicionar CORS no cabeçalho das respostas API (origem `http://localhost:3000`, métodos GET/POST/DELETE, headers Content-Type/Authorization), garantindo consumo pelo frontend.

3. Verificação
- Validar endpoint: `GET http://localhost:8000/api/test` deve retornar JSON simples.
- Validar `GET http://localhost:8000/api/analistas` retorna lista com `{ id, nome }`.
- Rodar `localhost:3000/disponibilidades` e confirmar:
  - Combo de analistas é preenchida.
  - Seleção de analista dispara carregamento de disponibilidades.
- Inspecionar rede no navegador para confirmar respostas `application/json` e ausência de erros CORS.

## Ajustes Futuramente (se necessário)
- Alinhar `api/disponibilidades.php` ao formato esperado pela UI (campos `dia_semana`, `horario_inicio`, `horario_fim`, `data_inicio`, `data_fim`) e implementar endpoints `batch`, `import/simple`, `DELETE /disponibilidades/:id` usados pela página (frontend/src/pages/Disponibilidades.jsx:214–231, 640–651).

Confirme para eu aplicar as mudanças e executar os testes end‑to‑end.