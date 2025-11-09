<?php
/**
 * Backend API RedeMan - CRUD Completo
 * Servidor PHP com endpoints para todos os modelos
 */

// Configuração de CORS
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

// Tratamento de preflight OPTIONS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Configuração do banco de dados
$dbConfig = [
    'host' => getenv('DB_HOST') ?: 'localhost',
    'port' => getenv('DB_PORT') ?: '5432',
    'dbname' => getenv('DB_DATABASE') ?: 'redeman',
 'user' => getenv('DB_USERNAME') ?: 'redeman',
    'password' => getenv('DB_PASSWORD') ?: 'redeman123'
];

// Função para conectar ao banco
function getDB() {
    global $dbConfig;
    try {
        $dsn = "pgsql:host={$dbConfig['host']};port={$dbConfig['port']};dbname={$dbConfig['dbname']}";
        $pdo = new PDO($dsn, $dbConfig['user'], $dbConfig['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
        exit();
    }
}

// Função para responder com JSON
function jsonResponse($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    exit();
}

// Função para obter corpo da requisição
function getRequestBody() {
    return json_decode(file_get_contents('php://input'), true) ?? [];
}

// Função para validar campos obrigatórios
function validateRequired($data, $fields) {
    $missing = [];
    foreach ($fields as $field) {
        if (!isset($data[$field]) || trim($data[$field]) === '') {
            $missing[] = $field;
        }
    }
    return $missing;
}

// Função para converter string vazia em NULL
function emptyToNull($value) {
    return (isset($value) && trim($value) !== '') ? $value : null;
}

// Obtém URI e método
$requestUri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$requestMethod = $_SERVER['REQUEST_METHOD'];

// Remove o prefixo /api se existir
$requestUri = preg_replace('#^/api#', '', $requestUri);

// Roteamento
$routes = [
    // Health Check
    'GET /health' => 'healthCheck',
    // Maintenance
    'POST /reset' => 'maintenanceReset',
    'POST /backup' => 'maintenanceBackup',
    'POST /restore' => 'maintenanceRestore',

    // Import/Export Templates (compatível com frontend)
    'GET /agencias/template' => 'downloadAgenciasTemplate',
    'GET /switches/template' => 'downloadSwitchesTemplate',

    // Import/Export - Validate/Execute/Export
    'POST /agencias/import/validate' => 'validateAgenciasImport',
    'POST /agencias/import/execute' => 'executeAgenciasImport',
    'GET /agencias/export' => 'exportAgencias',
    'POST /switches/import/validate' => 'validateSwitchesImport',
    'POST /switches/import/execute' => 'executeSwitchesImport',
    'GET /switches/export' => 'exportSwitches',
    
    // Users
    'GET /users' => 'listUsers',
    'GET /users/(\d+)' => 'getUser',
    'POST /users' => 'createUser',
    'PUT /users/(\d+)' => 'updateUser',
    'DELETE /users/(\d+)' => 'deleteUser',
    'POST /users/(\d+)/foto' => 'uploadUserFoto',
    
    // Sites
    'GET /sites' => 'listSites',
    'GET /sites/(\d+)' => 'getAgencia',
    'POST /sites' => 'createAgencia',
    'PUT /sites/(\d+)' => 'updateAgencia',
    'DELETE /sites/(\d+)' => 'deleteAgencia',
    
    // Switches
    'GET /switches' => 'listSwitches',
    'GET /switches/(\d+)' => 'getSwitch',
    'POST /switches' => 'createSwitch',
    'PUT /switches/(\d+)' => 'updateSwitch',
    'DELETE /switches/(\d+)' => 'deleteSwitch',
    
    // Fluxos
    'GET /fluxos' => 'listFluxos',
    'GET /fluxos/(\d+)' => 'getFluxo',
    'POST /fluxos' => 'createFluxo',
    'PUT /fluxos/(\d+)' => 'updateFluxo',
    'DELETE /fluxos/(\d+)' => 'deleteFluxo',
    
    // Projetos
    'GET /projetos' => 'listProjetos',
    'GET /projetos/(\d+)' => 'getProjeto',
    'POST /projetos' => 'createProjeto',
    'PUT /projetos/(\d+)' => 'updateProjeto',
    'DELETE /projetos/(\d+)' => 'deleteProjeto',
    
    // Planejamentos
    'GET /planejamentos' => 'listPlanejamentos',
    'GET /planejamentos/projeto/(\d+)' => 'getPlanejamentoByProjeto',
    'GET /planejamentos/(\d+)' => 'getPlanejamento',
    'POST /planejamentos' => 'createPlanejamento',
    'PUT /planejamentos/(\d+)' => 'updatePlanejamento',
    'DELETE /planejamentos/(\d+)' => 'deletePlanejamento',
    
    // Preparacoes
    'GET /preparacoes' => 'listPreparacoes',
    'GET /preparacoes/projeto/(\d+)' => 'getPreparacaoByProjeto',
    'GET /preparacoes/(\d+)' => 'getPreparacao',
    'POST /preparacoes' => 'createPreparacao',
    'PUT /preparacoes/(\d+)' => 'updatePreparacao',
    'DELETE /preparacoes/(\d+)' => 'deletePreparacao',
    
    // Checklists
    'GET /checklists' => 'listChecklists',
    'GET /checklists/projeto/(\d+)' => 'getChecklistByProjeto',
    'GET /checklists/(\d+)' => 'getChecklist',
    'POST /checklists' => 'createChecklist',
    'PUT /checklists/(\d+)' => 'updateChecklist',
    'DELETE /checklists/(\d+)' => 'deleteChecklist',
    
    // Implantacoes
    'GET /implantacoes' => 'listImplantacoes',
    'GET /implantacoes/projeto/(\d+)' => 'getImplantacaoByProjeto',
    'GET /implantacoes/(\d+)' => 'getImplantacao',
    'POST /implantacoes' => 'createImplantacao',
    'PUT /implantacoes/(\d+)' => 'updateImplantacao',
    'DELETE /implantacoes/(\d+)' => 'deleteImplantacao',
    
    // Arquivos públicos
    'GET /storage/(.+)' => 'serveStorageFile',
    
    // Disponibilidades
    'GET /disponibilidades' => 'listDisponibilidades',
    'GET /disponibilidades/user/(\d+)' => 'getUserDisponibilidades',
    'POST /disponibilidades' => 'createDisponibilidade',
    'PUT /disponibilidades/(\d+)' => 'updateDisponibilidade',
    'DELETE /disponibilidades/(\d+)' => 'deleteDisponibilidade',
    'POST /disponibilidades/batch' => 'createBatchDisponibilidades',
    
    // Tarefas
    'GET /tarefas' => 'listTarefas',
    'GET /tarefas/(\d+)' => 'getTarefa',
    'POST /tarefas' => 'createTarefa',
    'PUT /tarefas/(\d+)' => 'updateTarefa',
    'DELETE /tarefas/(\d+)' => 'deleteTarefa',
    'GET /tarefas/analista/(\d+)' => 'getTarefasByAnalista',
    'GET /tarefas/ativas' => 'getTarefasAtivas',
    
    // Time Logs
    'GET /tarefas/(\d+)/time-logs' => 'getTimeLogsByTarefa',
    'POST /tarefas/(\d+)/time-logs/start' => 'startTimeLog',
    'POST /tarefas/(\d+)/time-logs/stop' => 'stopTimeLog',
    'POST /tarefas/(\d+)/time-logs/pause' => 'pauseTimeLog',
    
    // Comentários de Tarefas
    'GET /tarefas/(\d+)/comentarios' => 'getComentariosByTarefa',
    'POST /tarefas/(\d+)/comentarios' => 'createComentario',

    // Anexos de Tarefas
    'GET /tarefas/(\\d+)/anexos' => 'getAnexosByTarefa',
    'POST /tarefas/(\\d+)/anexos' => 'createAnexo',
    'POST /tarefas/(\\d+)/anexos/upload' => 'uploadTarefaAnexo',

    // Histórico de Tarefas
    'GET /tarefas/(\\d+)/historico' => 'getHistoricoByTarefa',
];

// Procura rota correspondente
$matched = false;
$params = [];

foreach ($routes as $route => $handler) {
    list($method, $pattern) = explode(' ', $route);
    
    if ($method === $requestMethod && preg_match("#^{$pattern}$#", $requestUri, $matches)) {
        $matched = true;
        array_shift($matches); // Remove o match completo
        $params = $matches;
        call_user_func($handler, ...$params);
        break;
    }
}

if (!$matched) {
    jsonResponse([
        'error' => 'Endpoint not found',
        'path' => $requestUri,
        'method' => $requestMethod
    ], 404);
}

// ===================================
// HEALTH CHECK
// ===================================

function healthCheck() {
    $services = [];
    
    // Backend
    $services['backend'] = [
        'name' => 'Backend API',
        'status' => 'active',
        'version' => '1.0.0',
        'timestamp' => date('c')
    ];
    
    // Database
    try {
        $pdo = getDB();
        $stmt = $pdo->query('SELECT version()');
        $version = $stmt->fetchColumn();
        
        $services['database'] = [
            'name' => 'PostgreSQL',
            'status' => 'active',
            'version' => explode(' ', $version)[1] ?? 'Unknown',
            'connection' => 'pgsql',
            'host' => $GLOBALS['dbConfig']['host'],
            'port' => $GLOBALS['dbConfig']['port'],
            'database' => $GLOBALS['dbConfig']['dbname']
        ];
    } catch (Exception $e) {
        $services['database'] = [
            'name' => 'PostgreSQL',
            'status' => 'error',
            'error' => $e->getMessage()
        ];
    }
    
    // Storage
    $storagePath = __DIR__ . '/storage';
    $services['storage'] = [
        'name' => 'Storage',
        'status' => is_writable($storagePath) ? 'active' : 'error',
        'path' => $storagePath,
        'writable' => is_writable($storagePath)
    ];
    
    $allActive = true;
    foreach ($services as $service) {
        if ($service['status'] !== 'active') {
            $allActive = false;
            break;
        }
    }
    
    jsonResponse([
        'status' => $allActive ? 'healthy' : 'degraded',
        'timestamp' => date('c'),
        'services' => $services
    ]);
}

// ===================================
// MAINTENANCE
// ===================================

function maintenanceReset() {
    // Bloquear em produção por segurança
    $env = getenv('APP_ENV') ?: 'local';
    if ($env === 'production') {
        jsonResponse(['success' => false, 'message' => 'Operação bloqueada em produção.'], 403);
    }

    $tables = [
        'switches',
        'fluxos',
        'projetos',
        'planejamentos',
        'preparacoes',
        'checklists',
        'implantacoes',
        'disponibilidades',
        'tarefas',
        'sites',
    ];

    try {
        $pdo = getDB();
        $pdo->beginTransaction();
        foreach ($tables as $table) {
            // Usar DELETE para evitar problemas de permissão com sequences
            $pdo->exec("DELETE FROM {$table}");
        }
        $pdo->commit();
        jsonResponse(['success' => true, 'message' => 'Base de dados limpa com sucesso (sem reset de identidade).']);
    } catch (Exception $e) {
        if (isset($pdo)) { $pdo->rollBack(); }
        jsonResponse(['success' => false, 'message' => 'Erro ao limpar base: ' . $e->getMessage()], 500);
    }
}

// ===================================
// USERS CRUD
// ===================================

function listUsers() {
    $pdo = getDB();
    $stmt = $pdo->query('SELECT * FROM users ORDER BY created_at DESC');
    $users = $stmt->fetchAll();
    
    // Remove password de cada usuário
    foreach ($users as &$user) {
        unset($user['password']);
        unset($user['remember_token']);
    }
    
    jsonResponse(['data' => $users]);
}

function getUser($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch();
    
    if (!$user) {
        jsonResponse(['error' => 'User not found'], 404);
    }
    
    unset($user['password']);
    unset($user['remember_token']);
    
    jsonResponse(['data' => $user]);
}

function createUser() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['nome', 'email', 'cargo']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    // Verifica se email já existe
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$data['email']]);
    if ($stmt->fetch()) {
        jsonResponse(['error' => 'Email already exists'], 409);
    }
    
    $password = password_hash($data['password'] ?? 'redeman123', PASSWORD_DEFAULT);
    
    $stmt = $pdo->prepare('
        INSERT INTO users (nome, email, password, cargo, nivel, certificacao, disponibilidade, modalidade, foto, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $data['nome'],
        $data['email'],
        $password,
        $data['cargo'],
        emptyToNull($data['nivel'] ?? null),
        emptyToNull($data['certificacao'] ?? null),
        emptyToNull($data['disponibilidade'] ?? null),
        emptyToNull($data['modalidade'] ?? null),
        emptyToNull($data['foto'] ?? null),
        $data['status'] ?? true
    ]);
    
    $user = $stmt->fetch();
    unset($user['password']);
    unset($user['remember_token']);
    
    jsonResponse(['data' => $user, 'message' => 'User created successfully'], 201);
}

