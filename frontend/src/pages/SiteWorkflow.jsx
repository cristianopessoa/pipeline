import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, GitBranch, Plus } from 'lucide-react';
import api from '../services/api';
import { POP_STEPS, progressFromTasks, nextStepFromTasks, computeSiteStatusFromProgress } from '../services/popSteps';

// Deriva tipo da etapa com base na posição (ajuste conforme necessário)
const stepTipo = (index) => (index < 10 ? 'preparacao' : 'migracao');

export default function SiteWorkflow() {
  const { siteId } = useParams();
  const navigate = useNavigate();
  const [site, setSite] = useState(null);
  const [tarefas, setTarefas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [sitesRes, tarefasRes] = await Promise.all([
          api.get('/sites'),
          api.get('/tarefas'),
        ]);
        const allSites = sitesRes.data?.data || [];
        setSite(allSites.find((s) => String(s.id) === String(siteId)) || null);
        setTarefas(tarefasRes.data?.data || []);
      } catch (err) {
        console.error('Erro ao carregar dados do workflow:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [siteId]);

  const tarefasDoSite = useMemo(
    () => tarefas.filter((t) => String(t.site_id) === String(siteId)),
    [tarefas, siteId]
  );

  const progresso = useMemo(() => progressFromTasks(tarefasDoSite), [tarefasDoSite]);
  const faseSite = useMemo(() => computeSiteStatusFromProgress(progresso.pct), [progresso]);
  const proxima = useMemo(() => nextStepFromTasks(tarefasDoSite), [tarefasDoSite]);

  const criarTarefaParaEtapa = (index, step) => {
    const tipo = stepTipo(index);
    navigate(`/tarefas?siteId=${siteId}&tipo=${tipo}&novo=1&pop_step=${encodeURIComponent(step.slug)}`);
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fluxo por Site</h1>
          <p className="text-gray-600 mt-1">Acompanhe fases e crie tarefas das etapas do POP 25.1</p>
        </div>
        <button
          onClick={() => navigate('/workflow')}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <ArrowLeft size={20} />
          Voltar
        </button>
      </div>

      {loading && <div className="text-gray-600">Carregando informações...</div>}
      {!loading && !site && (
        <div className="text-gray-600">Site não encontrado</div>
      )}

      {!loading && site && (
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600">Site</div>
                <div className="text-xl font-semibold text-gray-900">{site.sigla || site.codigo} — {site.nome}</div>
                <div className="text-sm text-gray-500 mt-1">Status: {faseSite}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Progresso</div>
                <div className="flex items-center gap-2 text-gray-900">
                  <CheckCircle className="text-green-600" size={18} />
                  <span className="font-medium">{progresso.done}/{progresso.total}</span>
                </div>
                <div className="mt-2 w-64 h-2 bg-gray-200 rounded">
                  <div
                    className="h-2 bg-green-500 rounded"
                    style={{ width: `${progresso.pct}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => navigate(`/tarefas?siteId=${siteId}&tipo=preparacao&novo=1`)}
                className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                <GitBranch size={18} /> Abrir tarefas de Preparação
              </button>
              <button
                onClick={() => navigate(`/tarefas?siteId=${siteId}&tipo=migracao&novo=1`)}
                className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                <Clock size={18} /> Abrir tarefas de Migração
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {POP_STEPS.map((step, idx) => (
              <div key={step.slug} className="bg-white p-4 rounded-lg shadow border border-gray-200">
                <div className="text-xs text-gray-500">Etapa {idx + 1}</div>
                <div className="text-lg font-semibold text-gray-900">{step.nome}</div>
                <div className="mt-1 text-sm text-gray-600">Tipo: {stepTipo(idx) === 'preparacao' ? 'Preparação' : 'Migração'}</div>
                <div className="mt-3">
                  <button
                    onClick={() => criarTarefaParaEtapa(idx, step)}
                    className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    <Plus size={18} /> Criar tarefa desta etapa
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}