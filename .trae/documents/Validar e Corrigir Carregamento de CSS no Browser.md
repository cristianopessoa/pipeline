## Objetivo

Validar no browser que o padrão CSS (btn, card, input, table, spinner, badge) está aplicado corretamente, independente de build do frontend.

## Passos

* Criar o arquivo `c:\projetos\pipeline\public\test.html` com o conteúdo abaixo.

* Iniciar o servidor local: `php -S localhost:8000 -t c:\projetos\pipeline\public`.

* Abrir `http://localhost:8000/test.html` e verificar o visual dos componentes.

## Conteúdo do arquivo

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Validação CSS</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
      :root { --primary-600:#2563eb; --primary-700:#1d4ed8; }
      body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Arial, Helvetica; background:#f9fafb; color:#111827; }
      .btn { padding:0.5rem 1rem; border-radius:0.5rem; font-weight:500; transition:all .2s; border:1px solid transparent; display:inline-flex; align-items:center; gap:.5rem; }
      .btn-primary { background:var(--primary-600); color:#fff; } .btn-primary:hover { background:var(--primary-700); }
      .btn-secondary { background:#e5e7eb; color:#111827; } .btn-secondary:hover { background:#d1d5db; }
      .btn-danger { background:#dc2626; color:#fff; } .btn-danger:hover { background:#b91c1c; }
      .btn-success { background:#16a34a; color:#fff; } .btn-success:hover { background:#15803d; }
      .input { width:100%; padding:0.5rem 0.75rem; border:1px solid #d1d5db; border-radius:0.5rem; }
      .input:focus { outline:none; box-shadow:0 0 0 3px rgba(37,99,235,0.3); border-color:transparent; }
      .card { background:#fff; border:1px solid #e5e7eb; border-radius:0.75rem; box-shadow:0 1px 2px rgba(0,0,0,0.06); padding:1rem; }
      .table { width:100%; border-collapse:collapse; }
      .table th { background:#f9fafb; padding:0.75rem 1rem; text-transform:uppercase; font-size:.75rem; color:#6b7280; border-bottom:1px solid #e5e7eb; text-align:left; }
      .table td { padding:0.75rem 1rem; font-size:.875rem; color:#111827; border-bottom:1px solid #e5e7eb; }
      .spinner { display:inline-block; width:1.5rem; height:1.5rem; border:4px solid #e5e7eb; border-top-color: var(--primary-600); border-radius:50%; animation: spin 1s linear infinite; }
      @keyframes spin { to { transform: rotate(360deg); } }
      .badge { display:inline-flex; align-items:center; padding:0.125rem 0.625rem; border-radius:9999px; font-size:.75rem; font-weight:500; }
      .badge-success { background:#dcfce7; color:#166534; }
      .badge-warning { background:#fef3c7; color:#92400e; }
      .badge-error { background:#fee2e2; color:#991b1b; }
      .badge-info { background:#dbeafe; color:#1e40af; }
      .badge-primary { background:#dbeafe; color:#1e40af; }
      .badge-gray { background:#f3f4f6; color:#1f2937; }
    </style>
  </head>
  <body class="p-6">
    <div class="max-w-3xl mx-auto space-y-6">
      <div class="card">
        <h1 class="text-2xl font-bold mb-2">Validação de CSS</h1>
        <p class="text-gray-600">Botões, inputs, tabela, badges e spinner.</p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button class="btn btn-primary">Primário</button>
          <button class="btn btn-secondary">Secundário</button>
          <button class="btn btn-success">Sucesso</button>
          <button class="btn btn-danger">Perigo</button>
          <div class="spinner" title="Carregando" aria-label="Carregando"></div>
        </div>
      </div>

      <div class="card">
        <label class="block text-sm font-medium text-gray-700 mb-1">Input</label>
        <input class="input" type="text" placeholder="Digite algo..." />
      </div>

      <div class="card">
        <div class="mb-2 flex gap-2">
          <span class="badge badge-success">Sucesso</span>
          <span class="badge badge-warning">Aviso</span>
          <span class="badge badge-error">Erro</span>
          <span class="badge badge-info">Info</span>
          <span class="badge badge-gray">Neutro</span>
        </div>
        <table class="table">
          <thead>
            <tr><th>Nome</th><th>Status</th><th>Ação</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Exemplo A</td>
              <td><span class="badge badge-success">Ativo</span></td>
              <td><button class="btn btn-secondary">Editar</button></td>
            </tr>
            <tr>
              <td>Exemplo B</td>
              <td><span class="badge badge-error">Inativo</span></td>
              <td><button class="btn btn-danger">Excluir</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </body>
</html>
```

## Alternativas de validação

* Usar as rotas do sistema: `http://localhost:8000/`, `http://localhost:8000/index.php?page=auth/login`, `http://localhost:8000/index.php?page=users/list`.

* Evitar `auth/logout` para validar visual (é script de redirecionamento).

## Resultado esperado

* Botões, cards, inputs, tabela e badges devem estar estilizados. Se o Tailwind CDN falhar, o bloco `<style>` garante o visual mínimo.

## Após validação

* Confirmando a renderização, seguimos para validação nas páginas PHP do sistema e, se necessário, configuramos um CSS estável em `public/assets/app.css` apontado via `<link>` no header.