function updateUser($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Verifica se usuário existe
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'User not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    foreach (['nome', 'email', 'cargo', 'nivel', 'certificacao', 'disponibilidade', 'modalidade', 'foto', 'status'] as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $value = in_array($field, ['nivel', 'certificacao', 'disponibilidade', 'modalidade', 'foto'])
                ? emptyToNull($data[$field])
                : $data[$field];
            $values[] = $value;
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE users SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $user = $stmt->fetch();
    
    unset($user['password']);
    unset($user['remember_token']);
    
    jsonResponse(['data' => $user, 'message' => 'User updated successfully']);
}

function deleteUser($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM users WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'User not found'], 404);
    }
    
    jsonResponse(['message' => 'User deleted successfully']);
}

// Upload de foto do usuário
function uploadUserFoto($id) {
    $pdo = getDB();

    // Verifica se usuário existe
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    $user = $stmt->fetch();
    if (!$user) {
        jsonResponse(['error' => 'User not found'], 404);
    }

    // Verifica arquivo enviado
    if (!isset($_FILES['file'])) {
        jsonResponse(['error' => 'No file uploaded'], 400);
    }
    $file = $_FILES['file'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        jsonResponse(['error' => 'File upload error', 'code' => $file['error']], 400);
    }

    // Validação simples de tipo
    $allowed = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/gif' => 'gif'];
    $mime = mime_content_type($file['tmp_name']);
    if (!isset($allowed[$mime])) {
        jsonResponse(['error' => 'Unsupported file type'], 400);
    }
    $ext = $allowed[$mime];

    // Diretório de destino
    $dir = __DIR__ . '/storage/uploads/users/' . $id;
    if (!is_dir($dir)) {
        mkdir($dir, 0777, true);
    }

    // Nome do arquivo
    $filename = 'foto_' . time() . '.' . $ext;
    $destPath = $dir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        jsonResponse(['error' => 'Failed to save file'], 500);
    }

    // Atualiza URL da foto do usuário
    $publicPath = '/storage/uploads/users/' . $id . '/' . $filename;
    $stmt = $pdo->prepare('UPDATE users SET foto = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *');
    $stmt->execute([$publicPath, $id]);
    $updated = $stmt->fetch();
    unset($updated['password']);
    unset($updated['remember_token']);

    jsonResponse(['data' => ['url' => $publicPath, 'user' => $updated], 'message' => 'Foto uploaded successfully']);
}

// Servir arquivos da pasta storage
function serveStorageFile($path) {
    // Segurança básica contra path traversal
    if (str_contains($path, '..')) {
        http_response_code(403);
        echo 'Forbidden';
        exit();
    }
    $fullPath = __DIR__ . '/storage/' . $path;
    if (!file_exists($fullPath)) {
        http_response_code(404);
        echo 'Not Found';
        exit();
    }
    $ext = strtolower(pathinfo($fullPath, PATHINFO_EXTENSION));
    $types = [
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg',
        'png' => 'image/png',
        'gif' => 'image/gif',
        'svg' => 'image/svg+xml'
    ];
    $ctype = $types[$ext] ?? 'application/octet-stream';
    header('Content-Type: ' . $ctype);
    header('Access-Control-Allow-Origin: *');
    readfile($fullPath);
    exit();
}

// ===================================
// AGENCIAS CRUD
// ===================================

function listSites() {
    $pdo = getDB();
    $stmt = $pdo->query('SELECT * FROM sites ORDER BY created_at DESC');
    $sites = $stmt->fetchAll();
    
    jsonResponse(['data' => $sites]);
}

function getAgencia($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('SELECT * FROM sites WHERE id = ?');
    $stmt->execute([$id]);
    $agencia = $stmt->fetch();
    
    if (!$agencia) {
        jsonResponse(['error' => 'Agencia not found'], 404);
    }
    
    jsonResponse(['data' => $agencia]);
}

