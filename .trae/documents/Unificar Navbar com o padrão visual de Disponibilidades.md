## Diagnóstico
- A Navbar global é renderizada em `frontend/src/App.jsx:61` com `bg-white border-b border-gray-200` e links `text-gray-700`.
- A página `/disponibilidades` usa tema dark próprio (`rd-dark-body`, `rd-header`, `rd-card`, `rd-header-link`) definido em `frontend/src/index.css`.
- Resultado: ao acessar `/disponibilidades`, o `<nav>` branco fica fora do padrão visual da página.

## Solução Proposta
- Tornar a Navbar com tema "dark" quando a rota atual for `/disponibilidades` (inclui query strings) e manter o tema claro nas demais rotas.
- Reutilizar as classes globais já existentes do tema (`rd-header`, variáveis `--bg-primary`, `--text`, `--text-light`) para garantir consistência.

## Implementação Técnica
1. Estado de variante
- Em `App.jsx`, adicionar um estado `isDisponibilidadesTheme`.
- Atualizar `LocationWatcher` para setar `isDisponibilidadesTheme` com base em `location.pathname` usando regex `^/disponibilidades(\?.*)?$`.

2. Wrapper da Navbar
- Trocar a classe do `<nav>` (`frontend/src/App.jsx:61`):
  - Claro: `bg-white border-b border-gray-200`.
  - Dark em `/disponibilidades`: `rd-header`.

3. Links e tipografia
- Definir uma base de classes para links conforme a variante:
  - Claro: `block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700`.
  - Dark: `block py-2 px-3 text-[var(--text)] md:hover:text-[var(--text-light)]` (sem `rounded` e sem `hover:bg-gray-100`).
- Ajustar o título `Pipeline` para `text-[var(--text-light)]` quando dark.

4. Dropdowns (Cadastros/Disponibilidades)
- Painéis em dark: `bg-[color:var(--bg-primary)] border-[color:rgba(155,156,167,0.25)]` e itens com `text-[var(--text)] hover:bg-[color:rgba(255,255,255,0.05)]`.
- Manter o comportamento atual de fechamento ao mudar a rota.

5. Escopo da variante
- Aplicar somente em `/disponibilidades` e `/disponibilidades?*`.
- Rotas como `/disponibilidades-equipe`, `/semanal`, `/agenda-semanal` permanecem no tema claro.

## Verificação
- Navegar para `/disponibilidades` e checar:
  - Navbar com fundo `rd-header`, textos legíveis, contraste adequado.
  - Dropdowns com estilo escuro e sem leak para outras páginas.
- Navegar para `/dashboard`, `/sites`, `/disponibilidades-equipe` e confirmar que o tema claro continua igual.

## Referências no Código
- Navbar: `frontend/src/App.jsx:61`.
- Páginas Disponibilidades: `frontend/src/pages/AvailabilityPage.jsx`.
- Tema dark e variáveis: `frontend/src/index.css` (`rd-header`, `rd-dark-body`, `--bg-primary`, `--text`, `--text-light`).

## Impacto e Risco
- Mudança limitada à Navbar, sem alterar rotas nem lógica de navegação.
- Baixo risco: reaproveita CSS existente e condiciona por rota.

## Próximo Passo
- Aplicar as alterações propostas em `App.jsx`, ajustar classes dos dropdowns e testar em desenvolvimento.