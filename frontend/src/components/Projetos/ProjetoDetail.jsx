import { useState, useEffect } from 'react';
import { FileText, ClipboardCheck, Package, Rocket, ChevronRight, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import Modal from '../common/Modal';
import PlanejamentoForm from '../Planejamento/PlanejamentoForm';
import PreparacaoForm from '../Preparacao/PreparacaoForm';
import ChecklistForm from '../Checklist/ChecklistForm';
import ImplantacaoForm from '../Implantacao/ImplantacaoForm';

export default function ProjetoDetail({ projeto, onClose, onRefresh }) {
  const [modulos, setModulos] = useState({
    planejamento: null,
    preparacao: null,
    checklist: null,
    implantacao: null
  });
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    loadModulos();
  }, [projeto.id]);

  const loadModulos = async () => {
    try {
      setLoading(true);
      const [planejamentoRes, preparacaoRes, checklistRes, implantacaoRes] = await Promise.all([
        api.get(`/planejamentos/projeto/${projeto.id}`).catch(() => ({ data: { data: null } })),
        api.get(`/preparacoes/projeto/${projeto.id}`).catch(() => ({ data: { data: null } })),
        api.get(`/checklists/projeto/${projeto.id}`).catch(() => ({ data: { data: null } })),
        api.get(`/implantacoes/projeto/${projeto.id}`).catch(() => ({ data: { data: null } }))
      ]);

      setModulos({
        planejamento: planejamentoRes.data.data,
        preparacao: preparacaoRes.data.data,
        checklist: checklistRes.data.data,
        implantacao: implantacaoRes.data.data
      });
    } catch (error) {
      console.error('Erro ao carregar módulos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModuloClick = (moduloType) => {
    setActiveModal(moduloType);
  };

  const handleModuloSubmit = async (moduloType, data) => {
    try {
      const endpoint = `/${moduloType}s`;
      const moduloData = { ...data, projeto_id: projeto.id };

      if (modulos[moduloType]) {
        await api.put(`${endpoint}/${modulos[moduloType].id}`, moduloData);
      } else {
        await api.post(endpoint, moduloData);
      }

      await loadModulos();
      await onRefresh();
      setActiveModal(null);
    } catch (error) {
      console.error(`Erro ao salvar ${moduloType}:`, error);
      throw error;
    }
  };

  const getModuloStatus = (modulo) => {
    if (!modulo) return { icon: Clock, color: 'text-gray-400', bg: 'bg-gray-100', label: 'Não iniciado' };
    
    if (modulo.aprovado) {
      return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Aprovado' };
    }
    
    return { icon: AlertCircle, color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Em andamento' };
  };

  const modulosConfig = [
    {
      id: 'planejamento',
      title: 'Planejamento',
      description: 'Defina objetivos, escopo e riscos do projeto',
      icon: FileText,
      color: 'blue',
      form: PlanejamentoForm
    },
    {
      id: 'preparacao',
      title: 'Preparação',
      description: 'Organize materiais, equipe e documentação',
      icon: Package,
      color: 'purple',
      form: PreparacaoForm
    },
    {
      id: 'checklist',
      title: 'Checklist Pré-Implantação',
      description: 'Baseado no POP 25.1 - Verificações BBTS',
      icon: ClipboardCheck,
      color: 'orange',
      form: ChecklistForm
    },
    {
      id: 'implantacao',
      title: 'Implantação',
      description: 'Registre a execução e resultados',
      icon: Rocket,
      color: 'green',
      form: ImplantacaoForm
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando módulos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Informações do Projeto */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{projeto.nome}</h2>
        {projeto.descricao && (
          <p className="text-gray-700 mb-4">{projeto.descricao}</p>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="text-gray-600">Status:</span>
            <span className="ml-2 font-medium capitalize">{projeto.status}</span>
          </div>
          <div>
            <span className="text-gray-600">Prioridade:</span>
            <span className="ml-2 font-medium capitalize">{projeto.prioridade}</span>
          </div>
          <div>
            <span className="text-gray-600">Responsável:</span>
            <span className="ml-2 font-medium">{projeto.responsavel_nome || '-'}</span>
          </div>
          <div>
            <span className="text-gray-600">Data Início:</span>
            <span className="ml-2 font-medium">
              {projeto.data_inicio ? new Date(projeto.data_inicio).toLocaleDateString('pt-BR') : '-'}
            </span>
          </div>
        </div>
      </div>

      {/* Módulos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {modulosConfig.map((config) => {
          const status = getModuloStatus(modulos[config.id]);
          const IconComponent = config.icon;
          const StatusIcon = status.icon;

          return (
            <button
              key={config.id}
              onClick={() => handleModuloClick(config.id)}
              className={`
                text-left p-6 rounded-lg border-2 transition-all
                hover:shadow-lg hover:scale-105 hover:border-${config.color}-400
                ${modulos[config.id] ? 'border-' + config.color + '-200 bg-' + config.color + '-50' : 'border-gray-200 bg-white'}
              `}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg bg-${config.color}-100`}>
                  <IconComponent className={`text-${config.color}-600`} size={24} />
                </div>
                <div className={`flex items-center gap-1 px-3 py-1 rounded-full ${status.bg}`}>
                  <StatusIcon className={status.color} size={16} />
                  <span className={`text-xs font-medium ${status.color}`}>{status.label}</span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2">{config.title}</h3>
              <p className="text-sm text-gray-600 mb-4">{config.description}</p>

              {modulos[config.id] && (
                <div className="text-xs text-gray-500 mb-2">
                  Última atualização: {new Date(modulos[config.id].updated_at).toLocaleString('pt-BR')}
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className={`text-sm font-medium text-${config.color}-600`}>
                  {modulos[config.id] ? 'Visualizar/Editar' : 'Iniciar'}
                </span>
                <ChevronRight className={`text-${config.color}-600`} size={20} />
              </div>
            </button>
          );
        })}
      </div>

      {/* Modais para cada módulo */}
      {modulosConfig.map((config) => {
        const FormComponent = config.form;
        return (
          <Modal
            key={`modal-${config.id}`}
            isOpen={activeModal === config.id}
            onClose={() => setActiveModal(null)}
            title={config.title}
            size="xl"
          >
            <FormComponent
              data={modulos[config.id]}
              projeto={projeto}
              onSubmit={(data) => handleModuloSubmit(config.id, data)}
              onCancel={() => setActiveModal(null)}
            />
          </Modal>
        );
      })}

      {/* Botão Fechar */}
      <div className="flex justify-end pt-4 border-t">
        <button
          onClick={onClose}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
        >
          Fechar
        </button>
      </div>
    </div>
  );
}