function createAgencia() {
    $data = getRequestBody();
    
    // Campos novos e obrigatórios para 'sites'
    $missing = validateRequired($data, ['codigo', 'nome', 'cidade', 'estado', 'campus', 'sigla', 'tipo_site']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    $pdo->beginTransaction();
    
    try {
        // Verifica se código já existe
        $stmt = $pdo->prepare('SELECT id FROM sites WHERE codigo = ?');
        $stmt->execute([$data['codigo']]);
        if ($stmt->fetch()) {
            jsonResponse(['error' => 'Codigo do site já existe'], 409);
        }
        
        $stmt = $pdo->prepare('
            INSERT INTO sites (codigo, nome, cidade, estado, campus, sigla, tipo_site, qtd_switch_core, qtd_switch_distribuicao, qtd_switch_acesso, observacoes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            RETURNING *
        ');
        
        $stmt->execute([
            $data['codigo'],
            $data['nome'],
            $data['cidade'],
            $data['estado'],
            $data['campus'],
            $data['sigla'],
            $data['tipo_site'],
            emptyToNull($data['qtd_switch_core'] ?? null),
            $data['qtd_switch_distribuicao'] ?? 2,
            $data['qtd_switch_acesso'] ?? 2,
            emptyToNull($data['observacoes'] ?? null)
        ]);
        
        $site = $stmt->fetch();

        // Cria um projeto associado automaticamente
        $projetoStmt = $pdo->prepare('
            INSERT INTO projetos (nome, descricao, status, responsavel_id, prioridade, site_id)
            VALUES (?, ?, ?, ?, ?, ?)
            RETURNING id
        ');
        $projetoStmt->execute([
            "Migração Site: " . $site['nome'],
            "Projeto de migração para o site " . $site['sigla'] . " - " . $site['nome'],
            'planejamento',
            $data['responsavel_id'] ?? null, // Pode vir do frontend
            'media',
            $site['id']
        ]);

        $pdo->commit();
        jsonResponse(['data' => $site, 'message' => 'Site e projeto associado criados com sucesso'], 201);

    } catch (Exception $e) {
        $pdo->rollBack();
        jsonResponse(['error' => 'Falha ao criar site e projeto: ' . $e->getMessage()], 500);
    }
}

function updateAgencia($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Verifica se agência existe
    $stmt = $pdo->prepare('SELECT * FROM sites WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Agencia not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    foreach (['codigo', 'nome', 'cidade', 'estado', 'endereco', 'qtd_switches', 'status', 'data_prevista', 'observacoes'] as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $value = in_array($field, ['endereco', 'data_prevista', 'observacoes'])
                ? emptyToNull($data[$field])
                : $data[$field];
            $values[] = $value;
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE sites SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $agencia = $stmt->fetch();
    
    jsonResponse(['data' => $agencia, 'message' => 'Agencia updated successfully']);
}

function deleteAgencia($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM sites WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Agencia not found'], 404);
    }
    
    jsonResponse(['message' => 'Agencia deleted successfully']);
}

// ===================================
// SWITCHES CRUD
// ===================================

function listSwitches() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT s.*, a.nome as agencia_nome, a.codigo as agencia_codigo
        FROM switches s
        LEFT JOIN sites a ON s.agencia_id = a.id
        ORDER BY s.created_at DESC
    ');
    $switches = $stmt->fetchAll();
    
    jsonResponse(['data' => $switches]);
}

function getSwitch($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT s.*, a.nome as agencia_nome, a.codigo as agencia_codigo
        FROM switches s
        LEFT JOIN sites a ON s.agencia_id = a.id
        WHERE s.id = ?
    ');
    $stmt->execute([$id]);
    $switch = $stmt->fetch();
    
    if (!$switch) {
        jsonResponse(['error' => 'Switch not found'], 404);
    }
    
    jsonResponse(['data' => $switch]);
}

function createSwitch() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['numero_serie', 'modelo']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    // Verifica se número de série já existe
    $stmt = $pdo->prepare('SELECT id FROM switches WHERE numero_serie = ?');
    $stmt->execute([$data['numero_serie']]);
    if ($stmt->fetch()) {
        jsonResponse(['error' => 'Numero de serie already exists'], 409);
    }
    
    $stmt = $pdo->prepare('
        INSERT INTO switches (
            numero_serie, modelo, hostname, agencia_id, role, status,
            vrp_version, pat_version, patrimonio_bb, ip_gerenciamento,
            vlan_gerenciamento, gateway, python_scripts, stack_configurado,
            stack_id, stack_role, stack_priority, foto_url, manual_url,
            datasheet_url, nce_campus_id, observacoes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $pythonScripts = isset($data['python_scripts']) && is_array($data['python_scripts'])
        ? '{' . implode(',', $data['python_scripts']) . '}'
        : null;
    
    $stmt->execute([
        $data['numero_serie'],
        $data['modelo'],
        emptyToNull($data['hostname'] ?? null),
        emptyToNull($data['agencia_id'] ?? null),
        $data['role'] ?? 'access',
        $data['status'] ?? 'estoque',
        emptyToNull($data['vrp_version'] ?? null),
        emptyToNull($data['pat_version'] ?? null),
        emptyToNull($data['patrimonio_bb'] ?? null),
        emptyToNull($data['ip_gerenciamento'] ?? null),
        emptyToNull($data['vlan_gerenciamento'] ?? null),
        emptyToNull($data['gateway'] ?? null),
        $pythonScripts,
        $data['stack_configurado'] ?? false,
        emptyToNull($data['stack_id'] ?? null),
        emptyToNull($data['stack_role'] ?? null),
        $data['stack_priority'] ?? 100,
        emptyToNull($data['foto_url'] ?? null),
        emptyToNull($data['manual_url'] ?? null),
        emptyToNull($data['datasheet_url'] ?? null),
        emptyToNull($data['nce_campus_id'] ?? null),
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $switch = $stmt->fetch();
    
    jsonResponse(['data' => $switch, 'message' => 'Switch created successfully'], 201);
}

function updateSwitch($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Verifica se switch existe
    $stmt = $pdo->prepare('SELECT * FROM switches WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Switch not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    foreach (['numero_serie', 'modelo', 'hostname', 'agencia_id', 'role', 'status', 'vrp_version', 'pat_version', 'patrimonio_bb', 'ip_gerenciamento', 'vlan_gerenciamento', 'gateway', 'stack_configurado', 'stack_id', 'stack_role', 'stack_priority', 'foto_url', 'manual_url', 'datasheet_url', 'nce_campus_id', 'observacoes'] as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $value = in_array($field, ['hostname', 'agencia_id', 'vrp_version', 'pat_version', 'patrimonio_bb', 'ip_gerenciamento', 'vlan_gerenciamento', 'gateway', 'stack_id', 'stack_role', 'foto_url', 'manual_url', 'datasheet_url', 'nce_campus_id', 'observacoes'])
                ? emptyToNull($data[$field])
                : $data[$field];
            $values[] = $value;
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE switches SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $switch = $stmt->fetch();
    
    jsonResponse(['data' => $switch, 'message' => 'Switch updated successfully']);
}

function deleteSwitch($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM switches WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Switch not found'], 404);
    }
    
    jsonResponse(['message' => 'Switch deleted successfully']);
}

// ===================================
// FLUXOS CRUD
// ===================================

function listFluxos() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT f.*, a.nome as agencia_nome, a.codigo as agencia_codigo, u.nome as user_nome
        FROM fluxos f
        LEFT JOIN sites a ON f.agencia_id = a.id
        LEFT JOIN users u ON f.user_id = u.id
        ORDER BY f.created_at DESC
    ');
    $fluxos = $stmt->fetchAll();
    
    jsonResponse(['data' => $fluxos]);
}

function getFluxo($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT f.*, a.nome as agencia_nome, a.codigo as agencia_codigo, u.nome as user_nome
        FROM fluxos f
        LEFT JOIN sites a ON f.agencia_id = a.id
        LEFT JOIN users u ON f.user_id = u.id
        WHERE f.id = ?
    ');
    $stmt->execute([$id]);
    $fluxo = $stmt->fetch();
    
    if (!$fluxo) {
        jsonResponse(['error' => 'Fluxo not found'], 404);
    }
    
    jsonResponse(['data' => $fluxo]);
}

function createFluxo() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['agencia_id', 'fase']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO fluxos (agencia_id, user_id, fase, status, data_inicio, observacoes)
        VALUES (?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $data['agencia_id'],
        emptyToNull($data['user_id'] ?? null),
        $data['fase'],
        $data['status'] ?? 'pendente',
        emptyToNull($data['data_inicio'] ?? null),
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $fluxo = $stmt->fetch();
    
    jsonResponse(['data' => $fluxo, 'message' => 'Fluxo created successfully'], 201);
}

function updateFluxo($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Verifica se fluxo existe
    $stmt = $pdo->prepare('SELECT * FROM fluxos WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Fluxo not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    foreach (['agencia_id', 'user_id', 'fase', 'status', 'data_inicio', 'data_conclusao', 'observacoes'] as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $value = in_array($field, ['user_id', 'data_inicio', 'data_conclusao', 'observacoes'])
                ? emptyToNull($data[$field])
                : $data[$field];
            $values[] = $value;
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE fluxos SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $fluxo = $stmt->fetch();
    
    jsonResponse(['data' => $fluxo, 'message' => 'Fluxo updated successfully']);
}

function deleteFluxo($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM fluxos WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Fluxo not found'], 404);
    }
    
    jsonResponse(['message' => 'Fluxo deleted successfully']);
}

// ===================================
// DISPONIBILIDADES CRUD
// ===================================

function listDisponibilidades() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT d.*, u.nome as user_nome, u.email as user_email, u.nivel
        FROM disponibilidades d
        LEFT JOIN users u ON d.user_id = u.id
        ORDER BY u.nome, d.dia_semana, d.horario_inicio
    ');
    $disponibilidades = $stmt->fetchAll();
    
    jsonResponse(['data' => $disponibilidades]);
}

function getUserDisponibilidades($userId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT d.*, u.nome as user_nome, u.email as user_email, u.nivel
        FROM disponibilidades d
        LEFT JOIN users u ON d.user_id = u.id
        WHERE d.user_id = ?
        ORDER BY d.dia_semana, d.horario_inicio
    ');
    $stmt->execute([$userId]);
    $disponibilidades = $stmt->fetchAll();
    
    jsonResponse(['data' => $disponibilidades]);
}

function createDisponibilidade() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['user_id', 'dia_semana', 'horario_inicio', 'horario_fim', 'data_inicio']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO disponibilidades (user_id, dia_semana, horario_inicio, horario_fim, data_inicio, data_fim, observacoes)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $data['user_id'],
        $data['dia_semana'],
        $data['horario_inicio'],
        $data['horario_fim'],
        $data['data_inicio'],
        emptyToNull($data['data_fim'] ?? null),
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $disponibilidade = $stmt->fetch();
    
    jsonResponse(['data' => $disponibilidade, 'message' => 'Disponibilidade created successfully'], 201);
}

function createBatchDisponibilidades() {
    $data = getRequestBody();
    
    if (!isset($data['user_id']) || !isset($data['slots'])) {
        jsonResponse(['error' => 'Missing required fields: user_id and slots'], 400);
    }
    
    $pdo = getDB();
    $pdo->beginTransaction();
    
    try {
        $inserted = [];
        
        foreach ($data['slots'] as $slot) {
            $stmt = $pdo->prepare('
                INSERT INTO disponibilidades (user_id, dia_semana, horario_inicio, horario_fim, data_inicio, data_fim, observacoes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                RETURNING *
            ');
            
            $stmt->execute([
                $data['user_id'],
                $slot['dia_semana'],
                $slot['horario_inicio'],
                $slot['horario_fim'],
                $data['data_inicio'],
                emptyToNull($data['data_fim'] ?? null),
                emptyToNull($slot['observacoes'] ?? null)
            ]);
            
            $inserted[] = $stmt->fetch();
        }
        
        $pdo->commit();
        jsonResponse(['data' => $inserted, 'message' => count($inserted) . ' disponibilidades created successfully'], 201);
    } catch (Exception $e) {
        $pdo->rollBack();
        jsonResponse(['error' => 'Batch insert failed: ' . $e->getMessage()], 500);
    }
}

function updateDisponibilidade($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Verifica se disponibilidade existe
    $stmt = $pdo->prepare('SELECT * FROM disponibilidades WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Disponibilidade not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    foreach (['user_id', 'dia_semana', 'horario_inicio', 'horario_fim', 'data_inicio', 'data_fim', 'observacoes'] as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $value = in_array($field, ['data_fim', 'observacoes']) 
                ? emptyToNull($data[$field]) 
                : $data[$field];
            $values[] = $value;
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE disponibilidades SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $disponibilidade = $stmt->fetch();
    
    jsonResponse(['data' => $disponibilidade, 'message' => 'Disponibilidade updated successfully']);
}

function deleteDisponibilidade($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM disponibilidades WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Disponibilidade not found'], 404);
    }
    
    jsonResponse(['message' => 'Disponibilidade deleted successfully']);
}

// ===================================
// PROJETOS CRUD
// ===================================

function listProjetos() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT p.*, u.nome as responsavel_nome
        FROM projetos p
        LEFT JOIN users u ON p.responsavel_id = u.id
        ORDER BY p.created_at DESC
    ');
    $projetos = $stmt->fetchAll();
    
    jsonResponse(['data' => $projetos]);
}

function getProjeto($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT p.*, u.nome as responsavel_nome
        FROM projetos p
        LEFT JOIN users u ON p.responsavel_id = u.id
        WHERE p.id = ?
    ');
    $stmt->execute([$id]);
    $projeto = $stmt->fetch();
    
    if (!$projeto) {
        jsonResponse(['error' => 'Projeto not found'], 404);
    }
    
    jsonResponse(['data' => $projeto]);
}

function createProjeto() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['nome']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO projetos (nome, descricao, status, data_inicio, data_fim_prevista, data_fim_real, 
                              responsavel_id, prioridade, observacoes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $data['nome'],
        emptyToNull($data['descricao'] ?? null),
        $data['status'] ?? 'planejamento',
        emptyToNull($data['data_inicio'] ?? null),
        emptyToNull($data['data_fim_prevista'] ?? null),
        emptyToNull($data['data_fim_real'] ?? null),
        emptyToNull($data['responsavel_id'] ?? null),
        $data['prioridade'] ?? 'media',
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $projeto = $stmt->fetch();
    
    jsonResponse(['data' => $projeto, 'message' => 'Projeto created successfully'], 201);
}

function updateProjeto($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $stmt = $pdo->prepare('SELECT * FROM projetos WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Projeto not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    foreach (['nome', 'descricao', 'status', 'data_inicio', 'data_fim_prevista', 'data_fim_real', 
              'responsavel_id', 'prioridade', 'observacoes'] as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $value = in_array($field, ['descricao', 'data_inicio', 'data_fim_prevista', 'data_fim_real', 
                                       'responsavel_id', 'observacoes'])
                ? emptyToNull($data[$field])
                : $data[$field];
            $values[] = $value;
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE projetos SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $projeto = $stmt->fetch();
    
    jsonResponse(['data' => $projeto, 'message' => 'Projeto updated successfully']);
}

function deleteProjeto($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM projetos WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Projeto not found'], 404);
    }
    
    jsonResponse(['message' => 'Projeto deleted successfully']);
}

// ===================================
// PLANEJAMENTOS CRUD
// ===================================

function listPlanejamentos() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT pl.*, p.nome as projeto_nome, u.nome as aprovado_por_nome
        FROM planejamentos pl
        LEFT JOIN projetos p ON pl.projeto_id = p.id
        LEFT JOIN users u ON pl.aprovado_por_id = u.id
        ORDER BY pl.created_at DESC
    ');
    $planejamentos = $stmt->fetchAll();
    
    jsonResponse(['data' => $planejamentos]);
}

function getPlanejamentoByProjeto($projetoId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT pl.*, p.nome as projeto_nome, u.nome as aprovado_por_nome
        FROM planejamentos pl
        LEFT JOIN projetos p ON pl.projeto_id = p.id
        LEFT JOIN users u ON pl.aprovado_por_id = u.id
        WHERE pl.projeto_id = ?
    ');
    $stmt->execute([$projetoId]);
    $planejamento = $stmt->fetch();
    
    if (!$planejamento) {
        jsonResponse(['error' => 'Planejamento not found for this projeto'], 404);
    }
    
    jsonResponse(['data' => $planejamento]);
}

function getPlanejamento($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT pl.*, p.nome as projeto_nome, u.nome as aprovado_por_nome
        FROM planejamentos pl
        LEFT JOIN projetos p ON pl.projeto_id = p.id
        LEFT JOIN users u ON pl.aprovado_por_id = u.id
        WHERE pl.id = ?
    ');
    $stmt->execute([$id]);
    $planejamento = $stmt->fetch();
    
    if (!$planejamento) {
        jsonResponse(['error' => 'Planejamento not found'], 404);
    }
    
    jsonResponse(['data' => $planejamento]);
}

function createPlanejamento() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['projeto_id']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO planejamentos (projeto_id, objetivo, escopo, recursos_necessarios, 
                                   cronograma_planejado, riscos_identificados, plano_mitigacao, 
                                   aprovado, aprovado_por_id, aprovado_em)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $cronograma = isset($data['cronograma_planejado']) ? json_encode($data['cronograma_planejado']) : null;
    
    $stmt->execute([
        $data['projeto_id'],
        emptyToNull($data['objetivo'] ?? null),
        emptyToNull($data['escopo'] ?? null),
        emptyToNull($data['recursos_necessarios'] ?? null),
        $cronograma,
        emptyToNull($data['riscos_identificados'] ?? null),
        emptyToNull($data['plano_mitigacao'] ?? null),
        $data['aprovado'] ?? false,
        emptyToNull($data['aprovado_por_id'] ?? null),
        emptyToNull($data['aprovado_em'] ?? null)
    ]);
    
    $planejamento = $stmt->fetch();
    
    jsonResponse(['data' => $planejamento, 'message' => 'Planejamento created successfully'], 201);
}

function updatePlanejamento($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $stmt = $pdo->prepare('SELECT * FROM planejamentos WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Planejamento not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    if (isset($data['objetivo'])) {
        $fields[] = "objetivo = ?";
        $values[] = emptyToNull($data['objetivo']);
    }
    if (isset($data['escopo'])) {
        $fields[] = "escopo = ?";
        $values[] = emptyToNull($data['escopo']);
    }
    if (isset($data['recursos_necessarios'])) {
        $fields[] = "recursos_necessarios = ?";
        $values[] = emptyToNull($data['recursos_necessarios']);
    }
    if (isset($data['cronograma_planejado'])) {
        $fields[] = "cronograma_planejado = ?";
        $values[] = json_encode($data['cronograma_planejado']);
    }
    if (isset($data['riscos_identificados'])) {
        $fields[] = "riscos_identificados = ?";
        $values[] = emptyToNull($data['riscos_identificados']);
    }
    if (isset($data['plano_mitigacao'])) {
        $fields[] = "plano_mitigacao = ?";
        $values[] = emptyToNull($data['plano_mitigacao']);
    }
    if (isset($data['aprovado'])) {
        $fields[] = "aprovado = ?";
        $values[] = $data['aprovado'];
    }
    if (isset($data['aprovado_por_id'])) {
        $fields[] = "aprovado_por_id = ?";
        $values[] = emptyToNull($data['aprovado_por_id']);
    }
    if (isset($data['aprovado_em'])) {
        $fields[] = "aprovado_em = ?";
        $values[] = emptyToNull($data['aprovado_em']);
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE planejamentos SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $planejamento = $stmt->fetch();
    
    jsonResponse(['data' => $planejamento, 'message' => 'Planejamento updated successfully']);
}

function deletePlanejamento($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM planejamentos WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Planejamento not found'], 404);
    }
    
    jsonResponse(['message' => 'Planejamento deleted successfully']);
}

// ===================================
// PREPARACOES CRUD
// ===================================

function listPreparacoes() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT pr.*, p.nome as projeto_nome
        FROM preparacoes pr
        LEFT JOIN projetos p ON pr.projeto_id = p.id
        ORDER BY pr.created_at DESC
    ');
    $preparacoes = $stmt->fetchAll();
    
    jsonResponse(['data' => $preparacoes]);
}

function getPreparacaoByProjeto($projetoId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT pr.*, p.nome as projeto_nome
        FROM preparacoes pr
        LEFT JOIN projetos p ON pr.projeto_id = p.id
        WHERE pr.projeto_id = ?
    ');
    $stmt->execute([$projetoId]);
    $preparacao = $stmt->fetch();
    
    if (!$preparacao) {
        jsonResponse(['error' => 'Preparacao not found for this projeto'], 404);
    }
    
    jsonResponse(['data' => $preparacao]);
}

function getPreparacao($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT pr.*, p.nome as projeto_nome
        FROM preparacoes pr
        LEFT JOIN projetos p ON pr.projeto_id = p.id
        WHERE pr.id = ?
    ');
    $stmt->execute([$id]);
    $preparacao = $stmt->fetch();
    
    if (!$preparacao) {
        jsonResponse(['error' => 'Preparacao not found'], 404);
    }
    
    jsonResponse(['data' => $preparacao]);
}

