import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Building2 } from 'lucide-react';
import { POP_STEPS, nextStepFromTasks, progressFromTasks, computeSiteStatusFromProgress } from '../services/popSteps';
import api from '../services/api';

export default function Workflow() {
  const [sites, setSites] = useState([]);
  const [tarefas, setTarefas] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [analystFilter, setAnalystFilter] = useState('todos');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [sitesRes, tarefasRes, usersRes] = await Promise.all([
          api.get('/sites'),
          api.get('/tarefas'),
          api.get('/users'),
        ]);
        setSites(sitesRes.data?.data || []);
        setTarefas(tarefasRes.data?.data || []);
        setUsers(usersRes.data?.data || []);
      } catch (err) {
        console.error('Erro ao carregar sites:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const tarefasPorSite = useMemo(() => {
    const map = new Map();
    for (const t of tarefas) {
      const key = String(t.site_id);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(t);
    }
    return map;
  }, [tarefas]);

  const filtered = sites.filter((s) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch = !q || (
      (s.sigla && String(s.sigla).toLowerCase().includes(q)) ||
      (s.codigo && String(s.codigo).toLowerCase().includes(q)) ||
      (s.nome && String(s.nome).toLowerCase().includes(q))
    );

    const matchesStatus = statusFilter === 'todos' || (s.status && s.status.toLowerCase().includes(statusFilter.toLowerCase()));

    const siteTasks = tarefasPorSite.get(String(s.id)) || [];
    const matchesAnalyst = analystFilter === 'todos' || siteTasks.some(t => String(t.analista_id) === String(analystFilter));

    return matchesSearch && matchesStatus && matchesAnalyst;
  });

  const getSiteProgress = (siteId) => {
    const siteTasks = tarefasPorSite.get(String(siteId)) || [];
    return progressFromTasks(siteTasks);
  };

  const getMainAnalyst = (siteId) => {
    const siteTasks = tarefasPorSite.get(String(siteId)) || [];
    if (siteTasks.length === 0) return null;
    const sorted = [...siteTasks].sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0));
    const t = sorted[0];
    return { id: t.analista_id, nome: t.analista_nome };
  };

  const getPhase = (siteId) => {
    const { pct } = getSiteProgress(siteId);
    return computeSiteStatusFromProgress(pct);
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Fluxo de Migração</h1>
        <p className="text-gray-600 mt-1">Selecione um Site/Agência para acompanhar fases e etapas (POP 25.1)</p>
      </div>

      <div className="mb-4 bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Buscar site</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Sigla, código ou nome"
                className="pl-10 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos os Status</option>
              <option value="planejamento">Planejamento</option>
              <option value="andamento">Em Andamento</option>
              <option value="concluido">Concluído</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Analista</label>
            <select
              value={analystFilter}
              onChange={(e) => setAnalystFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos os Analistas</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.nome}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {loading && <div className="text-gray-600">Carregando sites...</div>}
        {!loading && filtered.length === 0 && (
          <div className="text-gray-600">Nenhum site encontrado</div>
        )}
        {!loading && filtered.map((site) => {
          const siteTasks = tarefasPorSite.get(String(site.id)) || [];
          const progress = getSiteProgress(site.id);
          const mainAnalyst = getMainAnalyst(site.id);
          const phase = getPhase(site.id);
          const next = nextStepFromTasks(siteTasks);
          return (
            <div key={site.id} className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow text-left border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Building2 className="text-gray-500" size={18} />
                  <h3 className="text-lg font-semibold text-gray-900">{site.sigla || site.codigo} - {site.nome}</h3>
                </div>
                <span className={
                  `px-2 py-1 text-xs rounded ${
                    phase === 'Em Andamento' ? 'bg-yellow-100 text-yellow-800' :
                    phase === 'Concluído' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`
                }>{phase}</span>
              </div>

              <div className="text-sm text-gray-700 space-y-1">
                <p><strong>Analista:</strong> {mainAnalyst?.nome || '—'}</p>
                <p><strong>Fase:</strong> {phase}</p>
                <p><strong>Progresso:</strong></p>
                <div className="w-full h-2 bg-gray-200 rounded">
                  <div className="h-2 bg-blue-600 rounded" style={{ width: `${progress.pct}%` }} />
                </div>
                <p><strong>Tarefas:</strong> {progress.done}/{progress.total} concluídas</p>
                <p><strong>Próxima:</strong> {progress.done < progress.total ? `Etapa ${next.index + 1} - ${next.step?.nome}` : 'Concluído'}</p>
              </div>

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => navigate(`/workflow/${site.id}`)}
                  className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Ver Projeto
                </button>
                <button
                  onClick={() => navigate(`/tarefas?siteId=${site.id}&novo=1&pop_step=${encodeURIComponent(next.step?.slug || '')}`)}
                  className="px-3 py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
                >
                  + Nova Tarefa
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}