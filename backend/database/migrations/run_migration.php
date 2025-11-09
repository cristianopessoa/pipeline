<?php
// Script para executar migrações SQL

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
    $dbname = getenv('DB_DATABASE') ?: 'pipeline_db';
    $user = getenv('DB_USERNAME') ?: 'postgres';
    $password = getenv('DB_PASSWORD') ?: '';

    $dsn = "pgsql:host=$host;port=$port;dbname=$dbname";
    $pdo = new PDO($dsn, $user, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ]);

    echo "✓ Conectado ao banco de dados PostgreSQL\n";

    // Executar migração
    $sqlFile = __DIR__ . '/add_tarefas_migracao_to_preparacoes.sql';
    if (!file_exists($sqlFile)) {
        throw new Exception("Arquivo de migração não encontrado: $sqlFile");
    }

    $sql = file_get_contents($sqlFile);
    $pdo->exec($sql);

    echo "✓ Migração executada com sucesso!\n";
    echo "  Campo 'tarefas_migracao' adicionado à tabela 'preparacoes'\n";

} catch (Exception $e) {
    echo "✗ Erro: " . $e->getMessage() . "\n";
    exit(1);
}