function createPreparacao() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['projeto_id']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO preparacoes (projeto_id, materiais_ferramentas, equipe_designada, 
                                 treinamentos_realizados, documentacao_tecnica, acesso_sistemas, 
                                 infraestrutura_validada, status_preparacao, observacoes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $materiais = isset($data['materiais_ferramentas']) ? json_encode($data['materiais_ferramentas']) : null;
    $equipe = isset($data['equipe_designada']) ? json_encode($data['equipe_designada']) : null;
    $treinamentos = isset($data['treinamentos_realizados']) ? json_encode($data['treinamentos_realizados']) : null;
    $documentacao = isset($data['documentacao_tecnica']) ? json_encode($data['documentacao_tecnica']) : null;
    $acessos = isset($data['acesso_sistemas']) ? json_encode($data['acesso_sistemas']) : null;
    
    $stmt->execute([
        $data['projeto_id'],
        $materiais,
        $equipe,
        $treinamentos,
        $documentacao,
        $acessos,
        $data['infraestrutura_validada'] ?? false,
        $data['status_preparacao'] ?? 'iniciando',
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $preparacao = $stmt->fetch();
    
    jsonResponse(['data' => $preparacao, 'message' => 'Preparacao created successfully'], 201);
}

function updatePreparacao($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $stmt = $pdo->prepare('SELECT * FROM preparacoes WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Preparacao not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    if (isset($data['materiais_ferramentas'])) {
        $fields[] = "materiais_ferramentas = ?";
        $values[] = json_encode($data['materiais_ferramentas']);
    }
    if (isset($data['equipe_designada'])) {
        $fields[] = "equipe_designada = ?";
        $values[] = json_encode($data['equipe_designada']);
    }
    if (isset($data['treinamentos_realizados'])) {
        $fields[] = "treinamentos_realizados = ?";
        $values[] = json_encode($data['treinamentos_realizados']);
    }
    if (isset($data['documentacao_tecnica'])) {
        $fields[] = "documentacao_tecnica = ?";
        $values[] = json_encode($data['documentacao_tecnica']);
    }
    if (isset($data['acesso_sistemas'])) {
        $fields[] = "acesso_sistemas = ?";
        $values[] = json_encode($data['acesso_sistemas']);
    }
    if (isset($data['infraestrutura_validada'])) {
        $fields[] = "infraestrutura_validada = ?";
        $values[] = $data['infraestrutura_validada'];
    }
    if (isset($data['status_preparacao'])) {
        $fields[] = "status_preparacao = ?";
        $values[] = $data['status_preparacao'];
    }
    if (isset($data['observacoes'])) {
        $fields[] = "observacoes = ?";
        $values[] = emptyToNull($data['observacoes']);
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE preparacoes SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $preparacao = $stmt->fetch();
    
    jsonResponse(['data' => $preparacao, 'message' => 'Preparacao updated successfully']);
}

function deletePreparacao($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM preparacoes WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Preparacao not found'], 404);
    }
    
    jsonResponse(['message' => 'Preparacao deleted successfully']);
}

// ===================================
// CHECKLISTS CRUD
// ===================================

function listChecklists() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT c.*, p.nome as projeto_nome, u.nome as aprovado_por_nome
        FROM checklists c
        LEFT JOIN projetos p ON c.projeto_id = p.id
        LEFT JOIN users u ON c.aprovado_por_id = u.id
        ORDER BY c.created_at DESC
    ');
    $checklists = $stmt->fetchAll();
    
    jsonResponse(['data' => $checklists]);
}

function getChecklistByProjeto($projetoId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT c.*, p.nome as projeto_nome, u.nome as aprovado_por_nome
        FROM checklists c
        LEFT JOIN projetos p ON c.projeto_id = p.id
        LEFT JOIN users u ON c.aprovado_por_id = u.id
        WHERE c.projeto_id = ?
    ');
    $stmt->execute([$projetoId]);
    $checklist = $stmt->fetch();
    
    if (!$checklist) {
        jsonResponse(['error' => 'Checklist not found for this projeto'], 404);
    }
    
    jsonResponse(['data' => $checklist]);
}

function getChecklist($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT c.*, p.nome as projeto_nome, u.nome as aprovado_por_nome
        FROM checklists c
        LEFT JOIN projetos p ON c.projeto_id = p.id
        LEFT JOIN users u ON c.aprovado_por_id = u.id
        WHERE c.id = ?
    ');
    $stmt->execute([$id]);
    $checklist = $stmt->fetch();
    
    if (!$checklist) {
        jsonResponse(['error' => 'Checklist not found'], 404);
    }
    
    jsonResponse(['data' => $checklist]);
}

function createChecklist() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['projeto_id', 'nome_tecnico_bbts', 'data_checklist']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO checklists (
            projeto_id, nome_tecnico_bbts, data_checklist, data_agendamento_migracao,
            qtd_equipamentos, tipo_equipamentos, equipamentos,
            secao1_equipamentos_comunicacao, secao1_ferramentas_manuais, secao1_cabos_acessorios,
            secao2_energia_rack, secao2_condicoes_sala,
            secao3_equipamentos_antigos, secao3_fibras_uplink, secao3_cabos_cpe, secao3_portas_switches,
            secao4_tomadas, secao4_espaco_fisico, secao4_profundidade, secao4_parafusos,
            secao5_fotos_antes, secao5_fotos_problemas,
            secao6_antes_vistoria, secao6_checklist_ambiente, secao6_durante_vistoria,
            secao7_impedimentos_criticos, secao7_impedimentos_moderados, status_go_nogo,
            secao8_checklist_final, aprovado, aprovado_por_id, aprovado_em, observacoes_finais
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    // Converte arrays para JSON
    $equipamentos = isset($data['equipamentos']) ? json_encode($data['equipamentos']) : null;
    $secao1_eq_com = isset($data['secao1_equipamentos_comunicacao']) ? json_encode($data['secao1_equipamentos_comunicacao']) : null;
    $secao1_ferr = isset($data['secao1_ferramentas_manuais']) ? json_encode($data['secao1_ferramentas_manuais']) : null;
    $secao1_cabos = isset($data['secao1_cabos_acessorios']) ? json_encode($data['secao1_cabos_acessorios']) : null;
    $secao2_energia = isset($data['secao2_energia_rack']) ? json_encode($data['secao2_energia_rack']) : null;
    $secao2_sala = isset($data['secao2_condicoes_sala']) ? json_encode($data['secao2_condicoes_sala']) : null;
    $secao3_antigos = isset($data['secao3_equipamentos_antigos']) ? json_encode($data['secao3_equipamentos_antigos']) : null;
    $secao3_fibras = isset($data['secao3_fibras_uplink']) ? json_encode($data['secao3_fibras_uplink']) : null;
    $secao3_cpe = isset($data['secao3_cabos_cpe']) ? json_encode($data['secao3_cabos_cpe']) : null;
    $secao3_portas = isset($data['secao3_portas_switches']) ? json_encode($data['secao3_portas_switches']) : null;
    $secao4_tomadas = isset($data['secao4_tomadas']) ? json_encode($data['secao4_tomadas']) : null;
    $secao4_espaco = isset($data['secao4_espaco_fisico']) ? json_encode($data['secao4_espaco_fisico']) : null;
    $secao4_prof = isset($data['secao4_profundidade']) ? json_encode($data['secao4_profundidade']) : null;
    $secao4_paraf = isset($data['secao4_parafusos']) ? json_encode($data['secao4_parafusos']) : null;
    $secao5_antes = isset($data['secao5_fotos_antes']) ? json_encode($data['secao5_fotos_antes']) : null;
    $secao5_prob = isset($data['secao5_fotos_problemas']) ? json_encode($data['secao5_fotos_problemas']) : null;
    $secao6_antes = isset($data['secao6_antes_vistoria']) ? json_encode($data['secao6_antes_vistoria']) : null;
    $secao6_check = isset($data['secao6_checklist_ambiente']) ? json_encode($data['secao6_checklist_ambiente']) : null;
    $secao6_durante = isset($data['secao6_durante_vistoria']) ? json_encode($data['secao6_durante_vistoria']) : null;
    $secao7_criticos = isset($data['secao7_impedimentos_criticos']) ? json_encode($data['secao7_impedimentos_criticos']) : null;
    $secao7_moderados = isset($data['secao7_impedimentos_moderados']) ? json_encode($data['secao7_impedimentos_moderados']) : null;
    $secao8_final = isset($data['secao8_checklist_final']) ? json_encode($data['secao8_checklist_final']) : null;
    
    $stmt->execute([
        $data['projeto_id'],
        $data['nome_tecnico_bbts'],
        $data['data_checklist'],
        emptyToNull($data['data_agendamento_migracao'] ?? null),
        $data['qtd_equipamentos'] ?? null,
        emptyToNull($data['tipo_equipamentos'] ?? null),
        $equipamentos,
        $secao1_eq_com, $secao1_ferr, $secao1_cabos,
        $secao2_energia, $secao2_sala,
        $secao3_antigos, $secao3_fibras, $secao3_cpe, $secao3_portas,
        $secao4_tomadas, $secao4_espaco, $secao4_prof, $secao4_paraf,
        $secao5_antes, $secao5_prob,
        $secao6_antes, $secao6_check, $secao6_durante,
        $secao7_criticos, $secao7_moderados, emptyToNull($data['status_go_nogo'] ?? null),
        $secao8_final,
        $data['aprovado'] ?? false,
        emptyToNull($data['aprovado_por_id'] ?? null),
        emptyToNull($data['aprovado_em'] ?? null),
        emptyToNull($data['observacoes_finais'] ?? null)
    ]);
    
    $checklist = $stmt->fetch();
    
    jsonResponse(['data' => $checklist, 'message' => 'Checklist created successfully'], 201);
}

function updateChecklist($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $stmt = $pdo->prepare('SELECT * FROM checklists WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Checklist not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    // Campos simples
    $simpleFields = ['nome_tecnico_bbts', 'data_checklist', 'data_agendamento_migracao', 
                     'qtd_equipamentos', 'tipo_equipamentos', 'status_go_nogo', 'aprovado', 
                     'aprovado_por_id', 'aprovado_em', 'observacoes_finais'];
    
    foreach ($simpleFields as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $values[] = in_array($field, ['data_agendamento_migracao', 'tipo_equipamentos', 'status_go_nogo', 
                                          'aprovado_por_id', 'aprovado_em', 'observacoes_finais'])
                ? emptyToNull($data[$field])
                : $data[$field];
        }
    }
    
    // Campos JSONB
    $jsonFields = ['equipamentos', 'secao1_equipamentos_comunicacao', 'secao1_ferramentas_manuais', 
                   'secao1_cabos_acessorios', 'secao2_energia_rack', 'secao2_condicoes_sala',
                   'secao3_equipamentos_antigos', 'secao3_fibras_uplink', 'secao3_cabos_cpe', 
                   'secao3_portas_switches', 'secao4_tomadas', 'secao4_espaco_fisico', 
                   'secao4_profundidade', 'secao4_parafusos', 'secao5_fotos_antes', 
                   'secao5_fotos_problemas', 'secao6_antes_vistoria', 'secao6_checklist_ambiente', 
                   'secao6_durante_vistoria', 'secao7_impedimentos_criticos', 
                   'secao7_impedimentos_moderados', 'secao8_checklist_final'];
    
    foreach ($jsonFields as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $values[] = json_encode($data[$field]);
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE checklists SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $checklist = $stmt->fetch();
    
    jsonResponse(['data' => $checklist, 'message' => 'Checklist updated successfully']);
}

function deleteChecklist($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM checklists WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Checklist not found'], 404);
    }
    
    jsonResponse(['message' => 'Checklist deleted successfully']);
}

// ===================================
// IMPLANTACOES CRUD
// ===================================

function listImplantacoes() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT i.*, p.nome as projeto_nome, c.nome_tecnico_bbts
        FROM implantacoes i
        LEFT JOIN projetos p ON i.projeto_id = p.id
        LEFT JOIN checklists c ON i.checklist_id = c.id
        ORDER BY i.created_at DESC
    ');
    $implantacoes = $stmt->fetchAll();
    
    jsonResponse(['data' => $implantacoes]);
}

function getImplantacaoByProjeto($projetoId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT i.*, p.nome as projeto_nome, c.nome_tecnico_bbts
        FROM implantacoes i
        LEFT JOIN projetos p ON i.projeto_id = p.id
        LEFT JOIN checklists c ON i.checklist_id = c.id
        WHERE i.projeto_id = ?
    ');
    $stmt->execute([$projetoId]);
    $implantacao = $stmt->fetch();
    
    if (!$implantacao) {
        jsonResponse(['error' => 'Implantacao not found for this projeto'], 404);
    }
    
    jsonResponse(['data' => $implantacao]);
}

function getImplantacao($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT i.*, p.nome as projeto_nome, c.nome_tecnico_bbts
        FROM implantacoes i
        LEFT JOIN projetos p ON i.projeto_id = p.id
        LEFT JOIN checklists c ON i.checklist_id = c.id
        WHERE i.id = ?
    ');
    $stmt->execute([$id]);
    $implantacao = $stmt->fetch();
    
    if (!$implantacao) {
        jsonResponse(['error' => 'Implantacao not found'], 404);
    }
    
    jsonResponse(['data' => $implantacao]);
}

