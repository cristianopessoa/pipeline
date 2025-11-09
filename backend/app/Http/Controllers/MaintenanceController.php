<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\JsonResponse;

class MaintenanceController extends Controller
{
    /**
     * Limpa a base de dados (tabelas principais) em ambiente de desenvolvimento.
     * - Postgres: TRUNCATE ... RESTART IDENTITY CASCADE
     */
    public function reset(): JsonResponse
    {
        try {
            // Garantir que não execute em produção sem confirmação
            if (config('app.env') === 'production') {
                return response()->json([
                    'success' => false,
                    'message' => 'Operação bloqueada em produção.'
                ], 403);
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

            DB::beginTransaction();

            foreach ($tables as $table) {
                Log::info("Truncando tabela: {$table}");
                DB::statement("TRUNCATE TABLE {$table} RESTART IDENTITY CASCADE");
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Base de dados limpa com sucesso (tabelas principais).'
            ]);
        } catch (\Throwable $e) {
            DB::rollBack();
            Log::error('Erro ao limpar base de dados', [
                'error' => $e->getMessage(),
            ]);
            return response()->json([
                'success' => false,
                'message' => 'Erro ao limpar base: ' . $e->getMessage(),
            ], 500);
        }
    }
}