<?php
/**
 * API de Tarefas - Temporário para testes
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Para teste, retorna array vazio de tarefas
if ($_SERVER['REQUEST_URI'] === '/api/tarefas' || strpos($_SERVER['REQUEST_URI'], '/tarefas') !== false) {
    echo json_encode([
        'data' => [],
        'message' => 'API de tarefas ativa - criar tabelas no banco primeiro'
    ]);
    exit();
}