function createImplantacao() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['projeto_id']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO implantacoes (
            projeto_id, checklist_id, data_implantacao, duracao_minutos,
            equipe_execucao, etapas_executadas, switches_instalados, testes_realizados,
            incidentes, status_implantacao, sucesso, rollback_necessario, rollback_executado,
            relatorio_final, fotos_pos_implantacao, assinaturas, observacoes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $equipe = isset($data['equipe_execucao']) ? json_encode($data['equipe_execucao']) : null;
    $etapas = isset($data['etapas_executadas']) ? json_encode($data['etapas_executadas']) : null;
    $switches = isset($data['switches_instalados']) ? json_encode($data['switches_instalados']) : null;
    $testes = isset($data['testes_realizados']) ? json_encode($data['testes_realizados']) : null;
    $incidentes = isset($data['incidentes']) ? json_encode($data['incidentes']) : null;
    $fotos = isset($data['fotos_pos_implantacao']) ? json_encode($data['fotos_pos_implantacao']) : null;
    $assinaturas = isset($data['assinaturas']) ? json_encode($data['assinaturas']) : null;
    
    $stmt->execute([
        $data['projeto_id'],
        emptyToNull($data['checklist_id'] ?? null),
        emptyToNull($data['data_implantacao'] ?? null),
        $data['duracao_minutos'] ?? null,
        $equipe,
        $etapas,
        $switches,
        $testes,
        $incidentes,
        $data['status_implantacao'] ?? 'agendada',
        $data['sucesso'] ?? null,
        $data['rollback_necessario'] ?? false,
        $data['rollback_executado'] ?? false,
        emptyToNull($data['relatorio_final'] ?? null),
        $fotos,
        $assinaturas,
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $implantacao = $stmt->fetch();
    
    jsonResponse(['data' => $implantacao, 'message' => 'Implantacao created successfully'], 201);
}

function updateImplantacao($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $stmt = $pdo->prepare('SELECT * FROM implantacoes WHERE id = ?');
    $stmt->execute([$id]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Implantacao not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    // Campos simples
    $simpleFields = ['checklist_id', 'data_implantacao', 'duracao_minutos', 'status_implantacao',
                     'sucesso', 'rollback_necessario', 'rollback_executado', 'relatorio_final', 'observacoes'];
    
    foreach ($simpleFields as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $values[] = in_array($field, ['checklist_id', 'data_implantacao', 'relatorio_final', 'observacoes'])
                ? emptyToNull($data[$field])
                : $data[$field];
        }
    }
    
    // Campos JSONB
    $jsonFields = ['equipe_execucao', 'etapas_executadas', 'switches_instalados', 
                   'testes_realizados', 'incidentes', 'fotos_pos_implantacao', 'assinaturas'];
    
    foreach ($jsonFields as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $values[] = json_encode($data[$field]);
        }
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE implantacoes SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $implantacao = $stmt->fetch();
    
    jsonResponse(['data' => $implantacao, 'message' => 'Implantacao updated successfully']);
}

function deleteImplantacao($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM implantacoes WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Implantacao not found'], 404);
    }
    
    jsonResponse(['message' => 'Implantacao deleted successfully']);
}

// ===================================
// TAREFAS CRUD
// ===================================

function listTarefas() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT t.*, u.nome as analista_nome
        FROM tarefas t
        LEFT JOIN users u ON t.analista_id = u.id
        ORDER BY t.created_at DESC
    ');
    $tarefas = $stmt->fetchAll();
    
    jsonResponse(['data' => $tarefas]);
}

function getTarefa($id) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT t.*, u.nome as analista_nome
        FROM tarefas t
        LEFT JOIN users u ON t.analista_id = u.id
        WHERE t.id = ?
    ');
    $stmt->execute([$id]);
    $tarefa = $stmt->fetch();
    
    if (!$tarefa) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }
    
    jsonResponse(['data' => $tarefa]);
}

function getTarefasByAnalista($analistaId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT t.*, u.nome as analista_nome
        FROM tarefas t
        LEFT JOIN users u ON t.analista_id = u.id
        WHERE t.analista_id = ?
        ORDER BY t.created_at DESC
    ');
    $stmt->execute([$analistaId]);
    $tarefas = $stmt->fetchAll();
    
    jsonResponse(['data' => $tarefas]);
}

