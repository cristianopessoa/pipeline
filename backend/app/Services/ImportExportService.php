<?php

namespace App\Services;

use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Http\UploadedFile;
use Exception;

/**
 * Service para gerenciar Import/Export de dados em CSV e JSON
 * 
 * Funcionalidades:
 * - Geração de templates vazios (CSV/JSON)
 * - Importação com validação
 * - Exportação de dados existentes
 * - Preview de importação
 * - Log detalhado de operações
 */
class ImportExportService
{
    /**
     * Gera um template vazio para download
     * 
     * @param string $model Nome do modelo (users, agencias, switches, fluxos)
     * @param string $format Formato do arquivo (csv ou json)
     * @return array ['content' => string, 'filename' => string, 'mimetype' => string]
     */
    public function generateTemplate(string $model, string $format = 'csv'): array
    {
        Log::info("Gerando template", ['model' => $model, 'format' => $format]);

        try {
            $structure = $this->getModelStructure($model);
            $timestamp = date('Y-m-d');
            $filename = "template_{$model}_{$timestamp}.{$format}";

            if ($format === 'csv') {
                $content = $this->generateCSVTemplate($structure);
                $mimetype = 'text/csv';
            } else {
                $content = $this->generateJSONTemplate($structure);
                $mimetype = 'application/json';
            }

            Log::info("Template gerado com sucesso", ['filename' => $filename]);

            return [
                'content' => $content,
                'filename' => $filename,
                'mimetype' => $mimetype
            ];

        } catch (Exception $e) {
            Log::error("Erro ao gerar template", [
                'model' => $model,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * Valida e processa arquivo de importação
     * 
     * @param UploadedFile $file Arquivo enviado
     * @param string $model Nome do modelo
     * @param array $options Opções (replace_duplicates, ignore_errors)
     * @return array Resultado da validação e preview
     */
    public function validateImport(UploadedFile $file, string $model, array $options = []): array
    {
        Log::info("Iniciando validação de importação", [
            'model' => $model,
            'filename' => $file->getClientOriginalName(),
            'size' => $file->getSize()
        ]);

        try {
            // Validações básicas do arquivo
            $this->validateFile($file);

            // Parse do arquivo
            $extension = $file->getClientOriginalExtension();
            $data = ($extension === 'csv') 
                ? $this->parseCSV($file) 
                : $this->parseJSON($file);

            Log::info("Arquivo parseado", ['registros_encontrados' => count($data)]);

            // Validação dos registros
            $validationResult = $this->validateRecords($data, $model, $options);

            Log::info("Validação concluída", [
                'validos' => $validationResult['summary']['valid'],
                'avisos' => $validationResult['summary']['warnings'],
                'erros' => $validationResult['summary']['errors']
            ]);

            return $validationResult;

        } catch (Exception $e) {
            Log::error("Erro na validação de importação", [
                'model' => $model,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            throw $e;
        }
    }

    /**
     * Executa a importação dos dados validados
     * 
     * @param array $records Registros validados
     * @param string $model Nome do modelo
     * @param array $options Opções de importação
     * @return array Resultado da importação
     */
    public function executeImport(array $records, string $model, array $options = []): array
    {
        Log::info("Executando importação", [
            'model' => $model,
            'total_registros' => count($records)
        ]);

        $imported = 0;
        $updated = 0;
        $errors = [];
        $replaceDuplicates = $options['replace_duplicates'] ?? false;

        try {
            $modelClass = $this->getModelClass($model);

            foreach ($records as $index => $record) {
                try {
                    // Verifica duplicados
                    $existing = $this->findExisting($modelClass, $record, $model);

                    if ($existing && $replaceDuplicates) {
                        // Atualiza registro existente
                        $existing->update($record);
                        $updated++;
                        Log::debug("Registro atualizado", ['linha' => $index + 1]);
                    } elseif (!$existing) {
                        // Cria novo registro
                        $modelClass::create($record);
                        $imported++;
                        Log::debug("Registro criado", ['linha' => $index + 1]);
                    } else {
                        // Duplicado ignorado
                        Log::debug("Registro duplicado ignorado", ['linha' => $index + 1]);
                    }

                } catch (Exception $e) {
                    $errors[] = [
                        'linha' => $index + 1,
                        'erro' => $e->getMessage()
                    ];
                    Log::warning("Erro ao importar registro", [
                        'linha' => $index + 1,
                        'erro' => $e->getMessage()
                    ]);

                    if (!($options['ignore_errors'] ?? false)) {
                        throw $e;
                    }
                }
            }

            $result = [
                'success' => true,
                'imported' => $imported,
                'updated' => $updated,
                'errors' => $errors,
                'total' => count($records)
            ];

            Log::info("Importação concluída", $result);

            return $result;

        } catch (Exception $e) {
            Log::error("Erro fatal na importação", [
                'model' => $model,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    /**
     * Exporta dados do modelo em CSV ou JSON
     * 
     * @param string $model Nome do modelo
     * @param string $format Formato (csv ou json)
     * @param array $filters Filtros opcionais
     * @return array ['content' => string, 'filename' => string, 'mimetype' => string]
     */
    public function exportData(string $model, string $format = 'csv', array $filters = []): array
    {
        Log::info("Exportando dados", ['model' => $model, 'format' => $format]);

        try {
            $modelClass = $this->getModelClass($model);
            $query = $modelClass::query();

            // Aplica filtros se existirem
            if (!empty($filters)) {
                foreach ($filters as $field => $value) {
                    $query->where($field, $value);
                }
            }

            $data = $query->get()->toArray();
            $timestamp = date('Y-m-d_H-i-s');
            $filename = "export_{$model}_{$timestamp}.{$format}";

            if ($format === 'csv') {
                $content = $this->generateCSVExport($data, $model);
                $mimetype = 'text/csv';
            } else {
                $content = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
                $mimetype = 'application/json';
            }

            Log::info("Exportação concluída", [
                'registros' => count($data),
                'filename' => $filename
            ]);

            return [
                'content' => $content,
                'filename' => $filename,
                'mimetype' => $mimetype
            ];

        } catch (Exception $e) {
            Log::error("Erro na exportação", [
                'model' => $model,
                'error' => $e->getMessage()
            ]);
            throw $e;
        }
    }

    // ==================== MÉTODOS PRIVADOS ====================

    /**
     * Retorna a estrutura de campos do modelo
     */
    private function getModelStructure(string $model): array
    {
        $structures = [
            'users' => [
                'nome' => ['type' => 'string', 'required' => true],
                'email' => ['type' => 'email', 'required' => true, 'unique' => true],
                'cargo' => ['type' => 'enum', 'values' => ['admin', 'coordenador', 'analista', 'visualizador']],
                'nivel' => ['type' => 'enum', 'values' => ['junior', 'pleno', 'senior']],
                'certificacao' => ['type' => 'string', 'required' => false],
                'disponibilidade' => ['type' => 'string', 'required' => false],
                'modalidade' => ['type' => 'string', 'required' => false],
                'status' => ['type' => 'boolean', 'default' => true]
            ],
            'agencias' => [
                // Estrutura alinhada ao menu Sites
                'codigo' => ['type' => 'string', 'required' => true, 'unique' => true],
                'nome' => ['type' => 'string', 'required' => true],
                'sigla' => ['type' => 'string', 'required' => false],
                'tipo_site' => ['type' => 'enum', 'values' => ['normal', 'core']],
                'qtd_switch_core' => ['type' => 'integer', 'required' => false],
                'qtd_switch_distribuicao' => ['type' => 'integer', 'required' => false],
                'qtd_switch_acesso' => ['type' => 'integer', 'required' => false],
                'status' => ['type' => 'enum', 'values' => ['aguardando', 'em_andamento', 'concluido']],
                'observacoes' => ['type' => 'text', 'required' => false]
            ],
            'switches' => [
                'numero_serie' => ['type' => 'string', 'required' => true, 'unique' => true],
                'modelo' => ['type' => 'string', 'required' => true],
                'hostname' => ['type' => 'string', 'required' => true],
                'site_codigo' => ['type' => 'string', 'required' => true, 'foreign' => 'agencias'],
                'role' => ['type' => 'enum', 'values' => ['access', 'distribution', 'core']],
                'status' => ['type' => 'enum', 'values' => ['estoque', 'preparado', 'instalado', 'producao', 'rollback']],
                'vrp_version' => ['type' => 'string', 'required' => false],
                'pat_version' => ['type' => 'string', 'required' => false],
                'observacoes' => ['type' => 'text', 'required' => false]
            ]
        ];

        return $structures[$model] ?? [];
    }

    /**
     * Gera template CSV
     */
    private function generateCSVTemplate(array $structure): string
    {
        $headers = array_keys($structure);
        return implode(',', $headers) . "\n";
    }

    /**
     * Gera template JSON
     */
    private function generateJSONTemplate(array $structure): string
    {
        $example = [];
        foreach ($structure as $field => $config) {
            if (isset($config['default'])) {
                $example[$field] = $config['default'];
            } elseif ($config['type'] === 'enum') {
                $example[$field] = $config['values'][0];
            } elseif ($config['type'] === 'integer') {
                $example[$field] = 0;
            } elseif ($config['type'] === 'boolean') {
                $example[$field] = true;
            } else {
                $example[$field] = "";
            }
        }

        return json_encode([$example], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
    }

    /**
     * Valida arquivo enviado
     */
    private function validateFile(UploadedFile $file): void
    {
        $maxSize = config('app.import_max_file_size', 5120) * 1024; // KB para bytes
        $allowedExtensions = ['csv', 'json'];

        if ($file->getSize() > $maxSize) {
            throw new Exception("Arquivo muito grande. Máximo permitido: " . ($maxSize / 1024) . "KB");
        }

        $extension = $file->getClientOriginalExtension();
        if (!in_array($extension, $allowedExtensions)) {
            throw new Exception("Formato inválido. Permitidos: " . implode(', ', $allowedExtensions));
        }
    }

    /**
     * Parse arquivo CSV
     */
    private function parseCSV(UploadedFile $file): array
    {
        $handle = fopen($file->getRealPath(), 'r');
        $headers = fgetcsv($handle);
        $data = [];

        while (($row = fgetcsv($handle)) !== false) {
            if (count($row) === count($headers)) {
                $data[] = array_combine($headers, $row);
            }
        }

        fclose($handle);
        return $data;
    }

    /**
     * Parse arquivo JSON
     */
    private function parseJSON(UploadedFile $file): array
    {
        $content = file_get_contents($file->getRealPath());
        $data = json_decode($content, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            throw new Exception("JSON inválido: " . json_last_error_msg());
        }

        return $data;
    }

    /**
     * Valida registros do arquivo
     */
    private function validateRecords(array $records, string $model, array $options): array
    {
        $structure = $this->getModelStructure($model);
        $valid = 0;
        $warnings = 0;
        $errors = 0;
        $preview = [];

        foreach ($records as $index => $record) {
            $recordValidation = $this->validateRecord($record, $structure, $model);
            
            $preview[] = [
                'line' => $index + 1,
                'data' => $record,
                'status' => $recordValidation['status'],
                'messages' => $recordValidation['messages']
            ];

            if ($recordValidation['status'] === 'valid') {
                $valid++;
            } elseif ($recordValidation['status'] === 'warning') {
                $warnings++;
            } else {
                $errors++;
            }
        }

        return [
            'summary' => [
                'total' => count($records),
                'valid' => $valid,
                'warnings' => $warnings,
                'errors' => $errors
            ],
            'preview' => array_slice($preview, 0, 50), // Limita preview a 50 registros
            'can_import' => $errors === 0 || ($options['ignore_errors'] ?? false)
        ];
    }

    /**
     * Valida um único registro
     */
    private function validateRecord(array $record, array $structure, string $model): array
    {
        $messages = [];
        $status = 'valid';

        foreach ($structure as $field => $config) {
            $value = $record[$field] ?? null;

            // Campo obrigatório
            if (($config['required'] ?? false) && empty($value)) {
                $messages[] = "Campo '{$field}' é obrigatório";
                $status = 'error';
                continue;
            }

            // Validação de tipo
            if (!empty($value)) {
                switch ($config['type']) {
                    case 'email':
                        if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
                            $messages[] = "Email inválido: {$value}";
                            $status = 'error';
                        }
                        break;

                    case 'enum':
                        if (!in_array($value, $config['values'])) {
                            $messages[] = "Valor inválido para '{$field}'. Permitidos: " . implode(', ', $config['values']);
                            $status = 'error';
                        }
                        break;

                    case 'integer':
                        if (!is_numeric($value)) {
                            $messages[] = "'{$field}' deve ser numérico";
                            $status = 'error';
                        }
                        break;

                    case 'date':
                        if (!strtotime($value)) {
                            $messages[] = "Data inválida em '{$field}'";
                            $status = 'error';
                        }
                        break;
                }
            }

            // Verifica campo único (duplicado)
            if (($config['unique'] ?? false) && !empty($value)) {
                $modelClass = $this->getModelClass($model);
                if ($modelClass::where($field, $value)->exists()) {
                    $messages[] = "'{$field}' já existe: {$value}";
                    $status = ($status === 'error') ? 'error' : 'warning';
                }
            }
        }

        return [
            'status' => $status,
            'messages' => $messages
        ];
    }

    /**
     * Gera CSV para exportação
     */
    private function generateCSVExport(array $data, string $model): string
    {
        if (empty($data)) {
            return '';
        }

        $structure = $this->getModelStructure($model);
        $headers = array_keys($structure);
        $csv = implode(',', $headers) . "\n";

        foreach ($data as $row) {
            $values = [];
            foreach ($headers as $header) {
                $value = $row[$header] ?? '';
                $values[] = '"' . str_replace('"', '""', $value) . '"';
            }
            $csv .= implode(',', $values) . "\n";
        }

        return $csv;
    }

    /**
     * Retorna a classe do modelo
     */
    private function getModelClass(string $model): string
    {
        $classes = [
            'users' => \App\Models\User::class,
            'agencias' => \App\Models\Agencia::class,
            'switches' => \App\Models\Switch::class
        ];

        if (!isset($classes[$model])) {
            throw new Exception("Modelo '{$model}' não encontrado");
        }

        return $classes[$model];
    }

    /**
     * Encontra registro existente
     */
    private function findExisting($modelClass, array $record, string $model)
    {
        $uniqueFields = [
            'users' => 'email',
            'agencias' => 'codigo',
            'switches' => 'numero_serie'
        ];

        $field = $uniqueFields[$model] ?? 'id';
        
        if (isset($record[$field])) {
            return $modelClass::where($field, $record[$field])->first();
        }

        return null;
    }
}