import React, { useState, useCallback } from 'react';
import { Upload, X, FileText, AlertCircle, CheckCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { importExportService } from '../../services/api';
import toast from 'react-hot-toast';
import ImportPreviewModal from './ImportPreviewModal';

/**
 * Modal para Importação de Dados
 * 
 * Permite upload de arquivo CSV/JSON com drag & drop
 * Valida o arquivo e mostra preview antes de importar
 * 
 * Props:
 * - isOpen: boolean - Controla visibilidade do modal
 * - onClose: function - Callback para fechar o modal
 * - onSuccess: function - Callback após importação bem-sucedida
 * - model: string - Nome do modelo (users, agencias, switches)
 * - modelLabel: string - Label amigável do modelo
 */
const ImportModal = ({ isOpen, onClose, onSuccess, model, modelLabel }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [replaceDuplicates, setReplaceDuplicates] = useState(false);
  const [ignoreErrors, setIgnoreErrors] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  // Configuração do dropzone
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      
      // Validação básica do arquivo
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        toast.error('Arquivo muito grande. Tamanho máximo: 5MB', {
          icon: '❌',
        });
        return;
      }

      const allowedTypes = [
        'text/csv',
        'application/json',
        'text/plain', // alguns CSVs vêm como text/plain
      ];
      
      const extension = file.name.split('.').pop().toLowerCase();
      const isAllowed = allowedTypes.includes(file.type) || ['csv', 'json'].includes(extension);
      
      if (!isAllowed) {
        toast.error('Formato inválido. Permitidos: CSV e JSON', {
          icon: '❌',
        });
        return;
      }

      setSelectedFile(file);
      toast.success(`Arquivo "${file.name}" selecionado`, {
        icon: '📁',
      });
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/json': ['.json'],
      'text/plain': ['.csv'],
    },
    multiple: false,
    maxSize: 5 * 1024 * 1024, // 5MB
  });

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setValidationResult(null);
  };

  const handleValidate = async () => {
    if (!selectedFile) {
      toast.error('Selecione um arquivo primeiro', { icon: '⚠️' });
      return;
    }

    setIsValidating(true);

    try {
      const result = await importExportService.validateImport(model, selectedFile, {
        replaceDuplicates,
        ignoreErrors,
      });

      setValidationResult(result.data);
      
      // Se houver erros e não estiver configurado para ignorar, mostra preview dos erros
      if (result.data.summary.errors > 0 && !ignoreErrors) {
        toast.error(
          `${result.data.summary.errors} erro(s) encontrado(s). Revise o arquivo.`,
          { icon: '❌', duration: 4000 }
        );
      } else {
        toast.success('Arquivo validado com sucesso!', {
          icon: '✅',
        });
      }

      // Mostra o preview
      setShowPreview(true);

    } catch (error) {
      console.error('Erro na validação:', error);
      
      const errorMessage = error.response?.data?.message || 
                          'Erro ao validar arquivo. Verifique o formato.';
      
      toast.error(errorMessage, {
        icon: '❌',
        duration: 5000,
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleImportSuccess = () => {
    // Fecha todos os modais
    setShowPreview(false);
    setSelectedFile(null);
    setValidationResult(null);
    onClose();
    
    // Callback de sucesso
    if (onSuccess) {
      onSuccess();
    }
  };

  const handleBackgroundClick = (e) => {
    if (e.target === e.currentTarget && !isValidating) {
      onClose();
    }
  };

  if (!isOpen) return null;

  // Se está mostrando preview, renderiza o modal de preview
  if (showPreview && validationResult) {
    return (
      <ImportPreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        onSuccess={handleImportSuccess}
        model={model}
        modelLabel={modelLabel}
        validationResult={validationResult}
        options={{ replaceDuplicates, ignoreErrors }}
      />
    );
  }

  return (
    <div className="modal-overlay" onClick={handleBackgroundClick}>
      <div className="modal-content max-w-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <Upload className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Importar Dados
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {modelLabel}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isValidating}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Informações */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
            <div className="flex gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">Requisitos do arquivo:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Formato aceito: CSV ou JSON</li>
                  <li>Tamanho máximo: 5MB</li>
                  <li>Máximo de registros: 1000 por vez</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Dropzone */}
          <div
            {...getRootProps()}
            className={`
              dropzone
              ${isDragActive ? 'dropzone-active' : ''}
              ${selectedFile ? 'border-green-500 bg-green-50' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            {selectedFile ? (
              <div className="flex flex-col items-center">
                <FileText className="w-12 h-12 text-green-600 mb-3" />
                <p className="text-lg font-medium text-gray-900 mb-1">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-gray-500 mb-4">
                  {(selectedFile.size / 1024).toFixed(2)} KB
                </p>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveFile();
                  }}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Remover arquivo
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <Upload className="w-12 h-12 text-gray-400 mb-3" />
                {isDragActive ? (
                  <p className="text-lg font-medium text-primary-600">
                    Solte o arquivo aqui...
                  </p>
                ) : (
                  <>
                    <p className="text-lg font-medium text-gray-900 mb-1">
                      Arraste o arquivo aqui
                    </p>
                    <p className="text-sm text-gray-500 mb-3">
                      ou clique para selecionar
                    </p>
                    <p className="text-xs text-gray-400">
                      CSV ou JSON • Máx 5MB
                    </p>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Opções */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-gray-900">Opções de Importação</h3>
            
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={replaceDuplicates}
                onChange={(e) => setReplaceDuplicates(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                disabled={isValidating}
              />
              <div>
                <div className="text-sm font-medium text-gray-900 group-hover:text-gray-700">
                  Substituir duplicados
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  Atualiza registros existentes com os mesmos identificadores (email, código, etc)
                </div>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={ignoreErrors}
                onChange={(e) => setIgnoreErrors(e.target.checked)}
                className="mt-0.5 w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                disabled={isValidating}
              />
              <div>
                <div className="text-sm font-medium text-gray-900 group-hover:text-gray-700">
                  Ignorar erros e continuar
                </div>
                <div className="text-xs text-gray-500 mt-0.5">
                  Importa registros válidos mesmo que alguns tenham erros
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="btn btn-secondary"
            disabled={isValidating}
          >
            Cancelar
          </button>
          <button
            onClick={handleValidate}
            className="btn btn-primary flex items-center gap-2"
            disabled={!selectedFile || isValidating}
          >
            {isValidating ? (
              <>
                <div className="spinner w-4 h-4 border-2" />
                Validando...
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                Próximo
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;