import React, { useState } from 'react';
import { Download, X, FileText, FileJson } from 'lucide-react';
import { importExportService } from '../../services/api';
import toast from 'react-hot-toast';

/**
 * Modal para Download de Template
 * 
 * Permite ao usuário baixar um template vazio em formato CSV ou JSON
 * 
 * Props:
 * - isOpen: boolean - Controla visibilidade do modal
 * - onClose: function - Callback para fechar o modal
 * - model: string - Nome do modelo (users, agencias, switches)
 * - modelLabel: string - Label amigável do modelo (ex: "Usuários")
 */
const DownloadTemplateModal = ({ isOpen, onClose, model, modelLabel }) => {
  const [selectedFormat, setSelectedFormat] = useState('csv');
  const [isDownloading, setIsDownloading] = useState(false);

  if (!isOpen) return null;

  const handleDownload = async () => {
    setIsDownloading(true);
    
    try {
      await importExportService.downloadTemplate(model, selectedFormat);
      
      toast.success(`Template ${selectedFormat.toUpperCase()} baixado com sucesso!`, {
        icon: '✅',
        duration: 3000,
      });
      
      onClose();
    } catch (error) {
      console.error('Erro ao baixar template:', error);
      
      toast.error(
        error.response?.data?.message || 'Erro ao baixar template. Tente novamente.',
        {
          icon: '❌',
          duration: 4000,
        }
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleBackgroundClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={handleBackgroundClick}>
      <div className="modal-content max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <Download className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Baixar Template
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {modelLabel}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={isDownloading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="text-sm text-gray-600 mb-6">
            Escolha o formato do arquivo template que deseja baixar:
          </p>

          {/* Opções de Formato */}
          <div className="space-y-3">
            {/* CSV */}
            <label
              className={`
                flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all
                ${selectedFormat === 'csv'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <input
                type="radio"
                name="format"
                value="csv"
                checked={selectedFormat === 'csv'}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                disabled={isDownloading}
              />
              <FileText className={`w-6 h-6 ${selectedFormat === 'csv' ? 'text-primary-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <div className="font-medium text-gray-900">CSV</div>
                <div className="text-sm text-gray-500">
                  Compatível com Excel e Google Sheets
                </div>
              </div>
            </label>

            {/* JSON */}
            <label
              className={`
                flex items-center gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all
                ${selectedFormat === 'json'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <input
                type="radio"
                name="format"
                value="json"
                checked={selectedFormat === 'json'}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                disabled={isDownloading}
              />
              <FileJson className={`w-6 h-6 ${selectedFormat === 'json' ? 'text-primary-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <div className="font-medium text-gray-900">JSON</div>
                <div className="text-sm text-gray-500">
                  Formato estruturado para APIs
                </div>
              </div>
            </label>
          </div>

          {/* Informações Adicionais */}
          <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-lg">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              💡 Dica
            </h4>
            <p className="text-sm text-blue-700">
              O template contém todos os campos necessários com a estrutura correta. 
              Preencha os dados e importe de volta para adicionar múltiplos registros de uma vez.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="btn btn-secondary"
            disabled={isDownloading}
          >
            Cancelar
          </button>
          <button
            onClick={handleDownload}
            className="btn btn-primary flex items-center gap-2"
            disabled={isDownloading}
          >
            {isDownloading ? (
              <>
                <div className="spinner w-4 h-4 border-2" />
                Baixando...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Download
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DownloadTemplateModal;