function getTarefasAtivas() {
    $pdo = getDB();
    $stmt = $pdo->query('
        SELECT t.*, u.nome as analista_nome
        FROM tarefas t
        LEFT JOIN users u ON t.analista_id = u.id
        WHERE t.status IN (\'em_andamento\', \'pausada\')
        ORDER BY t.updated_at DESC
    ');
    $tarefas = $stmt->fetchAll();
    
    jsonResponse(['data' => $tarefas]);
}

function createTarefa() {
    $data = getRequestBody();
    
    $missing = validateRequired($data, ['nome', 'tipo']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    $pdo = getDB();
    
    $stmt = $pdo->prepare('
        INSERT INTO tarefas (
            nome, descricao, tipo, fase, subtarefa_de, analista_id, analista_nome,
            status, prioridade, tempo_estimado_minutos, tempo_total_minutos,
            data_inicio, data_conclusao, dados_tarefa, checklist_items,
            site_id, site_nome, equipamentos, ordem, observacoes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $dadosTarefa = isset($data['dados_tarefa']) ? json_encode($data['dados_tarefa']) : null;
    $checklistItems = isset($data['checklist_items']) ? json_encode($data['checklist_items']) : null;
    $equipamentos = isset($data['equipamentos']) ? json_encode($data['equipamentos']) : null;
    
    $stmt->execute([
        $data['nome'],
        emptyToNull($data['descricao'] ?? null),
        $data['tipo'],
        emptyToNull($data['fase'] ?? null),
        emptyToNull($data['subtarefa_de'] ?? null),
        emptyToNull($data['analista_id'] ?? null),
        emptyToNull($data['analista_nome'] ?? null),
        $data['status'] ?? 'pendente',
        $data['prioridade'] ?? 'media',
        $data['tempo_estimado_minutos'] ?? 0,
        $data['tempo_total_minutos'] ?? 0,
        emptyToNull($data['data_inicio'] ?? null),
        emptyToNull($data['data_conclusao'] ?? null),
        $dadosTarefa,
        $checklistItems,
        emptyToNull($data['site_id'] ?? null),
        emptyToNull($data['site_nome'] ?? null),
        $equipamentos,
        $data['ordem'] ?? 0,
        emptyToNull($data['observacoes'] ?? null)
    ]);
    
    $tarefa = $stmt->fetch();
    
    // Registra no histórico
    $pdo->prepare('
        INSERT INTO tarefa_historico (tarefa_id, acao, campo_alterado, valor_novo, user_id, user_nome)
        VALUES (?, ?, ?, ?, ?, ?)
    ')->execute([
        $tarefa['id'],
        'criada',
        'status',
        'pendente',
        $data['analista_id'] ?? null,
        $data['analista_nome'] ?? null
    ]);
    
    jsonResponse(['data' => $tarefa, 'message' => 'Tarefa created successfully'], 201);
}

function updateTarefa($id) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $stmt = $pdo->prepare('SELECT * FROM tarefas WHERE id = ?');
    $stmt->execute([$id]);
    $tarefaAntiga = $stmt->fetch();
    
    if (!$tarefaAntiga) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }
    
    $fields = [];
    $values = [];
    
    $simpleFields = ['nome', 'descricao', 'tipo', 'fase', 'subtarefa_de', 'analista_id', 
                     'analista_nome', 'status', 'prioridade', 'tempo_estimado_minutos',
                     'tempo_total_minutos', 'data_inicio', 'data_conclusao', 'site_id',
                     'site_nome', 'ordem', 'observacoes'];
    
    foreach ($simpleFields as $field) {
        if (isset($data[$field])) {
            $fields[] = "$field = ?";
            $values[] = in_array($field, ['descricao', 'fase', 'subtarefa_de', 'analista_id', 
                                          'analista_nome', 'data_inicio', 'data_conclusao', 
                                          'site_id', 'site_nome', 'observacoes'])
                ? emptyToNull($data[$field])
                : $data[$field];
        }
    }
    
    // Campos JSONB
    if (isset($data['dados_tarefa'])) {
        $fields[] = "dados_tarefa = ?";
        $values[] = json_encode($data['dados_tarefa']);
    }
    if (isset($data['checklist_items'])) {
        $fields[] = "checklist_items = ?";
        $values[] = json_encode($data['checklist_items']);
    }
    if (isset($data['equipamentos'])) {
        $fields[] = "equipamentos = ?";
        $values[] = json_encode($data['equipamentos']);
    }
    
    if (empty($fields)) {
        jsonResponse(['error' => 'No fields to update'], 400);
    }
    
    $values[] = $id;
    $sql = 'UPDATE tarefas SET ' . implode(', ', $fields) . ', updated_at = CURRENT_TIMESTAMP WHERE id = ? RETURNING *';
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($values);
    $tarefa = $stmt->fetch();
    
    // Registra mudanças no histórico
    if (isset($data['status']) && $data['status'] !== $tarefaAntiga['status']) {
        $pdo->prepare('
            INSERT INTO tarefa_historico (tarefa_id, acao, campo_alterado, valor_anterior, valor_novo, user_id, user_nome)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ')->execute([
            $id,
            'atualizada',
            'status',
            $tarefaAntiga['status'],
            $data['status'],
            $data['analista_id'] ?? null,
            $data['analista_nome'] ?? null
        ]);
    }
    
    jsonResponse(['data' => $tarefa, 'message' => 'Tarefa updated successfully']);
}

function deleteTarefa($id) {
    $pdo = getDB();
    
    $stmt = $pdo->prepare('DELETE FROM tarefas WHERE id = ?');
    $stmt->execute([$id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }
    
    jsonResponse(['message' => 'Tarefa deleted successfully']);
}

// ===================================
// TIME LOGS
// ===================================

function getTimeLogsByTarefa($tarefaId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT tl.*, u.nome as analista_nome
        FROM tarefa_time_logs tl
        LEFT JOIN users u ON tl.analista_id = u.id
        WHERE tl.tarefa_id = ?
        ORDER BY tl.inicio DESC
    ');
    $stmt->execute([$tarefaId]);
    $logs = $stmt->fetchAll();
    
    jsonResponse(['data' => $logs]);
}

function startTimeLog($tarefaId) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Verifica se tarefa existe
    $stmt = $pdo->prepare('SELECT * FROM tarefas WHERE id = ?');
    $stmt->execute([$tarefaId]);
    $tarefa = $stmt->fetch();
    
    if (!$tarefa) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }
    
    // Verifica se já existe um time log ativo
    $stmt = $pdo->prepare('
        SELECT * FROM tarefa_time_logs 
        WHERE tarefa_id = ? AND fim IS NULL
        ORDER BY inicio DESC
        LIMIT 1
    ');
    $stmt->execute([$tarefaId]);
    $logAtivo = $stmt->fetch();
    
    if ($logAtivo) {
        jsonResponse(['error' => 'There is already an active time log for this task'], 400);
    }
    
    // Cria novo time log
    $stmt = $pdo->prepare('
        INSERT INTO tarefa_time_logs (tarefa_id, analista_id, analista_nome, inicio, tipo)
        VALUES (?, ?, ?, CURRENT_TIMESTAMP, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $tarefaId,
        $data['analista_id'] ?? null,
        $data['analista_nome'] ?? null,
        'trabalho'
    ]);
    
    $log = $stmt->fetch();
    
    // Atualiza status da tarefa para "em_andamento"
    $pdo->prepare('
        UPDATE tarefas 
        SET status = ?, data_inicio = COALESCE(data_inicio, CURRENT_TIMESTAMP), updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ')->execute(['em_andamento', $tarefaId]);
    
    // Registra no histórico
    $pdo->prepare('
        INSERT INTO tarefa_historico (tarefa_id, acao, user_id, user_nome)
        VALUES (?, ?, ?, ?)
    ')->execute([
        $tarefaId,
        'iniciada',
        $data['analista_id'] ?? null,
        $data['analista_nome'] ?? null
    ]);
    
    jsonResponse(['data' => $log, 'message' => 'Time log started successfully'], 201);
}

function stopTimeLog($tarefaId) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Busca time log ativo
    $stmt = $pdo->prepare('
        SELECT * FROM tarefa_time_logs 
        WHERE tarefa_id = ? AND fim IS NULL
        ORDER BY inicio DESC
        LIMIT 1
    ');
    $stmt->execute([$tarefaId]);
    $log = $stmt->fetch();
    
    if (!$log) {
        jsonResponse(['error' => 'No active time log found'], 404);
    }
    
    // Calcula duração em minutos
    $inicio = new DateTime($log['inicio']);
    $fim = new DateTime();
    $duracao = $fim->getTimestamp() - $inicio->getTimestamp();
    $duracaoMinutos = ceil($duracao / 60);
    
    // Atualiza time log
    $stmt = $pdo->prepare('
        UPDATE tarefa_time_logs 
        SET fim = CURRENT_TIMESTAMP, duracao_minutos = ?
        WHERE id = ?
        RETURNING *
    ');
    $stmt->execute([$duracaoMinutos, $log['id']]);
    $logAtualizado = $stmt->fetch();
    
    // Atualiza tempo total da tarefa
    $pdo->prepare('
        UPDATE tarefas 
        SET tempo_total_minutos = tempo_total_minutos + ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ')->execute([$duracaoMinutos, $tarefaId]);
    
    // Atualiza status se solicitado
    if (isset($data['concluir']) && $data['concluir']) {
        $pdo->prepare('
            UPDATE tarefas 
            SET status = ?, data_conclusao = CURRENT_TIMESTAMP
            WHERE id = ?
        ')->execute(['concluida', $tarefaId]);
        
        $pdo->prepare('
            INSERT INTO tarefa_historico (tarefa_id, acao, user_id, user_nome)
            VALUES (?, ?, ?, ?)
        ')->execute([
            $tarefaId,
            'concluida',
            $data['analista_id'] ?? null,
            $data['analista_nome'] ?? null
        ]);
    } else {
        $pdo->prepare('
            UPDATE tarefas SET status = ? WHERE id = ?
        ')->execute(['pendente', $tarefaId]);
    }
    
    jsonResponse(['data' => $logAtualizado, 'message' => 'Time log stopped successfully']);
}

function pauseTimeLog($tarefaId) {
    $data = getRequestBody();
    $pdo = getDB();
    
    // Busca time log ativo
    $stmt = $pdo->prepare('
        SELECT * FROM tarefa_time_logs 
        WHERE tarefa_id = ? AND fim IS NULL
        ORDER BY inicio DESC
        LIMIT 1
    ');
    $stmt->execute([$tarefaId]);
    $log = $stmt->fetch();
    
    if (!$log) {
        jsonResponse(['error' => 'No active time log found'], 404);
    }
    
    // Calcula duração em minutos
    $inicio = new DateTime($log['inicio']);
    $fim = new DateTime();
    $duracao = $fim->getTimestamp() - $inicio->getTimestamp();
    $duracaoMinutos = ceil($duracao / 60);
    
    // Atualiza time log atual
    $stmt = $pdo->prepare('
        UPDATE tarefa_time_logs 
        SET fim = CURRENT_TIMESTAMP, duracao_minutos = ?, tipo = ?, motivo_pausa = ?
        WHERE id = ?
        RETURNING *
    ');
    $stmt->execute([
        $duracaoMinutos, 
        'pausa',
        $data['motivo'] ?? 'Pausado pelo analista',
        $log['id']
    ]);
    $logAtualizado = $stmt->fetch();
    
    // Atualiza tempo total da tarefa
    $pdo->prepare('
        UPDATE tarefas 
        SET tempo_total_minutos = tempo_total_minutos + ?, status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ')->execute([$duracaoMinutos, 'pausada', $tarefaId]);
    
    // Registra no histórico
    $pdo->prepare('
        INSERT INTO tarefa_historico (tarefa_id, acao, campo_alterado, valor_novo, user_id, user_nome)
        VALUES (?, ?, ?, ?, ?, ?)
    ')->execute([
        $tarefaId,
        'pausada',
        'motivo',
        $data['motivo'] ?? 'Pausado pelo analista',
        $data['analista_id'] ?? null,
        $data['analista_nome'] ?? null
    ]);
    
    jsonResponse(['data' => $logAtualizado, 'message' => 'Time log paused successfully']);
}

// ===================================
// COMENTÁRIOS
// ===================================

function getComentariosByTarefa($tarefaId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT tc.*, u.nome as user_nome
        FROM tarefa_comentarios tc
        LEFT JOIN users u ON tc.user_id = u.id
        WHERE tc.tarefa_id = ?
        ORDER BY tc.created_at DESC
    ');
    $stmt->execute([$tarefaId]);
    $comentarios = $stmt->fetchAll();
    
    jsonResponse(['data' => $comentarios]);
}

function createComentario($tarefaId) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $missing = validateRequired($data, ['comentario']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    // Verifica se tarefa existe
    $stmt = $pdo->prepare('SELECT * FROM tarefas WHERE id = ?');
    $stmt->execute([$tarefaId]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }
    
    $stmt = $pdo->prepare('
        INSERT INTO tarefa_comentarios (tarefa_id, user_id, user_nome, comentario, tipo)
        VALUES (?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $tarefaId,
        $data['user_id'] ?? null,
        $data['user_nome'] ?? null,
        $data['comentario'],
        $data['tipo'] ?? 'geral'
    ]);
    
    $comentario = $stmt->fetch();
    
    jsonResponse(['data' => $comentario, 'message' => 'Comentario created successfully'], 201);
}

// ===================================
// ANEXOS
// ===================================

function getAnexosByTarefa($tarefaId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT ta.*, u.nome as user_nome
        FROM tarefa_anexos ta
        LEFT JOIN users u ON ta.user_id = u.id
        WHERE ta.tarefa_id = ?
        ORDER BY ta.created_at DESC
    ');
    $stmt->execute([$tarefaId]);
    $anexos = $stmt->fetchAll();
    
    jsonResponse(['data' => $anexos]);
}

function createAnexo($tarefaId) {
    $data = getRequestBody();
    $pdo = getDB();
    
    $missing = validateRequired($data, ['arquivo_url', 'nome']);
    if (!empty($missing)) {
        jsonResponse(['error' => 'Missing required fields', 'fields' => $missing], 400);
    }
    
    // Verifica se tarefa existe
    $stmt = $pdo->prepare('SELECT * FROM tarefas WHERE id = ?');
    $stmt->execute([$tarefaId]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }
    
    $stmt = $pdo->prepare('
        INSERT INTO tarefa_anexos (tarefa_id, user_id, user_nome, nome, tipo, arquivo_url)
        VALUES (?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    
    $stmt->execute([
        $tarefaId,
        $data['user_id'] ?? null,
        $data['user_nome'] ?? null,
        $data['nome'],
        $data['tipo'] ?? 'outro',
        $data['arquivo_url']
    ]);
    
    $anexo = $stmt->fetch();
    
    jsonResponse(['data' => $anexo, 'message' => 'Anexo created successfully'], 201);
}

// Upload de arquivo de anexo da tarefa (multipart/form-data)
function uploadTarefaAnexo($tarefaId) {
    $pdo = getDB();

    // Verifica se tarefa existe
    $stmt = $pdo->prepare('SELECT * FROM tarefas WHERE id = ?');
    $stmt->execute([$tarefaId]);
    if (!$stmt->fetch()) {
        jsonResponse(['error' => 'Tarefa not found'], 404);
    }

    // Verifica arquivo enviado
    if (!isset($_FILES['file'])) {
        jsonResponse(['error' => 'No file uploaded'], 400);
    }
    $file = $_FILES['file'];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        jsonResponse(['error' => 'File upload error', 'code' => $file['error']], 400);
    }

    // Validação de tipo (imagens e PDF)
    $allowed = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'application/pdf' => 'pdf'
    ];
    $mime = mime_content_type($file['tmp_name']);
    if (!isset($allowed[$mime])) {
        jsonResponse(['error' => 'Unsupported file type'], 400);
    }
    $ext = $allowed[$mime];

    // Diretório de destino por tarefa
    $dir = __DIR__ . '/storage/uploads/tarefas/' . $tarefaId;
    if (!is_dir($dir)) {
        mkdir($dir, 0777, true);
    }

    // Nome de arquivo único preservando nome base
    $originalName = isset($_POST['nome']) ? trim($_POST['nome']) : $file['name'];
    $baseName = pathinfo($originalName, PATHINFO_FILENAME);
    $safeBase = preg_replace('/[^a-zA-Z0-9_\-]/', '_', $baseName);
    $filename = $safeBase . '_' . time() . '.' . $ext;
    $destPath = $dir . '/' . $filename;

    if (!move_uploaded_file($file['tmp_name'], $destPath)) {
        jsonResponse(['error' => 'Failed to save file'], 500);
    }

    // Caminho público
    $publicPath = '/storage/uploads/tarefas/' . $tarefaId . '/' . $filename;

    // Tipo lógico
    $tipo = ($ext === 'pdf') ? 'documento' : 'foto';

    // Usuário (opcional)
    $userId = isset($_POST['user_id']) ? emptyToNull($_POST['user_id']) : null;
    $userNome = isset($_POST['user_nome']) ? emptyToNull($_POST['user_nome']) : null;

    // Insert no banco
    $stmt = $pdo->prepare('
        INSERT INTO tarefa_anexos (tarefa_id, user_id, user_nome, nome, tipo, arquivo_url)
        VALUES (?, ?, ?, ?, ?, ?)
        RETURNING *
    ');
    $stmt->execute([
        $tarefaId,
        $userId,
        $userNome,
        $originalName,
        $tipo,
        $publicPath
    ]);
    $anexo = $stmt->fetch();

    jsonResponse(['data' => $anexo, 'message' => 'Anexo uploaded successfully'], 201);
}

// ===================================
// HISTÓRICO
// ===================================

function getHistoricoByTarefa($tarefaId) {
    $pdo = getDB();
    $stmt = $pdo->prepare('
        SELECT th.*
        FROM tarefa_historico th
        WHERE th.tarefa_id = ?
        ORDER BY th.created_at DESC
    ');
    $stmt->execute([$tarefaId]);
    $historico = $stmt->fetchAll();
    
    jsonResponse(['data' => $historico]);
}

// ===================================
// IMPORT/EXPORT - Templates
// ===================================

function sendFileResponse($content, $filename, $mimetype) {
    // Sobrepõe o cabeçalho JSON para enviar arquivo
    header('Content-Type: ' . $mimetype);
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    // Evita cache
    header('Pragma: public');
    header('Cache-Control: must-revalidate, post-check=0, pre-check=0');
    echo $content;
    exit();
}

function downloadAgenciasTemplate() {
    $format = isset($_GET['format']) ? strtolower($_GET['format']) : 'csv';
    $date = date('Y-m-d');
    $filename = "template_agencias_{$date}.{$format}";

    // Estrutura dos Sites (model 'agencias')
    $headers = [
        'codigo',
        'nome',
        'sigla',
        'tipo_site',
        'qtd_switch_core',
        'qtd_switch_distribuicao',
        'qtd_switch_acesso',
        'status',
        'observacoes'
    ];

    if ($format === 'json') {
        $example = [
            'codigo' => '1227-0',
            'nome' => 'Campus Brasília',
            'sigla' => 'BSB',
            'tipo_site' => 'normal',
            'qtd_switch_core' => 0,
            'qtd_switch_distribuicao' => 2,
            'qtd_switch_acesso' => 2,
            'status' => 'aguardando',
            'observacoes' => ''
        ];
        $content = json_encode([$example], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        sendFileResponse($content, $filename, 'application/json');
    } else {
        $content = implode(',', $headers) . "\n";
        sendFileResponse($content, $filename, 'text/csv');
    }
}

function downloadSwitchesTemplate() {
    $format = isset($_GET['format']) ? strtolower($_GET['format']) : 'csv';
    $date = date('Y-m-d');
    $filename = "template_switches_{$date}.{$format}";

    // Estrutura dos Switches (alinhado ao menu, usando site_codigo)
    $headers = [
        'numero_serie',
        'modelo',
        'hostname',
        'site_codigo',
        'role',
        'status',
        'vrp_version',
        'pat_version',
        'observacoes'
    ];

    if ($format === 'json') {
        $example = [
            'numero_serie' => '210231A0XYZ',
            'modelo' => 'S5720-28X-SI-AC',
            'hostname' => 'BB-1227-0-SW01',
            'site_codigo' => '1227-0',
            'role' => 'acesso',
            'status' => 'estoque',
            'vrp_version' => 'V200R013C00',
            'pat_version' => 'SPH013',
            'observacoes' => ''
        ];
        $content = json_encode([$example], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        sendFileResponse($content, $filename, 'application/json');
    } else {
        $content = implode(',', $headers) . "\n";
        sendFileResponse($content, $filename, 'text/csv');
    }
}

// ===================================
// IMPORT/EXPORT - Validate & Execute & Export
// ===================================

function parseUploadedFile($inputName = 'file') {
    if (!isset($_FILES[$inputName])) {
        jsonResponse(['error' => 'No file uploaded'], 400);
    }
    $file = $_FILES[$inputName];
    if ($file['error'] !== UPLOAD_ERR_OK) {
        jsonResponse(['error' => 'File upload error', 'code' => $file['error']], 400);
    }
    $tmp = $file['tmp_name'];
    $mime = mime_content_type($tmp);
    $name = $file['name'];
    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));

    if ($ext === 'json' || $mime === 'application/json') {
        $content = file_get_contents($tmp);
        $data = json_decode($content, true);
        if (!is_array($data)) {
            jsonResponse(['error' => 'Invalid JSON format'], 400);
        }
        return $data;
    }

    // Assume CSV
    $rows = [];
    if (($handle = fopen($tmp, 'r')) !== false) {
        $headers = null;
        while (($data = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
            if ($headers === null) {
                $headers = array_map(fn($h) => strtolower(trim($h)), $data);
                continue;
            }
            if (count($data) === 1 && $data[0] === null) { continue; }
            $row = [];
            foreach ($headers as $i => $h) {
                $row[$h] = isset($data[$i]) ? $data[$i] : null;
            }
            $rows[] = $row;
        }
        fclose($handle);
    }
    return $rows;
}

function getTableColumns(PDO $pdo, string $table): array {
    try {
        $stmt = $pdo->prepare("SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = :t");
        $stmt->execute([':t' => $table]);
        return array_map(fn($r) => $r['column_name'], $stmt->fetchAll());
    } catch (Exception $e) {
        return [];
    }
}

function validateAgenciasImport() {
    $replace = filter_var($_POST['replace_duplicates'] ?? 'false', FILTER_VALIDATE_BOOLEAN);
    $ignore = filter_var($_POST['ignore_errors'] ?? 'false', FILTER_VALIDATE_BOOLEAN);
    $rows = parseUploadedFile('file');
    $pdo = getDB();

    $required = ['codigo','nome','sigla','tipo_site'];
    $summary = ['total' => 0, 'valid' => 0, 'warnings' => 0, 'errors' => 0];
    $preview = [];

    // Precarregar códigos existentes
    $existing = [];
    $stmt = $pdo->query('SELECT codigo FROM sites');
    foreach ($stmt->fetchAll() as $row) { $existing[$row['codigo']] = true; }

    $seen = [];
    $line = 1; // header line accounted separately
    foreach ($rows as $r) {
        $line++;
        $summary['total']++;
        $messages = [];
        $status = 'valid';

        // Normalizar campos ausentes
        $r['qtd_switch_core'] = $r['qtd_switch_core'] ?? null;
        $r['qtd_switch_distribuicao'] = $r['qtd_switch_distribuicao'] ?? 2;
        $r['qtd_switch_acesso'] = $r['qtd_switch_acesso'] ?? 2;
        $r['observacoes'] = $r['observacoes'] ?? null;

        foreach ($required as $f) {
            if (!isset($r[$f]) || trim((string)$r[$f]) === '') {
                $messages[] = "Campo obrigatório ausente: {$f}";
            }
        }

        $codigo = $r['codigo'] ?? '';
        if ($codigo !== '') {
            if (isset($seen[$codigo])) {
                $messages[] = 'Código duplicado no arquivo';
            } else {
                $seen[$codigo] = true;
            }
            if (!$replace && isset($existing[$codigo])) {
                $messages[] = 'Código já existe no banco (use substituir duplicatas)';
            }
        }

        if (!empty($messages)) {
            $status = 'error';
            $summary['errors']++;
        } else {
            $summary['valid']++;
        }

        $preview[] = [
            'line' => $line,
            'data' => $r,
            'status' => $status,
            'messages' => $messages
        ];
    }

    $canImport = $ignore ? ($summary['valid'] + $summary['warnings'] > 0) : ($summary['errors'] === 0);
    jsonResponse(['data' => [
        'summary' => $summary,
        'preview' => $preview,
        'can_import' => $canImport
    ]]);
}

function executeAgenciasImport() {
    $body = getRequestBody();
    $records = $body['records'] ?? [];
    $replace = (bool)($body['replace_duplicates'] ?? false);
    $pdo = getDB();
    $imported = 0; $updated = 0; $failed = 0; $errors = [];
    $cols = getTableColumns($pdo, 'sites');
    $schema = getTableSchema($pdo, 'sites');
    $hasUpdatedAt = in_array('updated_at', $cols, true);

    foreach ($records as $r) {
        try {
            // Verifica existência por codigo
            $stmt = $pdo->prepare('SELECT id FROM sites WHERE codigo = ?');
            $stmt->execute([$r['codigo'] ?? null]);
            $existing = $stmt->fetchColumn();

            if ($existing) {
                if ($replace) {
                    $wanted = ['nome','cidade','estado','campus','sigla','tipo_site','qtd_switch_core','qtd_switch_distribuicao','qtd_switch_acesso','observacoes'];
                    $fields = array_values(array_intersect($wanted, $cols));
                    $set = []; $vals = [];
                    foreach ($fields as $f) {
                        if (isset($r[$f])) { $set[] = "$f = ?"; $vals[] = emptyToNull($r[$f]); }
                    }
                    if (!empty($set)) {
                        $vals[] = $existing;
                        $sql = 'UPDATE sites SET ' . implode(', ', $set);
                        if ($hasUpdatedAt) { $sql .= ', updated_at = CURRENT_TIMESTAMP'; }
                        $sql .= ' WHERE id = ?';
                        $pdo->prepare($sql)->execute($vals);
                    }
                    $updated++;
                } else {
                    // Ignora duplicata
                }
            } else {
                // Insert dinâmico
                $wantedInsert = ['codigo','nome','cidade','estado','campus','sigla','tipo_site','qtd_switch_core','qtd_switch_distribuicao','qtd_switch_acesso','observacoes'];
                $insertCols = array_values(array_intersect($wantedInsert, $cols));
                if (!in_array('codigo', $insertCols, true) && in_array('codigo', $cols, true)) { array_unshift($insertCols, 'codigo'); }
                if (!in_array('nome', $insertCols, true) && in_array('nome', $cols, true)) { $insertCols[] = 'nome'; }
                if (empty($insertCols)) { throw new Exception('Nenhuma coluna válida para inserção'); }
                // Omitir colunas que possuem default para que o banco as preencha
                $colsWithDefault = array_filter($insertCols, fn($c) => isset($schema[$c]) && !empty($schema[$c]['column_default']));
                $finalCols = array_values(array_diff($insertCols, $colsWithDefault));
                $placeholders = array_fill(0, count($finalCols), '?');
                $sql = 'INSERT INTO sites (' . implode(',', $finalCols) . ') VALUES (' . implode(',', $placeholders) . ')';
                $stmt = $pdo->prepare($sql);
                $vals = [];
                foreach ($finalCols as $c) {
                    if (isset($r[$c])) {
                        $vals[] = emptyToNull($r[$c]);
                    } else {
                        $isNullable = $schema[$c]['is_nullable'] ?? true;
                        $dataType = $schema[$c]['data_type'] ?? 'text';
                        if (!$isNullable) {
                            if (stripos($dataType, 'int') !== false) {
                                $vals[] = 0;
                            } elseif (stripos($dataType, 'boolean') !== false) {
                                $vals[] = false;
                            } else {
                                $vals[] = '';
                            }
                        } else {
                            $vals[] = null;
                        }
                    }
                }
                $stmt->execute($vals);
                $imported++;
            }
        } catch (Exception $e) {
            $failed++;
            $errors[] = $e->getMessage();
        }
    }

    jsonResponse(['data' => ['imported' => $imported, 'updated' => $updated, 'failed' => $failed, 'errors' => $errors]]);
}

function validateSwitchesImport() {
    $replace = filter_var($_POST['replace_duplicates'] ?? 'false', FILTER_VALIDATE_BOOLEAN);
    $ignore = filter_var($_POST['ignore_errors'] ?? 'false', FILTER_VALIDATE_BOOLEAN);
    $rows = parseUploadedFile('file');
    $pdo = getDB();

    $required = ['numero_serie','modelo'];
    $summary = ['total' => 0, 'valid' => 0, 'warnings' => 0, 'errors' => 0];
    $preview = [];

    // Helper para normalizar papel/role
    $normalizeRole = function($role) {
        $r = strtolower(trim((string)$role));
        if (in_array($r, ['core'])) return 'core';
        if (in_array($r, ['distribution','distribuicao','distribuição'])) return 'distribuicao';
        if (in_array($r, ['access','acesso'])) return 'acesso';
        return $r;
    };

    // Precarregar números de série, alocação e contagens por site/role
    $fkCol = getSwitchFkColumn();
    $existingBySN = [];
    $stmt = $pdo->query("SELECT numero_serie, role, $fkCol as site_id FROM switches");
    foreach ($stmt->fetchAll() as $row) {
        $existingBySN[$row['numero_serie']] = [
            'site_id' => $row['site_id'],
            'role' => $normalizeRole($row['role'] ?? null)
        ];
    }

    $siteIdsByCodigo = [];
    $siteCodigoById = [];
    $capacitiesBySite = [];
    $stmt = $pdo->query('SELECT id, codigo, qtd_switch_core, qtd_switch_distribuicao, qtd_switch_acesso FROM sites');
    foreach ($stmt->fetchAll() as $row) {
        $siteIdsByCodigo[$row['codigo']] = $row['id'];
        $siteCodigoById[$row['id']] = $row['codigo'];
        $capacitiesBySite[$row['id']] = [
            'core' => isset($row['qtd_switch_core']) ? (int)$row['qtd_switch_core'] : null,
            'distribuicao' => isset($row['qtd_switch_distribuicao']) ? (int)$row['qtd_switch_distribuicao'] : null,
            'acesso' => isset($row['qtd_switch_acesso']) ? (int)$row['qtd_switch_acesso'] : null,
        ];
    }

    // Contagens atuais por site/role
    $currentCounts = [];
    $stmt = $pdo->query("SELECT $fkCol as site_id, role, COUNT(*) AS cnt FROM switches WHERE $fkCol IS NOT NULL GROUP BY $fkCol, role");
    foreach ($stmt->fetchAll() as $row) {
        $sid = $row['site_id'];
        $role = $normalizeRole($row['role'] ?? null);
        if (!isset($currentCounts[$sid])) { $currentCounts[$sid] = ['core'=>0,'distribuicao'=>0,'acesso'=>0]; }
        if (isset($currentCounts[$sid][$role])) {
            $currentCounts[$sid][$role] = (int)$row['cnt'];
        }
    }

    // Planejamentos de adição a partir do arquivo (para checar excedentes)
    $plannedAdds = [];

    $seenSN = [];
    $line = 1;
    foreach ($rows as $r) {
        $line++;
        $summary['total']++;
        $messages = [];
        $status = 'valid';

        foreach ($required as $f) {
            if (!isset($r[$f]) || trim((string)$r[$f]) === '') {
                $messages[] = "Campo obrigatório ausente: {$f}";
            }
        }

        $sn = $r['numero_serie'] ?? '';
        if ($sn !== '') {
            if (isset($seenSN[$sn])) {
                $messages[] = 'Número de série duplicado no arquivo';
            } else { $seenSN[$sn] = true; }
            if (!$replace && isset($existingBySN[$sn])) {
                $messages[] = 'Número de série já existe (use substituir duplicatas)';
            }
            // Conflito: switch já alocado em um site
            if (isset($existingBySN[$sn]) && !empty($existingBySN[$sn]['site_id'])) {
                $alocadoSiteId = $existingBySN[$sn]['site_id'];
                $alocadoSiteCodigo = $siteCodigoById[$alocadoSiteId] ?? ('ID ' . $alocadoSiteId);
                $messages[] = "Conflito: switch '{$sn}' já alocado no site '{$alocadoSiteCodigo}'. Oriente: edite manualmente no CRUD de Switches.";
            }
        }

        // Verificar site_codigo
        if (isset($r['site_codigo']) && trim((string)$r['site_codigo']) !== '') {
            if (!isset($siteIdsByCodigo[$r['site_codigo']])) {
                $messages[] = 'site_codigo não encontrado';
            }
        } else {
            $messages[] = 'site_codigo ausente';
        }

        // Verificar capacidade por papel/role
        $roleNorm = $normalizeRole($r['role'] ?? '');
        if ($roleNorm === '' || !in_array($roleNorm, ['core','distribuicao','acesso'])) {
            $messages[] = "Role invalido ou ausente (use: core, distribuicao, acesso)";
        } else {
            $siteCodigo = $r['site_codigo'] ?? null;
            $siteId = $siteCodigo ? ($siteIdsByCodigo[$siteCodigo] ?? null) : null;
            if ($siteId) {
                $capacity = $capacitiesBySite[$siteId][$roleNorm] ?? null;
                if ($capacity === null) {
                    // Sem capacidade definida: aviso
                    $summary['warnings']++;
                    $messages[] = "Aviso: capacidade nao definida para site '{$siteCodigo}' no papel '{$roleNorm}'.";
                } else {
                    $curr = $currentCounts[$siteId][$roleNorm] ?? 0;
                    $planned = $plannedAdds[$siteId][$roleNorm] ?? 0;
                    $effective = $curr + $planned;
                    if ($effective >= $capacity) {
                        $messages[] = "Capacidade atingida: site '{$siteCodigo}' papel '{$roleNorm}' (capacidade={$capacity}, atual={$effective}). Oriente: cadastre manualmente ou ajuste a capacidade em Sites.";
                    }
                }

                // Se passar, marca planejamento de adição apenas se o SN ainda nao existe
                if ($sn && !isset($existingBySN[$sn])) {
                    if (!isset($plannedAdds[$siteId])) { $plannedAdds[$siteId] = ['core'=>0,'distribuicao'=>0,'acesso'=>0]; }
                    $plannedAdds[$siteId][$roleNorm] = ($plannedAdds[$siteId][$roleNorm] ?? 0) + 1;
                }
            }
        }

        if (!empty($messages)) {
            $status = 'error';
            $summary['errors']++;
        } else {
            $summary['valid']++;
        }

        $preview[] = [
            'line' => $line,
            'data' => $r,
            'status' => $status,
            'messages' => $messages
        ];
    }

    $canImport = $ignore ? ($summary['valid'] + $summary['warnings'] > 0) : ($summary['errors'] === 0);
    jsonResponse(['data' => [
        'summary' => $summary,
        'preview' => $preview,
        'can_import' => $canImport
    ]]);
}

function executeSwitchesImport() {
    $body = getRequestBody();
    $records = $body['records'] ?? [];
    $replace = (bool)($body['replace_duplicates'] ?? false);
    $pdo = getDB();
    $imported = 0; $updated = 0; $failed = 0; $errors = [];
    $cols = getTableColumns($pdo, 'switches');
    $schema = getTableSchema($pdo, 'switches');
    $hasUpdatedAt = in_array('updated_at', $cols, true);

    // Mapear codigo->id para sites
    $siteIdsByCodigo = [];
    $stmt = $pdo->query('SELECT id, codigo FROM sites');
    foreach ($stmt->fetchAll() as $row) { $siteIdsByCodigo[$row['codigo']] = $row['id']; }

    $fkCol = getSwitchFkColumn();
    foreach ($records as $r) {
        try {
            $agenciaId = $siteIdsByCodigo[$r['site_codigo']] ?? null;
            if (!$agenciaId) { $failed++; continue; }

            // Verifica existência por número de série
            $stmt = $pdo->prepare('SELECT id FROM switches WHERE numero_serie = ?');
            $stmt->execute([$r['numero_serie'] ?? null]);
            $existing = $stmt->fetchColumn();

            if ($existing) {
                if ($replace) {
                    // Construir campos dinamicamente considerando FK
                    $wanted = ['modelo','hostname', $fkCol,'role','status','vrp_version','pat_version','observacoes'];
                    $fields = array_values(array_intersect($wanted, $cols));
                    $set = []; $vals = [];
                    $r[$fkCol] = $agenciaId;
                    foreach ($fields as $f) {
                        if (isset($r[$f])) { $set[] = "$f = ?"; $vals[] = emptyToNull($r[$f]); }
                    }
                    if (!empty($set)) {
                        $vals[] = $existing;
                        $sql = 'UPDATE switches SET ' . implode(', ', $set);
                        if ($hasUpdatedAt) { $sql .= ', updated_at = CURRENT_TIMESTAMP'; }
                        $sql .= ' WHERE id = ?';
                        $pdo->prepare($sql)->execute($vals);
                    }
                    $updated++;
                } else {
                    // Ignora duplicata
                }
            } else {
                // Insert dinâmico
                $wantedInsert = ['numero_serie','modelo','hostname',$fkCol,'role','status','vrp_version','pat_version','observacoes'];
                $insertCols = array_values(array_intersect($wantedInsert, $cols));
                if (empty($insertCols)) { throw new Exception('Nenhuma coluna válida para inserção'); }
                // Omitir colunas com default
                $colsWithDefault = array_filter($insertCols, fn($c) => isset($schema[$c]) && !empty($schema[$c]['column_default']));
                $finalCols = array_values(array_diff($insertCols, $colsWithDefault));
                $placeholders = array_fill(0, count($finalCols), '?');
                $sql = 'INSERT INTO switches (' . implode(',', $finalCols) . ') VALUES (' . implode(',', $placeholders) . ')';
                $stmt = $pdo->prepare($sql);
                $vals = [];
                foreach ($finalCols as $c) {
                    if ($c === $fkCol) { $vals[] = $agenciaId; continue; }
                    if (isset($r[$c])) {
                        $vals[] = emptyToNull($r[$c]);
                    } else {
                        $isNullable = $schema[$c]['is_nullable'] ?? true;
                        $dataType = $schema[$c]['data_type'] ?? 'text';
                        if (!$isNullable) {
                            if (stripos($dataType, 'int') !== false) {
                                $vals[] = 0;
                            } elseif (stripos($dataType, 'boolean') !== false) {
                                $vals[] = false;
                            } else {
                                $vals[] = '';
                            }
                        } else {
                            $vals[] = null;
                        }
                    }
                }
                $stmt->execute($vals);
                $imported++;
            }
        } catch (Exception $e) {
            $failed++;
            $errors[] = $e->getMessage();
        }
    }

    jsonResponse(['data' => ['imported' => $imported, 'updated' => $updated, 'failed' => $failed, 'errors' => $errors]]);
}

function exportAgencias() {
    $format = isset($_GET['format']) ? strtolower($_GET['format']) : 'csv';
    $pdo = getDB();
    $stmt = $pdo->query('SELECT * FROM sites ORDER BY codigo');
    $rows = $stmt->fetchAll();
    $headers = ['codigo','nome','sigla','tipo_site','qtd_switch_core','qtd_switch_distribuicao','qtd_switch_acesso','observacoes'];
    $date = date('Y-m-d');
    $filename = "export_agencias_{$date}.{$format}";
    if ($format === 'json') {
        sendFileResponse(json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), $filename, 'application/json');
    } else {
        $out = implode(',', $headers) . "\n";
        foreach ($rows as $r) {
            $vals = [];
            foreach ($headers as $h) { $vals[] = isset($r[$h]) ? $r[$h] : ''; }
            $out .= implode(',', $vals) . "\n";
        }
        sendFileResponse($out, $filename, 'text/csv');
    }
}

function exportSwitches() {
    $format = isset($_GET['format']) ? strtolower($_GET['format']) : 'csv';
    $pdo = getDB();
    // Detecta coluna de FK para sites em switches
    $fkCol = getSwitchFkColumn();
    try {
        $stmt = $pdo->query("SELECT s.*, a.codigo as site_codigo FROM switches s LEFT JOIN sites a ON s.$fkCol = a.id ORDER BY s.numero_serie");
        $rows = $stmt->fetchAll();
    } catch (Exception $e) {
        jsonResponse(['error' => 'Falha ao exportar switches: ' . $e->getMessage()], 500);
    }
    $headers = ['numero_serie','modelo','hostname','site_codigo','role','status','vrp_version','pat_version','observacoes'];
    $date = date('Y-m-d');
    $filename = "export_switches_{$date}.{$format}";
    if ($format === 'json') {
        sendFileResponse(json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), $filename, 'application/json');
    } else {
        $out = implode(',', $headers) . "\n";
        foreach ($rows as $r) {
            $vals = [];
            foreach ($headers as $h) { $vals[] = isset($r[$h]) ? $r[$h] : ''; }
            $out .= implode(',', $vals) . "\n";
        }
        sendFileResponse($out, $filename, 'text/csv');
    }
}

function getSwitchFkColumn() {
    $pdo = getDB();
    $stmt = $pdo->prepare("SELECT column_name FROM information_schema.columns WHERE table_name = 'switches'");
    $stmt->execute();
    $cols = array_map(fn($r) => $r['column_name'], $stmt->fetchAll());
    if (in_array('agencia_id', $cols)) { return 'agencia_id'; }
    if (in_array('site_id', $cols)) { return 'site_id'; }
    // fallback assumido
    return 'agencia_id';
}

function maintenanceBackup() {
    $env = getenv('APP_ENV') ?: 'local';
    if ($env === 'production') {
        jsonResponse(['success' => false, 'message' => 'Operação bloqueada em produção.'], 403);
    }

    $tables = [
        'users',
        'sites',
        'switches',
        'fluxos',
        'projetos',
        'planejamentos',
        'preparacoes',
        'checklists',
        'implantacoes',
        'disponibilidades',
        'tarefas',
    ];

    $baseDir = __DIR__ . '/storage/backups';
    if (!is_dir($baseDir)) { @mkdir($baseDir, 0777, true); }
    $stamp = date('Ymd_His');
    $backupDir = $baseDir . '/' . $stamp;
    if (!is_dir($backupDir)) { @mkdir($backupDir, 0777, true); }

    $pdo = getDB();
    $summary = [];
    try {
        foreach ($tables as $table) {
            $stmt = $pdo->query("SELECT * FROM {$table}");
            $rows = $stmt->fetchAll();
            $summary[$table] = count($rows);
            $path = $backupDir . "/{$table}.json";
            file_put_contents($path, json_encode($rows, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        }
        // Metadata
        $meta = [
            'timestamp' => $stamp,
            'tables' => $summary,
        ];
        file_put_contents($backupDir . '/meta.json', json_encode($meta, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

        jsonResponse(['success' => true, 'message' => 'Backup concluído', 'backup_dir' => $backupDir, 'summary' => $summary]);
    } catch (Exception $e) {
        jsonResponse(['success' => false, 'message' => 'Erro ao gerar backup: ' . $e->getMessage()], 500);
    }
}

function maintenanceRestore() {
    $env = getenv('APP_ENV') ?: 'local';
    if ($env === 'production') {
        jsonResponse(['success' => false, 'message' => 'Operação bloqueada em produção.'], 403);
    }

    $input = jsonInput();
    $timestamp = $input['timestamp'] ?? null;
    $backupDirInput = $input['backup_dir'] ?? null;

    $baseDir = __DIR__ . '/storage/backups';
    $backupDir = $backupDirInput ?: ($timestamp ? ($baseDir . '/' . $timestamp) : null);
    if (!$backupDir || !is_dir($backupDir)) {
        jsonResponse(['success' => false, 'message' => 'Diretório de backup inválido'], 400);
    }

    // Definir ordem para remoção e inserção considerando FKs
    $deleteOrder = [
        'switches',
        'tarefas',
        'disponibilidades',
        'implantacoes',
        'checklists',
        'preparacoes',
        'planejamentos',
        'projetos',
        'fluxos',
        'sites',
        'users',
    ];
    $insertOrder = [
        'users',
        'sites',
        'fluxos',
        'projetos',
        'planejamentos',
        'preparacoes',
        'checklists',
        'implantacoes',
        'disponibilidades',
        'tarefas',
        'switches',
    ];

    $pdo = getDB();
    try {
        $pdo->beginTransaction();
        $pdo->exec("SET session_replication_role = 'replica';");

        // Apagar dados existentes
        foreach ($deleteOrder as $table) {
            try {
                $pdo->exec("DELETE FROM {$table}");
            } catch (Exception $e) {
                // Ignorar tabelas inexistentes
            }
        }

        $restoredCounts = [];
        foreach ($insertOrder as $table) {
            $file = $backupDir . "/{$table}.json";
            if (!file_exists($file)) { continue; }
            $rows = json_decode(file_get_contents($file), true);
            if (!is_array($rows)) { continue; }
            $count = 0;
            foreach ($rows as $row) {
                if (!is_array($row) || empty($row)) { continue; }
                $cols = array_keys($row);
                $placeholders = array_map(fn($c) => ':' . $c, $cols);
                $sql = "INSERT INTO {$table} (" . implode(',', $cols) . ") VALUES (" . implode(',', $placeholders) . ")";
                $stmt = $pdo->prepare($sql);
                foreach ($row as $k => $v) {
                    $stmt->bindValue(':' . $k, $v);
                }
                $stmt->execute();
                $count++;
            }
            $restoredCounts[$table] = $count;

            // Ajustar sequência do id, se existir
            try {
                $seqStmt = $pdo->prepare("SELECT pg_get_serial_sequence(:t, 'id') AS seq");
                $seqStmt->execute([':t' => $table]);
                $seq = $seqStmt->fetchColumn();
                if ($seq) {
                    $pdo->exec("SELECT setval('{$seq}', COALESCE((SELECT MAX(id) FROM {$table}), 0) + 1, false)");
                }
            } catch (Exception $e) {
                // Ignorar se não houver sequência
            }
        }

        $pdo->exec("SET session_replication_role = 'origin';");
        $pdo->commit();

        jsonResponse(['success' => true, 'message' => 'Restore concluído', 'backup_dir' => $backupDir, 'restored' => $restoredCounts]);
    } catch (Exception $e) {
        if ($pdo->inTransaction()) { $pdo->rollBack(); }
        jsonResponse(['success' => false, 'message' => 'Erro no restore: ' . $e->getMessage()], 500);
    }
}
function getTableSchema(PDO $pdo, string $table): array {
    try {
        $stmt = $pdo->prepare("SELECT column_name, is_nullable, data_type, column_default FROM information_schema.columns WHERE table_schema = 'public' AND table_name = :t");
        $stmt->execute([':t' => $table]);
        $schema = [];
        foreach ($stmt->fetchAll() as $row) {
            $schema[$row['column_name']] = [
                'is_nullable' => ($row['is_nullable'] === 'YES'),
                'data_type' => $row['data_type'],
                'column_default' => $row['column_default']
            ];
        }
        return $schema;
    } catch (Exception $e) {
        return [];
    }
}