import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Building2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import DataTable from '../components/common/DataTable';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import ActionButton from '../components/common/ActionButton';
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
      return <Badge variant="error">CORE</Badge>;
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
      key: 'qtd_devices',
      label: 'Equipamentos',
      render: (value, site) => (
        <div className="text-sm">
          {site.tipo_site === 'core' ? (
            <div>Core: {site.qtd_device_core || 0}</div>
          ) : (
            <div>
              <div>Dist.: {site.qtd_device_distribuicao || 2}</div>
              <div>Acesso: {site.qtd_device_acesso || 2}</div>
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

  // Calcular estatísticas (removido total de devices)

  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto">
        <div className="page-header">
          <div className="page-header-title">
            <Building2 className="page-header-icon" />
            <h1 className="page-header-text">Gestão de Sites</h1>
          </div>
          <p className="page-header-description">Cadastro e gerenciamento de sites normais e core</p>
        </div>
        {isFormOpen ? (
          <div className="card">
            <div className="control-panel mb-6">
              <div className="flex justify-end">
                <button
                  onClick={() => { setIsFormOpen(false); setSelectedSite(null); }}
                  className="btn btn-secondary flex items-center gap-2"
                >
                  <ArrowLeft size={20} />
                  Voltar para lista
                </button>
              </div>
            </div>
            <SiteForm
              site={selectedSite}
              onSubmit={handleSubmit}
              onCancel={() => { setIsFormOpen(false); setSelectedSite(null); }}
            />
          </div>
        ) : (
          <>
            {/* Estatísticas */}
            <div className="stats-panel mb-6">
              <div className="stats-container">
                <div className="stat-item">
                  <div className="stat-value">{sites.length}</div>
                  <div className="stat-label">Total de Sites</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value text-red-600">
                    {sites.filter(s => s.tipo_site === 'core').length}
                  </div>
                  <div className="stat-label">Sites Core</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value text-primary-600">
                    {sites.filter(s => s.tipo_site === 'normal').length}
                  </div>
                  <div className="stat-label">Sites Normais</div>
                </div>
              </div>
              <div className="action-buttons">
                <button
                  onClick={handleCreate}
                  className="btn btn-primary btn-icon"
                  title="Novo Site"
                >
                  <Plus className="w-4 h-4" />
                  <span>Novo</span>
                </button>
              </div>
            </div>
  
            <DataTable
              data={sites}
              columns={columns}
              loading={loading}
              rowActions={(site) => [
                <ActionButton
                  key="edit"
                  icon={<Edit size={14} />}
                  onClick={() => handleEdit(site)}
                  variant="secondary"
                  title="Editar site"
                />,
                <ActionButton
                  key="delete"
                  icon={<Trash2 size={14} />}
                  onClick={() => handleDelete(site)}
                  variant="danger"
                  title="Excluir site"
                />
              ]}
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
    </div>
  );
}
