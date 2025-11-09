import React, { useState } from 'react';
import { 
  CheckCircle, X, AlertTriangle, AlertCircle, Download, FileCheck 
} from 'lucide-react';
import { importExportService } from '../../services/api';
import toast from 'react-hot-toast';

/**
 * Modal de Preview da Importação
 * 
 * Mostra os dados validados em formato de tabela
 * Exibe resumo de validação (válidos, avisos, erros)
 * Permite confirmar ou cancelar a importação
 * 
 * Props:
 * - isOpen: boolean
 * - onClose: function
 * - onSuccess: function
 * - model: string
 * - modelLabel: string
 * - validationResult: object - Resultado da validação
 * - options: object - Opções de importação
 */
const ImportPreviewModal = ({ 
  isOpen, 
  onClose, 
  onSuccess, 
  model, 
  modelLabel, 
  validationResult,
  options 
}) => {
  const [isImporting, setIsImporting] = useState(false);

  if (!isOpen || !validationResult) return null;

  const { summary, preview, can_import } = validationResult;

  const handleImport = async () => {
    if (!can_import) {
      toast.error('Corrija os erros antes de importar', { icon: '❌' });
      return;
    }

    setIsImporting(true);

    try {
      // Extrai apenas os dados dos registros (sem status e mensagens)
      const records = preview
        .filter(item => item.status !== 'error' || options.ignoreErrors)
        .map(item => item.data);

      const result = await importExportService.executeImport(
        model, 
        records, 
        options
      );

      toast.success(
        `✅ Importação concluída!\n` +
        `${result.data.imported} criados, ${result.data.updated} atualizados`,
        { duration: 5000 }
      );

      // Callback de sucesso
      if (onSuccess) {
        onSuccess(result.data);
      }

    } catch (error) {
      console.error('Erro na importação:', error);
      
      const errorMessage = error.response?.data?.message || 
                          'Erro ao importar dados. Tente novamente.';
      
      toast.error(errorMessage, {
        icon: '❌',
        duration: 5000,
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleDownloadLog = async () => {
    try {
      const errors = preview
        .filter(item => item.status === 'error' || item.status === 'warning')
        .map(item => ({
          line: item.line,
          message: item.messages.join(', '),
          data: item.data
        }));

      await importExportService.downloadErrorLog(model, errors);
      
      toast.success('Log de erros baixado com sucesso!', {
        icon: '📥',
      });
    } catch (error) {
      console.error('Erro ao baixar log:', error);
      toast.error('Erro ao baixar log de erros', { icon: '❌' });
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'valid':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'valid':
        return <span className="badge badge-success">✅ OK</span>;
      case 'warning':
        return <span className="badge badge-warning">⚠️ Aviso</span>;
      case 'error':
        return <span className="badge badge-error">❌ Erro</span>;
      default:
        return null;
    }
  };

  const handleBackgroundClick = (e) => {
    if (e.target === e.currentTarget && !isImporting) {
      onClose();
    }
  };

  // Limita preview a 50 registros
  const displayPreview = preview.slice(0, 50);
  const hasMore = preview.length > 50;

  return (
    <div className="modal-overlay" onClick={handleBackgroundClick}>
      <div className="modal-content max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <FileCheck className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Preview da Importação
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {modelLabel}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isImporting}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 max-h-[calc(90vh-300px)] overflow-y-auto">
          {/* Resumo de Validação */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-green-50 border border-green-100 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-green-900">
                  ✓ Registros Válidos
                </span>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
              <div className="text-3xl font-bold text-green-700">
                {summary.valid}
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-yellow-900">
                  ⚠ Com Avisos
                </span>
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              </div>
              <div className="text-3xl font-bold text-yellow-700">
                {summary.warnings}
              </div>
            </div>

            <div className="bg-red-50 border border-red-100 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-red-900">
                  ✕ Com Erros
                </span>
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div className="text-3xl font-bold text-red-700">
                {summary.errors}
              </div>
            </div>
          </div>

          {/* Avisos/Erros */}
          {(summary.warnings > 0 || summary.errors > 0) && (
            <div className={`
              p-4 rounded-lg border
              ${summary.errors > 0 
                ? 'bg-red-50 border-red-200' 
                : 'bg-yellow-50 border-yellow-200'
              }
            `}>
              <div className="flex items-start gap-3">
                {summary.errors > 0 ? (
                  <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <h3 className={`text-sm font-medium mb-2 ${
                    summary.errors > 0 ? 'text-red-900' : 'text-yellow-900'
                  }`}>
                    {summary.errors > 0 ? 'Erros Encontrados' : 'Avisos'}
                  </h3>
                  <ul className={`text-sm space-y-1 ${
                    summary.errors > 0 ? 'text-red-700' : 'text-yellow-700'
                  }`}>
                    {preview
                      .filter(item => item.messages.length > 0)
                      .slice(0, 5)
                      .map((item, idx) => (
                        <li key={idx}>
                          <span className="font-medium">Linha {item.line}:</span>{' '}
                          {item.messages[0]}
                        </li>
                      ))
                    }
                  </ul>
                  {(summary.warnings + summary.errors) > 5 && (
                    <button
                      onClick={handleDownloadLog}
                      className="mt-3 text-sm font-medium flex items-center gap-2 hover:underline"
                    >
                      <Download className="w-4 h-4" />
                      Baixar log completo
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Tabela de Preview */}
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th className="w-16">#</th>
                    <th className="w-24">Status</th>
                    <th>Dados</th>
                  </tr>
                </thead>
                <tbody>
                  {displayPreview.map((item, idx) => (
                    <tr key={idx} className={`
                      ${item.status === 'error' ? 'bg-red-50' : ''}
                      ${item.status === 'warning' ? 'bg-yellow-50' : ''}
                    `}>
                      <td className="font-mono text-xs text-gray-500">
                        {item.line}
                      </td>
                      <td>
                        {getStatusBadge(item.status)}
                      </td>
                      <td>
                        <div className="space-y-1">
                          <div className="text-sm text-gray-900">
                            {Object.entries(item.data)
                              .slice(0, 3)
                              .map(([key, value]) => (
                                <span key={key} className="mr-3">
                                  <span className="font-medium">{key}:</span>{' '}
                                  {value || <span className="text-gray-400">vazio</span>}
                                </span>
                              ))
                            }
                          </div>
                          {item.messages.length > 0 && (
                            <div className="text-xs text-gray-500 italic">
                              {item.messages.join(', ')}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {hasMore && (
              <div className="bg-gray-50 border-t border-gray-200 px-4 py-3 text-center text-sm text-gray-500">
                Mostrando primeiros 50 de {preview.length} registros
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            {can_import ? (
              <span className="flex items-center gap-2 text-green-600 font-medium">
                <CheckCircle className="w-4 h-4" />
                Pronto para importar
              </span>
            ) : (
              <span className="flex items-center gap-2 text-red-600 font-medium">
                <AlertCircle className="w-4 h-4" />
                Corrija os erros antes de importar
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isImporting}
            >
              Voltar
            </button>
            <button
              onClick={handleImport}
              className="btn btn-primary flex items-center gap-2"
              disabled={!can_import || isImporting}
            >
              {isImporting ? (
                <>
                  <div className="spinner w-4 h-4 border-2" />
                  Importando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  Importar ({summary.valid} registros)
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImportPreviewModal;