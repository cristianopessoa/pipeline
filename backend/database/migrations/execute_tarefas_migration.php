<?php
// Script para executar a migração do sistema de tarefas

// Carregar configurações
$envFile = __DIR__ . '/../../.env.example';
if (file_exists($envFile)) {
    $lines = file($envFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        list($key, $value) = explode('=', $line, 2);
        putenv(trim($key) . '=' . trim($value));
    }
}

// Conectar ao banco de dados
try {
    $host = getenv('DB_HOST') ?: 'localhost';
    $port = getenv('DB_PORT') ?: '5432';
    $dbname = getenv('DB_DATABASE') ?: 'redeman';
    $user = getenv('DB_USERNAME') ?: 'redeman';
    $password = getenv('DB_PASSWORD') ?: 'redeman123';

    $dsn = "pgsql:host=$host;port=$port;dbname=$dbname";
    $pdo = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);

    echo "✓ Conectado ao banco de dados PostgreSQL ($dbname)\n\n";

    // Executar migração do sistema de tarefas
    echo "Executando migração do sistema de tarefas...\n";
    $sqlFile = __DIR__ . '/create_tarefas_system.sql';
    
    if (!file_exists($sqlFile)) {
        throw new Exception("Arquivo de migração não encontrado: $sqlFile");
    }

    $sql = file_get_contents($sqlFile);
    $pdo->exec($sql);

    echo "✓ Tabelas criadas com sucesso:\n";
    echo "  - tarefas\n";
    echo "  - tarefa_time_logs\n";
    echo "  - tarefa_comentarios\n";
    echo "  - tarefa_anexos\n";
    echo "  - tarefa_historico\n\n";

    // Verificar tabelas criadas
    $stmt = $pdo->query("
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name LIKE 'tarefa%'
        ORDER BY table_name
    ");
    
    $tabelas = $stmt->fetchAll(PDO::FETCH_COLUMN);
    
    echo "✓ Tabelas encontradas no banco:\n";
    foreach ($tabelas as $tabela) {
        echo "  - $tabela\n";
    }

    echo "\n✅ Migração concluída com sucesso!\n";

} catch (Exception $e) {
    echo "✗ Erro: " . $e->getMessage() . "\n";
    exit(1);
}