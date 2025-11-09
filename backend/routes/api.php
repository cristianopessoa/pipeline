<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ImportExportController;
use App\Http\Controllers\MaintenanceController;

/*
|--------------------------------------------------------------------------
| API Routes - RedeMan
|--------------------------------------------------------------------------
|
| Rotas da API do sistema RedeMan
| Todas as rotas são prefixadas com /api
|
*/

// ==================== ROTAS DE IMPORT/EXPORT ====================

/**
 * Rotas de Import/Export para Usuários
 * Prefix: /api/users
 */
Route::prefix('users')->group(function () {
    // Template
    Route::get('/template', [ImportExportController::class, 'downloadTemplate'])
        ->defaults('model', 'users');
    
    // Import
    Route::post('/import/validate', [ImportExportController::class, 'validateImport'])
        ->defaults('model', 'users');
    Route::post('/import/execute', [ImportExportController::class, 'executeImport'])
        ->defaults('model', 'users');
    Route::post('/import/error-log', [ImportExportController::class, 'downloadErrorLog'])
        ->defaults('model', 'users');
    
    // Export
    Route::get('/export', [ImportExportController::class, 'exportData'])
        ->defaults('model', 'users');
});

/**
 * Rotas de Import/Export para Agências
 * Prefix: /api/agencias
 */
Route::prefix('agencias')->group(function () {
    // Template
    Route::get('/template', [ImportExportController::class, 'downloadTemplate'])
        ->defaults('model', 'agencias');
    
    // Import
    Route::post('/import/validate', [ImportExportController::class, 'validateImport'])
        ->defaults('model', 'agencias');
    Route::post('/import/execute', [ImportExportController::class, 'executeImport'])
        ->defaults('model', 'agencias');
    Route::post('/import/error-log', [ImportExportController::class, 'downloadErrorLog'])
        ->defaults('model', 'agencias');
    
    // Export
    Route::get('/export', [ImportExportController::class, 'exportData'])
        ->defaults('model', 'agencias');
});

/**
 * Rotas de Import/Export para Switches
 * Prefix: /api/switches
 */
Route::prefix('switches')->group(function () {
    // Template
    Route::get('/template', [ImportExportController::class, 'downloadTemplate'])
        ->defaults('model', 'switches');
    
    // Import
    Route::post('/import/validate', [ImportExportController::class, 'validateImport'])
        ->defaults('model', 'switches');
    Route::post('/import/execute', [ImportExportController::class, 'executeImport'])
        ->defaults('model', 'switches');
    Route::post('/import/error-log', [ImportExportController::class, 'downloadErrorLog'])
        ->defaults('model', 'switches');
    
    // Export
    Route::get('/export', [ImportExportController::class, 'exportData'])
        ->defaults('model', 'switches');
});

/**
 * Rotas de Import/Export para Fluxos
 * Prefix: /api/fluxos
 */
Route::prefix('fluxos')->group(function () {
    // Template
    Route::get('/template', [ImportExportController::class, 'downloadTemplate'])
        ->defaults('model', 'fluxos');
    
    // Import
    Route::post('/import/validate', [ImportExportController::class, 'validateImport'])
        ->defaults('model', 'fluxos');
    Route::post('/import/execute', [ImportExportController::class, 'executeImport'])
        ->defaults('model', 'fluxos');
    Route::post('/import/error-log', [ImportExportController::class, 'downloadErrorLog'])
        ->defaults('model', 'fluxos');
    
    // Export
    Route::get('/export', [ImportExportController::class, 'exportData'])
        ->defaults('model', 'fluxos');
});

// ==================== ROTAS DE AUTENTICAÇÃO ====================
// (A serem implementadas)

Route::post('/login', function () {
    return response()->json(['message' => 'Login endpoint - A implementar']);
});

Route::post('/logout', function () {
    return response()->json(['message' => 'Logout endpoint - A implementar']);
})->middleware('auth:sanctum');

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// ==================== ROTAS DE CRUD ====================
// (A serem implementadas)

// Health check - Status completo do sistema
Route::get('/health', function () {
    $services = [];
    
    // Verifica Backend (Laravel)
    $services['backend'] = [
        'name' => 'Backend API',
        'status' => 'active',
        'version' => '1.0.0',
        'timestamp' => now()->toISOString()
    ];
    
    // Verifica PostgreSQL
    try {
        \DB::connection()->getPdo();
        $dbVersion = \DB::select('SELECT version()')[0]->version ?? 'Unknown';
        $services['database'] = [
            'name' => 'PostgreSQL',
            'status' => 'active',
            'version' => explode(' ', $dbVersion)[1] ?? 'Unknown',
            'connection' => config('database.default'),
            'host' => config('database.connections.pgsql.host'),
            'port' => config('database.connections.pgsql.port'),
            'database' => config('database.connections.pgsql.database')
        ];
    } catch (\Exception $e) {
        $services['database'] = [
            'name' => 'PostgreSQL',
            'status' => 'error',
            'error' => $e->getMessage()
        ];
    }
    
    // Verifica Storage/Filesystem
    $services['storage'] = [
        'name' => 'Storage',
        'status' => is_writable(storage_path()) ? 'active' : 'error',
        'path' => storage_path(),
        'writable' => is_writable(storage_path())
    ];
    
    // Status geral
    $allActive = collect($services)->every(fn($service) => $service['status'] === 'active');
    
    return response()->json([
        'status' => $allActive ? 'healthy' : 'degraded',
        'timestamp' => now()->toISOString(),
        'services' => $services
    ]);
});

// ==================== ROTAS DE MANUTENÇÃO ====================
// Limpar base de dados (apenas dev)
Route::post('/reset', [MaintenanceController::class, 'reset']);