import React, { useState } from 'react';
import { Download, Upload, FileDown, Users, Building2, HardDrive, Trash2, CalendarDays } from 'lucide-react';
import DownloadTemplateModal from '../components/ImportExport/DownloadTemplateModal';
import ImportModal from '../components/ImportExport/ImportModal';
import { importExportService } from '../services/api';
import toast from 'react-hot-toast';

/**
 * Página de Exemplo - Sistema Import/Export
 * 
 * Demonstra o uso completo do sistema de importação e exportação
 * para os 3 CRUDs principais: Usuários, Sites e Dispositivos
 */
const ImportExportExample = () => {
  // Estados dos modais
  const [downloadModal, setDownloadModal] = useState({ isOpen: false, model: '', label: '' });
  const [importModal, setImportModal] = useState({ isOpen: false, model: '', label: '' });

  // Funções para abrir modais
  const openDownloadModal = (model, label) => {
    setDownloadModal({ isOpen: true, model, label });
  };

  const openImportModal = (model, label) => {
    setImportModal({ isOpen: true, model, label });
  };

  const closeDownloadModal = () => {
    setDownloadModal({ isOpen: false, model: '', label: '' });
  };

  const closeImportModal = () => {
    setImportModal({ isOpen: false, model: '', label: '' });
  };

  // Handler de sucesso da importação
  const handleImportSuccess = (result) => {
    console.log('Importação bem-sucedida:', result);
    toast.success('Dados importados! Atualize a lista para ver as mudanças.', {
      icon: '🎉',
      duration: 4000,
    });
  };

  // Função para exportar dados
  const handleExport = async (model, label, format = 'csv') => {
    try {
      toast.loading(`Exportando ${label}...`, { id: 'export' });
      
      await importExportService.exportData(model, format);
      
      toast.success(`${label} exportados com sucesso!`, {
        id: 'export',
        icon: '✅',
      });
    } catch (error) {
      console.error('Erro ao exportar:', error);
      toast.error('Erro ao exportar dados', {
        id: 'export',
        icon: '❌',
      });
    }
  };

  // Configuração dos CRUDs
  const cruds = [
    {
      id: 'users',
      label: 'Usuários',
      description: 'Analistas V2MR que trabalham no projeto',
      icon: Users,
      color: 'blue',
      stats: {
        total: 18,
        ativos: 16,
      }
    },
    {
      id: 'agencias',
      label: 'Sites',
      description: 'Sites/Campus do projeto',
      icon: Building2,
      color: 'green',
      stats: {
        total: 223,
        concluidas: 45,
      }
    },
    {
      id: 'devices',
label: 'Dispositivos',
description: 'Dispositivos de rede para instalação',
      icon: HardDrive,
      color: 'purple',
      stats: {
        total: 450,
        estoque: 120,
      }
    },
    {
      id: 'disponibilidades',
      label: 'Disponibilidades',
      description: 'Janela de disponibilidade dos analistas (CSV/JSON)',
      icon: CalendarDays,
      color: 'orange',
      stats: {
        total: 0,
        registros: 0,
      }
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Sistema Import/Export
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                RedeMan - Gerenciamento de Migração Switches Huawei
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                ✓ Online
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Instruções */}
        <div className="card mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
              <Download className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">
                Como usar o sistema de Import/Export?
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
                <li>
                  <strong>Baixar Template:</strong> Clique em "Baixar Template" para obter um arquivo modelo com a estrutura correta
                </li>
                <li>
                  <strong>Preencher Dados:</strong> Edite o arquivo CSV ou JSON com seus dados
                </li>
                <li>
                  <strong>Validar:</strong> Use "Importar" para enviar o arquivo e ver o preview dos dados
                </li>
                <li>
                  <strong>Confirmar:</strong> Revise os dados e confirme a importação
                </li>
                <li>
                  <strong>Exportar:</strong> Use "Exportar" para baixar os dados existentes
                </li>
              </ol>
            </div>
          </div>
        </div>

        {/* Cards dos CRUDs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cruds.map((crud) => {
            const Icon = crud.icon;
            const colorClasses = {
              blue: 'bg-blue-100 text-blue-600',
              green: 'bg-green-100 text-green-600',
              purple: 'bg-purple-100 text-purple-600',
              orange: 'bg-orange-100 text-orange-600',
            };

            return (
              <div key={crud.id} className="card hover:shadow-lg transition-shadow">
                {/* Header do Card */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-lg ${colorClasses[crud.color]} flex items-center justify-center`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {crud.label}
                      </h3>
                      <p className="text-sm text-gray-500">
                        {crud.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="text-xs text-gray-500">Total</div>
                    <div className="text-xl font-bold text-gray-900">
                      {crud.stats.total}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500">
                      {crud.id === 'users' ? 'Ativos' : crud.id === 'agencias' ? 'Concluídas' : crud.id === 'devices' ? 'Estoque' : crud.id === 'disponibilidades' ? 'Registros' : '—'}
                    </div>
                    <div className="text-xl font-bold text-gray-900">
                      {crud.id === 'users' ? crud.stats.ativos : 
                       crud.id === 'agencias' ? crud.stats.concluidas : 
                       crud.id === 'devices' ? crud.stats.estoque :
                       crud.id === 'disponibilidades' ? crud.stats.registros : 0}
                    </div>
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="space-y-2">
                  <button
                    onClick={() => openDownloadModal(crud.id, crud.label)}
                    className="w-full btn btn-secondary flex items-center justify-center gap-2 text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Baixar Template
                  </button>

                  <button
                    onClick={() => openImportModal(crud.id, crud.label)}
                    className="w-full btn btn-primary flex items-center justify-center gap-2 text-sm"
                  >
                    <Upload className="w-4 h-4" />
                    Importar
                  </button>

                  <button
                    onClick={() => handleExport(crud.id, crud.label, 'csv')}
                    className="w-full btn btn-secondary flex items-center justify-center gap-2 text-sm"
                  >
                    <FileDown className="w-4 h-4" />
                    Exportar Dados
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Logs de Atividade (Exemplo) */}
        <div className="card mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            📋 Atividades Recentes
          </h3>
          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <div className="flex-1 text-sm">
                <span className="font-medium text-gray-900">Template de Usuários baixado</span>
                <span className="text-gray-500 ml-2">• há 2 minutos</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1 text-sm">
                <span className="font-medium text-gray-900">18 usuários importados com sucesso</span>
                <span className="text-gray-500 ml-2">• há 5 minutos</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
              <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1 text-sm">
                <span className="font-medium text-gray-900">Sites exportados (223 registros)</span>
                <span className="text-gray-500 ml-2">• há 10 minutos</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações administrativas */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Administração</h3>
                <p className="text-sm text-gray-500">Operações de manutenção da base</p>
              </div>
            </div>
            <button
              onClick={async () => {
                if (!confirm('Tem certeza que deseja limpar a base de dados? Esta ação é irreversível.')) return;
                try {
                  toast.loading('Limpando base...', { id: 'reset' });
                  const res = await importExportService.resetDatabase();
                  toast.success(res.message || 'Base limpa com sucesso!', { id: 'reset' });
                } catch (err) {
                  console.error(err);
                  toast.error('Erro ao limpar a base', { id: 'reset' });
                }
              }}
              className="btn btn-danger"
            >
              Limpar Base
            </button>
          </div>
        </div>
      </div>

      {/* Modais */}
  <DownloadTemplateModal
    isOpen={downloadModal.isOpen}
    onClose={closeDownloadModal}
    model={downloadModal.model}
    modelLabel={downloadModal.label}
  />

      <ImportModal
        isOpen={importModal.isOpen}
        onClose={closeImportModal}
        onSuccess={handleImportSuccess}
        model={importModal.model}
        modelLabel={importModal.label}
      />
    </div>
  );
};

export default ImportExportExample;
