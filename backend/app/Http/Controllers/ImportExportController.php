<?php

namespace App\Http\Controllers;

use App\Services\ImportExportService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Exception;

/**
 * Controller genérico para Import/Export
 * 
 * Endpoints disponíveis para cada modelo:
 * - GET  /api/{model}/template - Baixar template vazio
 * - POST /api/{model}/import/validate - Validar arquivo antes de importar
 * - POST /api/{model}/import/execute - Executar importação
 * - GET  /api/{model}/export - Exportar dados existentes
 */
class ImportExportController extends Controller
{
    protected ImportExportService $importExportService;

    public function __construct(ImportExportService $importExportService)
    {
        $this->importExportService = $importExportService;
    }

    /**
     * Baixa template vazio (CSV ou JSON)
     * 
     * GET /api/{model}/template?format=csv
     * 
     * @param Request $request
     * @param string $model
     * @return mixed
     */
    public function downloadTemplate(Request $request, string $model)
    {
        Log::info("Download de template solicitado", [
            'model' => $model,
            'format' => $request->get('format', 'csv'),
            'ip' => $request->ip()
        ]);

        try {
            // Valida formato
            $format = $request->get('format', 'csv');
            if (!in_array($format, ['csv', 'json'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Formato inválido. Use csv ou json.'
                ], 400);
            }

            // Gera template
            $template = $this->importExportService->generateTemplate($model, $format);

            // Retorna arquivo para download
            return response($template['content'])
                ->header('Content-Type', $template['mimetype'])
                ->header('Content-Disposition', 'attachment; filename="' . $template['filename'] . '"');

        } catch (Exception $e) {
            Log::error("Erro ao gerar template", [
                'model' => $model,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao gerar template: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Valida arquivo de importação e retorna preview
     * 
     * POST /api/{model}/import/validate
     * Body: multipart/form-data
     *   - file: arquivo CSV ou JSON
     *   - replace_duplicates: boolean (opcional)
     *   - ignore_errors: boolean (opcional)
     * 
     * @param Request $request
     * @param string $model
     * @return JsonResponse
     */
    public function validateImport(Request $request, string $model): JsonResponse
    {
        Log::info("Validação de importação iniciada", [
            'model' => $model,
            'file' => $request->file('file')?->getClientOriginalName(),
            'ip' => $request->ip()
        ]);

        try {
            // Validação do request
            $request->validate([
                'file' => 'required|file|mimes:csv,json,txt|max:5120', // 5MB
                'replace_duplicates' => 'sometimes|boolean',
                'ignore_errors' => 'sometimes|boolean'
            ]);

            $file = $request->file('file');
            $options = [
                'replace_duplicates' => $request->boolean('replace_duplicates'),
                'ignore_errors' => $request->boolean('ignore_errors')
            ];

            // Valida e gera preview
            $result = $this->importExportService->validateImport($file, $model, $options);

            Log::info("Validação concluída com sucesso", [
                'model' => $model,
                'summary' => $result['summary']
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Arquivo validado com sucesso',
                'data' => $result
            ], 200);

        } catch (Exception $e) {
            Log::error("Erro na validação de importação", [
                'model' => $model,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro na validação: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Executa a importação dos dados validados
     * 
     * POST /api/{model}/import/execute
     * Body: JSON
     *   - records: array de registros validados
     *   - replace_duplicates: boolean
     *   - ignore_errors: boolean
     * 
     * @param Request $request
     * @param string $model
     * @return JsonResponse
     */
    public function executeImport(Request $request, string $model): JsonResponse
    {
        Log::info("Execução de importação iniciada", [
            'model' => $model,
            'records_count' => count($request->input('records', [])),
            'ip' => $request->ip()
        ]);

        try {
            // Validação do request
            $request->validate([
                'records' => 'required|array',
                'records.*' => 'array',
                'replace_duplicates' => 'sometimes|boolean',
                'ignore_errors' => 'sometimes|boolean'
            ]);

            $records = $request->input('records');
            $options = [
                'replace_duplicates' => $request->boolean('replace_duplicates'),
                'ignore_errors' => $request->boolean('ignore_errors')
            ];

            // Limite de registros por importação
            $maxRecords = config('app.import_max_records', 1000);
            if (count($records) > $maxRecords) {
                return response()->json([
                    'success' => false,
                    'message' => "Máximo de {$maxRecords} registros por importação"
                ], 400);
            }

            // Executa importação
            $result = $this->importExportService->executeImport($records, $model, $options);

            Log::info("Importação executada com sucesso", [
                'model' => $model,
                'result' => $result
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Importação concluída',
                'data' => $result
            ], 200);

        } catch (Exception $e) {
            Log::error("Erro na execução da importação", [
                'model' => $model,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro na importação: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Exporta dados existentes em CSV ou JSON
     * 
     * GET /api/{model}/export?format=csv&status=ativo
     * 
     * @param Request $request
     * @param string $model
     * @return mixed
     */
    public function exportData(Request $request, string $model)
    {
        Log::info("Export de dados solicitado", [
            'model' => $model,
            'format' => $request->get('format', 'csv'),
            'filters' => $request->except(['format']),
            'ip' => $request->ip()
        ]);

        try {
            // Valida formato
            $format = $request->get('format', 'csv');
            if (!in_array($format, ['csv', 'json'])) {
                return response()->json([
                    'success' => false,
                    'message' => 'Formato inválido. Use csv ou json.'
                ], 400);
            }

            // Pega filtros (todos os query params exceto 'format')
            $filters = $request->except(['format']);

            // Exporta dados
            $export = $this->importExportService->exportData($model, $format, $filters);

            Log::info("Export concluído com sucesso", [
                'model' => $model,
                'filename' => $export['filename']
            ]);

            // Retorna arquivo para download
            return response($export['content'])
                ->header('Content-Type', $export['mimetype'])
                ->header('Content-Disposition', 'attachment; filename="' . $export['filename'] . '"');

        } catch (Exception $e) {
            Log::error("Erro no export de dados", [
                'model' => $model,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao exportar dados: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Gera log de erros para download
     * Útil quando há muitos erros na validação
     * 
     * POST /api/{model}/import/error-log
     * Body: JSON { "errors": [...] }
     * 
     * @param Request $request
     * @param string $model
     * @return mixed
     */
    public function downloadErrorLog(Request $request, string $model)
    {
        Log::info("Download de log de erros solicitado", [
            'model' => $model,
            'errors_count' => count($request->input('errors', [])),
            'ip' => $request->ip()
        ]);

        try {
            $errors = $request->input('errors', []);
            $timestamp = date('Y-m-d_H-i-s');
            $filename = "erros_importacao_{$model}_{$timestamp}.txt";

            // Gera conteúdo do log
            $content = "LOG DE ERROS - IMPORTAÇÃO DE " . strtoupper($model) . "\n";
            $content .= "Data: " . date('d/m/Y H:i:s') . "\n";
            $content .= "Total de erros: " . count($errors) . "\n";
            $content .= str_repeat("=", 80) . "\n\n";

            foreach ($errors as $error) {
                $content .= "Linha: " . ($error['line'] ?? 'N/A') . "\n";
                $content .= "Erro: " . ($error['message'] ?? 'Erro desconhecido') . "\n";
                if (isset($error['data'])) {
                    $content .= "Dados: " . json_encode($error['data'], JSON_UNESCAPED_UNICODE) . "\n";
                }
                $content .= str_repeat("-", 80) . "\n\n";
            }

            Log::info("Log de erros gerado com sucesso", [
                'model' => $model,
                'filename' => $filename
            ]);

            return response($content)
                ->header('Content-Type', 'text/plain')
                ->header('Content-Disposition', 'attachment; filename="' . $filename . '"');

        } catch (Exception $e) {
            Log::error("Erro ao gerar log de erros", [
                'model' => $model,
                'error' => $e->getMessage()
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Erro ao gerar log: ' . $e->getMessage()
            ], 500);
        }
    }
}