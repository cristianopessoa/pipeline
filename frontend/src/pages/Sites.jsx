import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Building2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import SiteForm from '../components/Sites/SiteForm';

export default function Sites() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [formMode, setFormMode] = useState('create');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await api.get('/sites');
      setSites(response.data.data || []);
    } catch (error) {
      console.error('Erro ao carregar sites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setSelectedSite(null);
    setFormMode('create');
    setIsFormOpen(true);
  };

  const handleEdit = (site) => {
    setSelectedSite(site);
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleDelete = (site) => {
    setSelectedSite(site);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/sites/${selectedSite.id}`);
      await loadData();
      setIsDeleteDialogOpen(false);
      setSelectedSite(null);
    } catch (error) {
      console.error('Erro ao excluir site:', error);
      alert('Erro ao excluir site');
    }
  };

  const handleSubmit = async (data) => {
    try {
      if (formMode === 'create') {
        await api.post('/sites', data);
      } else {
        await api.put(`/sites/${selectedSite.id}`, data);
      }
      await loadData();
      setIsFormOpen(false);
      setSelectedSite(null);
    } catch (error) {
      console.error('Erro ao salvar site:', error);
      throw error;
    }
  };

  const getTipoBadge = (tipo) => {
    if (tipo === 'core') {
      return <Badge variant="danger">CORE</Badge>;
    }
    return <Badge variant="info">NORMAL</Badge>;
  };

  const columns = [
    {
      key: 'nome',
      label: 'Nome do Site',
      render: (value, site) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          {site.sigla && (
            <div className="text-sm text-gray-500">Sigla: {site.sigla}</div>
          )}
        </div>
      )
    },
    {
      key: 'tipo_site',
      label: 'Tipo',
      render: (value) => getTipoBadge(value)
    },
    {
      key: 'qtd_switches',
      label: 'Equipamentos',
      render: (value, site) => (
        <div className="text-sm">
          {site.tipo_site === 'core' ? (
            <div>Core: {site.qtd_switch_core || 0}</div>
          ) : (
            <div>
              <div>Dist.: {site.qtd_switch_distribuicao || 2}</div>
              <div>Acesso: {site.qtd_switch_acesso || 2}</div>
            </div>
          )}
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => {
        const statusMap = {
          aguardando: { variant: 'warning', label: 'Aguardando' },
          em_andamento: { variant: 'primary', label: 'Em Andamento' },
          concluido: { variant: 'success', label: 'Concluído' },
          cancelado: { variant: 'danger', label: 'Cancelado' }
        };
        const config = statusMap[value] || { variant: 'secondary', label: value };
        return <Badge variant={config.variant}>{config.label}</Badge>;
      }
    }
  ];

  const actions = [
    {
      icon: Edit,
      label: 'Editar',
      onClick: handleEdit,
      className: 'text-yellow-600 hover:text-yellow-800'
    },
    {
      icon: Trash2,
      label: 'Excluir',
      onClick: handleDelete,
      className: 'text-red-600 hover:text-red-800'
    }
  ];

  // Calcular estatísticas (removido total de switches)

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Gestão de Sites</h1>
            <p className="text-gray-600 mt-1">
              Cadastro e gerenciamento de sites normais e core
            </p>
          </div>
          {isFormOpen ? (
            <button
              onClick={() => { setIsFormOpen(false); setSelectedSite(null); }}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <ArrowLeft size={20} />
              Voltar para lista
            </button>
          ) : (
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus size={20} />
              Novo Site
            </button>
          )}
        </div>
      </div>
      {isFormOpen ? (
        <div className="bg-white p-4 rounded-lg shadow">
          <SiteForm
            site={selectedSite}
            onSubmit={handleSubmit}
            onCancel={() => { setIsFormOpen(false); setSelectedSite(null); }}
          />
        </div>
      ) : (
        <>
          {/* Estatísticas */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Total de Sites</div>
              <div className="text-2xl font-bold text-gray-900">{sites.length}</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Sites Core</div>
              <div className="text-2xl font-bold text-red-600">
                {sites.filter(s => s.tipo_site === 'core').length}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="text-sm text-gray-600">Sites Normais</div>
              <div className="text-2xl font-bold text-blue-600">
                {sites.filter(s => s.tipo_site === 'normal').length}
              </div>
            </div>
          </div>

          <DataTable
            data={sites}
            columns={columns}
            actions={actions}
            loading={loading}
            emptyMessage="Nenhum site cadastrado"
          />
        </>
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedSite(null);
        }}
        onConfirm={confirmDelete}
        title="Excluir Site"
        message={`Tem certeza que deseja excluir o site "${selectedSite?.nome}"? Esta ação não pode ser desfeita.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
}