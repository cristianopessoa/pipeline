import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Play, Pause, Square, MessageSquare, Clock, User, Filter, Search, Edit, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { POP_STEPS, progressFromTasks } from '../services/popSteps';
import DataTable from '../components/common/DataTable';
import ActionButton from '../components/common/ActionButton';
import Badge from '../components/common/Badge';
import TarefaForm from '../components/Tarefas/TarefaForm';
import TarefaTimer from '../components/Tarefas/TarefaTimer';
import TarefaComentarios from '../components/Tarefas/TarefaComentarios';

export default function Tarefas() {
  const location = useLocation();
  const [tarefas, setTarefas] = useState([]);
  const [users, setUsers] = useState([]);
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTarefa, setSelectedTarefa] = useState(null);
  const [formMode, setFormMode] = useState('create');
  const [filtroStatus, setFiltroStatus] = useState('todas');
  const [filtroAnalista, setFiltroAnalista] = useState('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroSiteId, setFiltroSiteId] = useState(null);
  const [sortBy, setSortBy] = useState('data_inicio');
  const [sortDir, setSortDir] = useState('desc');
  const [tarefaAtiva, setTarefaAtiva] = useState(null);
  const [isComentariosOpen, setIsComentariosOpen] = useState(false);
  const [tarefaParaComentarios, setTarefaParaComentarios] = useState(null);
  const [etapaSelecionada, setEtapaSelecionada] = useState(null);
  const [popStepSlug, setPopStepSlug] = useState(null);

  // Redesenho: apenas dois cards iniciais (Preparação e Migração)
  const etapas = [
    { key: 'preparacao', title: 'Preparação', subtitle: 'Planejamento e insumos' },
    { key: 'migracao', title: 'Migração', subtitle: 'Execução e validação' }
  ];

  useEffect(() => {
    loadData();
    // Verificar se há tarefa ativa a cada 30 segundos
    const interval = setInterval(checkTarefaAtiva, 30000);
    return () => clearInterval(interval);
  }, []);

  // Carrega filtros iniciais via query string (siteId, tipo)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tipo = params.get('tipo');
    const siteId = params.get('siteId');
    const novo = params.get('novo');
    const popStep = params.get('pop_step');
    if (tipo) setEtapaSelecionada(tipo);
    if (siteId) setFiltroSiteId(siteId);
    if (popStep) setPopStepSlug(popStep);
    if (novo === '1') {
      // Aguarda pequeno tempo para garantir que sites/users carregaram
      setTimeout(() => handleCreate(), 150);
    }
  }, [location.search]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tarefasRes, usersRes, sitesRes] = await Promise.all([
        api.get('/tarefas'),
        api.get('/users'),
        api.get('/sites')
      ]);
      setTarefas(tarefasRes.data.data || []);
      setUsers(usersRes.data.data || []);
      setSites(sitesRes.data.data || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkTarefaAtiva = async () => {
    try {
      const response = await api.get('/tarefas/ativas');
      const ativas = response.data.data || [];
      if (ativas.length > 0) {
        setTarefaAtiva(ativas[0]);
      } else {
        setTarefaAtiva(null);
      }
    } catch (error) {
      console.error('Erro ao verificar tarefa ativa:', error);
    }
  };

  const handleCreate = () => {
    // Ao criar nova tarefa a partir da etapa, definir o tipo conforme etapaSelecionada
    const tarefaInicial = etapaSelecionada 
      ? { 
          tipo: etapaSelecionada, 
          site_id: filtroSiteId ? Number(filtroSiteId) : undefined,
          dados_tarefa: popStepSlug ? { pop_step: popStepSlug } : undefined
        } 
      : (filtroSiteId 
        ? { 
            site_id: Number(filtroSiteId),
            dados_tarefa: popStepSlug ? { pop_step: popStepSlug } : undefined
          } 
        : (popStepSlug ? { dados_tarefa: { pop_step: popStepSlug } } : null));
    setSelectedTarefa(tarefaInicial);
    setFormMode('create');
    setIsFormOpen(true);
  };

  const handleEdit = (tarefa) => {
    setSelectedTarefa(tarefa);
    setFormMode('edit');
    setIsFormOpen(true);
  };

  const handleTimerAction = async (tarefa, action, motivo = '') => {
    try {
      let endpoint = `/tarefas/${tarefa.id}/time-logs/${action}`;

      if (action === 'pause') {
        await api.post(endpoint, {
          analista_id: tarefa.analista_id,
          analista_nome: tarefa.analista_nome,
          motivo: motivo
        });
      } else if (action === 'start') {
        await api.post(endpoint, {
          analista_id: tarefa.analista_id,
          analista_nome: tarefa.analista_nome
        });
      } else if (action === 'stop') {
        await api.post(endpoint, {
          analista_id: tarefa.analista_id,
          analista_nome: tarefa.analista_nome,
          concluir: false
        });
      }

      await loadData();
      await checkTarefaAtiva();
    } catch (error) {
      console.error('Erro na ação do timer:', error);
      alert('Erro ao executar ação do timer');
    }
  };

  const handleSubmit = async (data, options = {}) => {
    try {
      let saved;
      if (formMode === 'create') {
        const res = await api.post('/tarefas', data);
        saved = res.data?.data || null;
      } else {
        const res = await api.put(`/tarefas/${selectedTarefa.id}`, data);
        saved = res.data?.data || null;
      }

      // Envia anexos via multipart após salvar
      try {
        const tarefaId = saved?.id || (formMode === 'edit' ? selectedTarefa?.id : null);
        if (tarefaId) {
          const rawAttachments = typeof data.checklist_attachments === 'string'
            ? JSON.parse(data.checklist_attachments)
            : (data.checklist_attachments || {});

          const dataURLToBlob = (dataUrl) => {
            const [header, base64] = dataUrl.split(',');
            const mimeMatch = header.match(/data:(.*?);base64/);
            const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
            const byteChars = atob(base64);
            const byteNumbers = new Array(byteChars.length);
            for (let i = 0; i < byteChars.length; i++) byteNumbers[i] = byteChars.charCodeAt(i);
            const byteArray = new Uint8Array(byteNumbers);
            return new Blob([byteArray], { type: mime });
          };

          const uploads = [];
          for (const key of Object.keys(rawAttachments || {})) {
            const items = rawAttachments[key] || [];
            for (const item of items) {
              if (item?.dataUrl) {
                const blob = dataURLToBlob(item.dataUrl);
                const formDataUpload = new FormData();
                formDataUpload.append('file', blob, item.name || 'anexo');
                if (data.analista_id) formDataUpload.append('user_id', data.analista_id);
                if (data.analista_nome) formDataUpload.append('user_nome', data.analista_nome);
                formDataUpload.append('nome', item.name || 'anexo');
                uploads.push(api.post(`/tarefas/${tarefaId}/anexos/upload`, formDataUpload, { headers: { 'Content-Type': 'multipart/form-data' } }));
              }
            }
          }
          if (uploads.length > 0) await Promise.all(uploads);
        }
      } catch (uploadErr) {
        console.error('Falha ao enviar anexos:', uploadErr);
      }
      await loadData();
      if (options.continueNext) {
        // Mantém o formulário aberto e prepara próxima tarefa com mesma fase
        setSelectedTarefa(etapaSelecionada ? { fase: etapaSelecionada } : {});
        setIsFormOpen(true);
      } else {
        setIsFormOpen(false);
        setSelectedTarefa(null);
      }
    } catch (error) {
      console.error('Erro ao salvar tarefa:', error);
      throw error;
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pendente: { variant: 'secondary', label: 'Pendente' },
      em_andamento: { variant: 'primary', label: 'Em Andamento' },
      pausada: { variant: 'warning', label: 'Pausada' },
      concluida: { variant: 'success', label: 'Concluída' },
      cancelada: { variant: 'danger', label: 'Cancelada' }
    };
    const config = statusMap[status] || { variant: 'default', label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getPrioridadeBadge = (prioridade) => {
    const prioridadeMap = {
      baixa: { variant: 'secondary', label: 'Baixa' },
      media: { variant: 'info', label: 'Média' },
      alta: { variant: 'warning', label: 'Alta' },
      critica: { variant: 'danger', label: 'Crítica' }
    };
    const config = prioridadeMap[prioridade] || { variant: 'default', label: prioridade };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const getTipoBadge = (tipo) => {
    const tipoMap = {
      preparacao: { variant: 'info', label: 'Preparação' },
      migracao: { variant: 'primary', label: 'Migração' },
      implementacao: { variant: 'success', label: 'Implementação' },
      manutencao: { variant: 'warning', label: 'Manutenção' }
    };
    const config = tipoMap[tipo] || { variant: 'default', label: tipo };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatarTempo = (minutos) => {
    if (!minutos) return '0h 0min';
    const horas = Math.floor(minutos / 60);
    const mins = minutos % 60;
    return `${horas}h ${mins}min`;
  };

  // Filtrar tarefas
  const tarefasFiltradas = tarefas.filter(tarefa => {
    const matchStatus = filtroStatus === 'todas' || tarefa.status === filtroStatus;
    const matchAnalista = filtroAnalista === 'todos' || tarefa.analista_id == filtroAnalista;
    // Filtrar por tipo quando uma etapa é selecionada (preparação/migração)
    const matchEtapa = !etapaSelecionada || tarefa.tipo === etapaSelecionada;
    const matchSite = !filtroSiteId || String(tarefa.site_id) === String(filtroSiteId);
    const matchSearch = !searchTerm ||
      tarefa.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tarefa.descricao?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tarefa.site_nome?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchStatus && matchAnalista && matchEtapa && matchSite && matchSearch;
  });

  // Ordenação das tarefas filtradas
  const tarefasOrdenadas = [...tarefasFiltradas].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    const getValue = (t) => {
      switch (sortBy) {
        case 'data_inicio':
          return t.data_inicio ? new Date(t.data_inicio).getTime() : 0;
        case 'tempo_total_minutos':
          return Number(t.tempo_total_minutos || 0);
        case 'analista_nome':
          return (t.analista_nome || '').toLowerCase();
        default:
          return t.data_inicio ? new Date(t.data_inicio).getTime() : 0;
      }
    };
    const va = getValue(a);
    const vb = getValue(b);
    if (typeof va === 'string' && typeof vb === 'string') {
      return va.localeCompare(vb) * dir;
    }
    if (va < vb) return -1 * dir;
    if (va > vb) return 1 * dir;
    return 0;
  });

  const columnsPadrao = [
    {
      key: 'nome',
      label: 'Nome da Tarefa',
      render: (value, tarefa) => (
        <div>
          <div className="font-medium text-gray-900">{value}</div>
          {tarefa.site_nome && (
            <div className="text-sm text-gray-500">Site: {tarefa.site_nome}</div>
          )}
        </div>
      )
    },
    {
      key: 'tipo',
      label: 'Tipo',
      render: (value) => getTipoBadge(value)
    },
    {
      key: 'dados_tarefa.pop_step',
      label: 'Etapa POP',
      render: (_value, tarefa) => {
        const slug = tarefa?.dados_tarefa?.pop_step;
        const idx = POP_STEPS.findIndex(s => s.slug === slug);
        const step = idx >= 0 ? POP_STEPS[idx] : null;
        return <span className="text-gray-800">{step ? `Etapa ${idx + 1} (${step.nome})` : '-'}</span>;
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => getStatusBadge(value)
    },
    {
      key: 'prioridade',
      label: 'Prioridade',
      render: (value) => getPrioridadeBadge(value)
    },
    {
      key: 'analista_nome',
      label: 'Analista',
      render: (value) => (
        <div className="flex items-center gap-2">
          <User size={16} className="text-gray-400" />
          <span>{value || 'Não atribuído'}</span>
        </div>
      )
    },
    {
      key: 'tempo_total_minutos',
      label: 'Tempo Trabalhado',
      render: (value) => (
        <div className="flex items-center gap-1">
          <Clock size={16} className="text-gray-400" />
          <span>{formatarTempo(value)}</span>
        </div>
      )
    },
    {
      key: 'data_inicio',
      label: 'Data Início',
      render: (value) => value ? new Date(value).toLocaleDateString('pt-BR') : '-'
    }
  ];

  // Colunas específicas para a listagem por etapa: sigla do site, nome do site, data de realização, status
  const columnsEtapa = [
    {
      key: 'site_sigla',
      label: 'Sigla do Site',
      render: (_value, tarefa) => {
        const site = sites.find(s => String(s.id) === String(tarefa.site_id));
        const sigla = site?.sigla || site?.codigo || '-';
        return <span className="font-medium text-gray-900">{sigla}</span>;
      }
    },
    {
      key: 'site_nome',
      label: 'Nome do Site',
      render: (value) => <span className="text-gray-800">{value || '-'}</span>
    },
    {
      key: 'data_realizacao',
      label: 'Data da Realização',
      render: (_value, tarefa) => {
        const dt = tarefa.data_realizacao || tarefa.data_inicio || tarefa.updated_at || tarefa.created_at;
        return dt ? new Date(dt).toLocaleDateString('pt-BR') : '-';
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => getStatusBadge(value)
    }
  ];

  // Layout em cartões (estilo checklist de Migração) para qualquer etapa selecionada
  const renderEtapaCards = () => {
    if (loading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="card animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-24 mb-2" />
              <div className="h-5 bg-gray-200 rounded w-48 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-32 mb-4" />
              <div className="h-8 bg-gray-200 rounded w-full" />
            </div>
          ))}
        </div>
      );
    }

    if (!tarefasOrdenadas || tarefasOrdenadas.length === 0) {
      return (
        <div className="text-center card p-8">
          <div className="text-xl font-semibold text-gray-900 mb-2">Nenhuma tarefa encontrada</div>
          <div className="text-gray-600 mb-4">Ajuste os filtros ou crie uma nova tarefa.</div>
          <button
            onClick={handleCreate}
            className="btn btn-primary inline-flex items-center gap-2"
          >
            <Plus size={18} /> Nova Tarefa
          </button>
        </div>
      );
    }
    // Agrupar por site e mostrar barra de progresso por grupo
    const gruposPorSite = tarefasOrdenadas.reduce((acc, tarefa) => {
      const key = String(tarefa.site_id || 'sem-site');
      acc[key] = acc[key] || [];
      acc[key].push(tarefa);
      return acc;
    }, {});

    return (
      <div className="space-y-6">
        {Object.entries(gruposPorSite).map(([siteKey, tarefasDoSite]) => {
          const site = sites.find(s => String(s.id) === String(siteKey));
          const sigla = site?.sigla || site?.codigo || '-';
          const nomeSite = site?.nome || tarefasDoSite[0]?.site_nome || '-';
          const progresso = progressFromTasks(tarefasDoSite);

          return (
            <div key={siteKey} className="card">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="text-xs text-gray-500">{sigla}</div>
                  <div className="text-lg font-semibold text-gray-900">{nomeSite}</div>
                </div>
                <div className="w-48">
                  <div className="text-xs text-gray-600 mb-1">Progresso POP</div>
                  <div className="w-full h-2 bg-gray-200 rounded">
                    <div className="h-2 bg-primary-500 rounded" style={{ width: `${progresso.pct}%` }} />
                  </div>
                  <div className="text-xs text-gray-500 mt-1">{progresso.done}/{progresso.total} ({progresso.pct}%)</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {tarefasDoSite.map((tarefa) => {
                  const isAtiva = tarefaAtiva?.id === tarefa.id;
                  let popSlug = null;
                  try {
                    if (typeof tarefa.dados_tarefa === 'string') {
                      popSlug = JSON.parse(tarefa.dados_tarefa || '{}')?.pop_step || null;
                    } else {
                      popSlug = tarefa?.dados_tarefa?.pop_step || null;
                    }
                  } catch (_e) {
                    popSlug = tarefa?.dados_tarefa?.pop_step || null;
                  }
                  const popIdx = POP_STEPS.findIndex(s => s.slug === popSlug);
                  const popStep = popIdx >= 0 ? POP_STEPS[popIdx] : null;

                  return (
                    <div key={tarefa.id} className="card">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-xs text-gray-500">{sigla}</div>
                          <div className="text-lg font-semibold text-gray-900">{tarefa.site_nome || nomeSite}</div>
                          <div className="mt-1 flex items-center gap-2">
                            {getTipoBadge(tarefa.tipo)}
                            {getStatusBadge(tarefa.status)}
                            {popStep && (
                              <Badge variant="secondary">Etapa {popIdx + 1} ({popStep.nome})</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-gray-500">Analista</div>
                          <div className="inline-flex items-center gap-2">
                            <User size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-800">{tarefa.analista_nome || 'Não atribuído'}</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                        <Clock size={16} className="text-gray-400" />
                        <span>Tempo: {formatarTempo(tarefa.tempo_total_minutos)}</span>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        {tarefa.status !== 'concluida' && tarefa.status !== 'cancelada' && (
                          <button
                            onClick={() => handleTimerAction(tarefa, isAtiva ? 'pause' : 'start')}
                            className={`btn ${isAtiva ? 'btn-warning' : 'btn-success'} inline-flex items-center gap-1`}
                            title={isAtiva ? 'Pausar timer' : 'Iniciar timer'}
                          >
                            {isAtiva ? <Pause size={16} /> : <Play size={16} />}
                            <span className="text-sm">{isAtiva ? 'Pausar' : 'Iniciar'}</span>
                          </button>
                        )}

                        {(tarefa.status === 'em_andamento' || tarefa.status === 'pausada') && (
                          <button
                            onClick={() => handleTimerAction(tarefa, 'stop')}
                            className="btn btn-danger inline-flex items-center gap-1"
                            title="Parar timer e registrar tempo"
                          >
                            <Square size={16} />
                            <span className="text-sm">Parar</span>
                          </button>
                        )}

                        <button
                          onClick={() => { setTarefaParaComentarios(tarefa); setIsComentariosOpen(true); }}
                          className="btn btn-secondary inline-flex items-center gap-1"
                          title="Ver comentários da tarefa"
                        >
                          <MessageSquare size={16} />
                          <span className="text-sm">Comentários</span>
                        </button>

                        <button
                          onClick={() => handleEdit(tarefa)}
                          className="btn btn-secondary inline-flex items-center gap-1"
                          title="Editar tarefa"
                        >
                          <Edit size={16} />
                          <span className="text-sm">Editar</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };



  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto">
        <div className="page-header">
          <div className="page-header-title">
            <CheckSquare className="page-header-icon" />
            <h1 className="page-header-text">Sistema de Tarefas</h1>
          </div>
          <p className="page-header-description">Gerencie tarefas de migração e implantação com controle de tempo</p>
        </div>
  
        {isFormOpen || isComentariosOpen ? (
          <div className="control-panel mb-6">
            <div className="flex justify-end">
              <button
                onClick={() => { setIsFormOpen(false); setIsComentariosOpen(false); setSelectedTarefa(null); setTarefaParaComentarios(null); }}
                className="btn btn-secondary flex items-center gap-2"
              >
                <ArrowLeft size={20} />
                Voltar
              </button>
            </div>
          </div>
        ) : etapaSelecionada ? (
          <div className="control-panel mb-6">
            <div className="flex justify-end items-center gap-2">
              <button
                onClick={() => setEtapaSelecionada(null)}
                className="btn btn-secondary"
              >
                Etapas
              </button>
              <button
                onClick={handleCreate}
                className="btn btn-primary flex items-center gap-2"
              >
                <Plus size={20} />
                Nova Tarefa
              </button>
            </div>
          </div>
        ) : null}

      {/* Seleção de Etapas por Cards */}
      {!etapaSelecionada && !isFormOpen && !isComentariosOpen && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {etapas.map((e) => (
            <button
              key={e.key}
              onClick={() => setEtapaSelecionada(e.key)}
              className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 text-left"
            >
              <div className="flex items-start">
                <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600 group-hover:bg-primary-100">
                  <CheckSquare className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">{e.title}</div>
                  <div className="text-sm text-gray-600 mb-3">{e.subtitle}</div>
                  <div className="text-sm text-gray-500">Selecionar etapa</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Tarefa Ativa (se houver) */}
      {etapaSelecionada && tarefaAtiva && (
        <div className="info-panel mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Play className="text-green-600" size={20} />
                <span className="font-medium text-primary-800">Tarefa em Andamento:</span>
              </div>
              <span className="text-primary-800">{tarefaAtiva.nome}</span>
              <Badge variant="primary">{tarefaAtiva.analista_nome}</Badge>
            </div>
            <TarefaTimer tarefa={tarefaAtiva} />
          </div>
        </div>
      )}

      {/* Filtros */}
      {etapaSelecionada && !isFormOpen && !isComentariosOpen && (
      <div className="control-panel mb-6">
        <div className="control-panel-grid">
          <div className="form-group">
            <label className="form-label">
              <Search className="form-label-icon" />
              Buscar
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder="Nome, descrição ou site..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input pl-10"
              />
            </div>
          </div>
  
          <div className="form-group">
            <label className="form-label">
              <Filter className="form-label-icon" />
              Status
            </label>
            <select
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
              className="input"
            >
              <option value="todas">Todos os Status</option>
              <option value="pendente">Pendente</option>
              <option value="em_andamento">Em Andamento</option>
              <option value="pausada">Pausada</option>
              <option value="concluida">Concluída</option>
              <option value="cancelada">Cancelada</option>
            </select>
          </div>
  
          <div className="form-group">
            <label className="form-label">
              <User className="form-label-icon" />
              Analista
            </label>
            <select
              value={filtroAnalista}
              onChange={(e) => setFiltroAnalista(e.target.value)}
              className="input"
            >
              <option value="todos">Todos os Analistas</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>{user.nome}</option>
              ))}
            </select>
          </div>
  
          {/* Ordenação */}
          <div className="form-group">
            <label className="form-label">Ordenação</label>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="input"
              >
                <option value="data_inicio">Data de início</option>
                <option value="tempo_total_minutos">Tempo trabalhado</option>
                <option value="analista_nome">Analista</option>
              </select>
              <select
                value={sortDir}
                onChange={(e) => setSortDir(e.target.value)}
                className="input"
              >
                <option value="desc">Descendente</option>
                <option value="asc">Ascendente</option>
              </select>
            </div>
          </div>
  
          <div className="form-group flex items-end">
            <button
              onClick={() => {
                setFiltroStatus('todas');
                setFiltroAnalista('todos');
                setSearchTerm('');
                setSortBy('data_inicio');
                setSortDir('desc');
              }}
              className="btn btn-secondary"
            >
              Limpar Filtros
            </button>
          </div>
        </div>
      </div>
      )}

      {/* Estatísticas removidas conforme solicitação. Será exibido em dashboard específico. */}

      {etapaSelecionada && !isFormOpen && !isComentariosOpen && (
        etapaSelecionada === 'preparacao' ? (
          <div>
            <div className="page-header mb-6">
              <div className="page-header-title">
                <div className="text-sm text-gray-600">Planejamento</div>
                <div className="text-xl font-semibold text-gray-900">Listagem por cartões (layout de Migrações)</div>
              </div>
            </div>
            <div className="control-panel mb-6">
              <div className="flex justify-start">
                <button
                  onClick={handleCreate}
                  className="btn btn-primary btn-icon inline-flex items-center gap-2"
                  title="Nova Tarefa"
                >
                  <Plus size={18} />
                  <span>Nova Tarefa</span>
                </button>
              </div>
            </div>
            {renderEtapaCards()}
          </div>
        ) : (
          <div>
            <div className="page-header mb-6">
              <div className="page-header-title">
                <div className="text-sm text-gray-600">Migração</div>
                <div className="text-xl font-semibold text-gray-900">Listagem por cartões (layout de Migrações)</div>
              </div>
            </div>
            <div className="control-panel mb-6">
              <div className="flex justify-start">
                <button
                  onClick={handleCreate}
                  className="btn btn-primary btn-icon inline-flex items-center gap-2"
                  title="Nova Tarefa"
                >
                  <Plus size={18} />
                  <span>Nova Tarefa</span>
                </button>
              </div>
            </div>
            {renderEtapaCards()}
          </div>
        )
      )}

      {isFormOpen && (
        <div className="card">
          <TarefaForm
            tarefa={selectedTarefa}
            users={users}
            sites={sites}
            onSubmit={handleSubmit}
            onCancel={() => { setIsFormOpen(false); setSelectedTarefa(null); }}
          />
        </div>
      )}
  
      {isComentariosOpen && tarefaParaComentarios && (
        <div className="card mt-6">
          <TarefaComentarios
            tarefa={tarefaParaComentarios}
            users={users}
            onClose={() => { setIsComentariosOpen(false); setTarefaParaComentarios(null); }}
          />
        </div>
      )}
      </div>
    </div>
  );
}
