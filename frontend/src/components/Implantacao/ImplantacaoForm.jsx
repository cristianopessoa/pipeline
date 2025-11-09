import { useState, useEffect } from 'react';

export default function ImplantacaoForm({ data, projeto, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    checklist_id: '',
    data_implantacao: '',
    duracao_minutos: '',
    equipe_execucao: [],
    etapas_executadas: [],
    switches_instalados: [],
    testes_realizados: [],
    incidentes: [],
    status_implantacao: 'agendada',
    sucesso: null,
    rollback_necessario: false,
    rollback_executado: false,
    relatorio_final: '',
    fotos_pos_implantacao: [],
    assinaturas: [],
    observacoes: ''
  });

  const [loading, setLoading] = useState(false);
  const [novoMembro, setNovoMembro] = useState('');
  const [novaEtapa, setNovaEtapa] = useState({ etapa: '', status: 'pendente', responsavel: '' });
  const [novoTeste, setNovoTeste] = useState('');
  const [novoIncidente, setNovoIncidente] = useState({ descricao: '', resolucao: '', gravidade: 'baixa' });

  useEffect(() => {
    if (data) {
      setFormData({
        checklist_id: data.checklist_id || '',
        data_implantacao: data.data_implantacao ? data.data_implantacao.substring(0, 16) : '',
        duracao_minutos: data.duracao_minutos || '',
        equipe_execucao: parseJsonField(data.equipe_execucao),
        etapas_executadas: parseJsonField(data.etapas_executadas),
        switches_instalados: parseJsonField(data.switches_instalados),
        testes_realizados: parseJsonField(data.testes_realizados),
        incidentes: parseJsonField(data.incidentes),
        status_implantacao: data.status_implantacao || 'agendada',
        sucesso: data.sucesso,
        rollback_necessario: data.rollback_necessario || false,
        rollback_executado: data.rollback_executado || false,
        relatorio_final: data.relatorio_final || '',
        fotos_pos_implantacao: parseJsonField(data.fotos_pos_implantacao),
        assinaturas: parseJsonField(data.assinaturas),
        observacoes: data.observacoes || ''
      });
    }
  }, [data]);

  const parseJsonField = (field) => {
    if (!field) return [];
    if (typeof field === 'string') {
      try {
        return JSON.parse(field);
      } catch {
        return [];
      }
    }
    return Array.isArray(field) ? field : [];
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddMembro = () => {
    if (novoMembro.trim()) {
      setFormData(prev => ({
        ...prev,
        equipe_execucao: [...prev.equipe_execucao, novoMembro.trim()]
      }));
      setNovoMembro('');
    }
  };

  const handleRemoveItem = (campo, index) => {
    setFormData(prev => ({
      ...prev,
      [campo]: prev[campo].filter((_, i) => i !== index)
    }));
  };

  const handleAddEtapa = () => {
    if (novaEtapa.etapa.trim()) {
      setFormData(prev => ({
        ...prev,
        etapas_executadas: [...prev.etapas_executadas, { ...novaEtapa, inicio: new Date().toISOString(), fim: '' }]
      }));
      setNovaEtapa({ etapa: '', status: 'pendente', responsavel: '' });
    }
  };

  const handleAddTeste = () => {
    if (novoTeste.trim()) {
      setFormData(prev => ({
        ...prev,
        testes_realizados: [...prev.testes_realizados, { teste: novoTeste.trim(), resultado: 'sucesso', data: new Date().toISOString() }]
      }));
      setNovoTeste('');
    }
  };

  const handleAddIncidente = () => {
    if (novoIncidente.descricao.trim()) {
      setFormData(prev => ({
        ...prev,
        incidentes: [...prev.incidentes, { ...novoIncidente, data: new Date().toISOString() }]
      }));
      setNovoIncidente({ descricao: '', resolucao: '', gravidade: 'baixa' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar implantação. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informações Básicas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status da Implantação
          </label>
          <select
            name="status_implantacao"
            value={formData.status_implantacao}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="agendada">Agendada</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="pausada">Pausada</option>
            <option value="concluida">Concluída</option>
            <option value="cancelada">Cancelada</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data/Hora da Implantação
          </label>
          <input
            type="datetime-local"
            name="data_implantacao"
            value={formData.data_implantacao}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Duração (minutos)
          </label>
          <input
            type="number"
            name="duracao_minutos"
            value={formData.duracao_minutos}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Ex: 120"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Resultado
          </label>
          <select
            name="sucesso"
            value={formData.sucesso === null ? '' : formData.sucesso.toString()}
            onChange={(e) => {
              const value = e.target.value === '' ? null : e.target.value === 'true';
              setFormData(prev => ({ ...prev, sucesso: value }));
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Não definido</option>
            <option value="true">Sucesso</option>
            <option value="false">Falha</option>
          </select>
        </div>
      </div>

      {/* Equipe de Execução */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Equipe de Execução
        </label>
        
        {formData.equipe_execucao.length > 0 && (
          <div className="mb-3 space-y-2">
            {formData.equipe_execucao.map((membro, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <span className="flex-1 text-sm">{membro}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveItem('equipe_execucao', index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Nome - Função"
            value={novoMembro}
            onChange={(e) => setNovoMembro(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddMembro();
              }
            }}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={handleAddMembro}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* Etapas Executadas */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Etapas Executadas
        </label>
        
        {formData.etapas_executadas.length > 0 && (
          <div className="mb-3 space-y-2">
            {formData.etapas_executadas.map((etapa, index) => (
              <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded">
                <div className="flex-1">
                  <div className="font-medium text-sm">{etapa.etapa}</div>
                  <div className="text-xs text-gray-600">
                    Status: {etapa.status} {etapa.responsavel && `• ${etapa.responsavel}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveItem('etapas_executadas', index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input
            type="text"
            placeholder="Nome da etapa"
            value={novaEtapa.etapa}
            onChange={(e) => setNovaEtapa(prev => ({ ...prev, etapa: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={novaEtapa.status}
            onChange={(e) => setNovaEtapa(prev => ({ ...prev, status: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="pendente">Pendente</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="concluida">Concluída</option>
            <option value="falha">Falha</option>
          </select>
          <button
            type="button"
            onClick={handleAddEtapa}
            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* Testes Realizados */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Testes Realizados
        </label>
        
        {formData.testes_realizados.length > 0 && (
          <div className="mb-3 space-y-2">
            {formData.testes_realizados.map((teste, index) => (
              <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                <span className="flex-1 text-sm">{teste.teste}</span>
                <span className={`text-xs px-2 py-1 rounded ${
                  teste.resultado === 'sucesso' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {teste.resultado}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveItem('testes_realizados', index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Descrição do teste"
            value={novoTeste}
            onChange={(e) => setNovoTeste(e.target.value)}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTeste();
              }
            }}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={handleAddTeste}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* Incidentes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Incidentes
        </label>
        
        {formData.incidentes.length > 0 && (
          <div className="mb-3 space-y-2">
            {formData.incidentes.map((incidente, index) => (
              <div key={index} className="p-3 bg-gray-50 rounded border-l-4 border-yellow-400">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-sm">{incidente.descricao}</div>
                    {incidente.resolucao && (
                      <div className="text-xs text-gray-600 mt-1">Resolução: {incidente.resolucao}</div>
                    )}
                    <div className="text-xs text-gray-500 mt-1">
                      Gravidade: <span className="capitalize">{incidente.gravidade}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem('incidentes', index)}
                    className="text-red-600 hover:text-red-800 text-sm ml-2"
                  >
                    Remover
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-2">
          <input
            type="text"
            placeholder="Descrição do incidente"
            value={novoIncidente.descricao}
            onChange={(e) => setNovoIncidente(prev => ({ ...prev, descricao: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            placeholder="Resolução aplicada"
            value={novoIncidente.resolucao}
            onChange={(e) => setNovoIncidente(prev => ({ ...prev, resolucao: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <select
              value={novoIncidente.gravidade}
              onChange={(e) => setNovoIncidente(prev => ({ ...prev, gravidade: e.target.value }))}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="baixa">Baixa</option>
              <option value="media">Média</option>
              <option value="alta">Alta</option>
              <option value="critica">Crítica</option>
            </select>
            <button
              type="button"
              onClick={handleAddIncidente}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
            >
              Adicionar Incidente
            </button>
          </div>
        </div>
      </div>

      {/* Rollback */}
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
          <input
            type="checkbox"
            name="rollback_necessario"
            id="rollback_necessario"
            checked={formData.rollback_necessario}
            onChange={handleChange}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <label htmlFor="rollback_necessario" className="text-sm font-medium text-gray-700">
            Rollback necessário
          </label>
        </div>

        {formData.rollback_necessario && (
          <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
            <input
              type="checkbox"
              name="rollback_executado"
              id="rollback_executado"
              checked={formData.rollback_executado}
              onChange={handleChange}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label htmlFor="rollback_executado" className="text-sm font-medium text-gray-700">
              Rollback executado
            </label>
          </div>
        )}
      </div>

      {/* Relatório Final */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Relatório Final
        </label>
        <textarea
          name="relatorio_final"
          value={formData.relatorio_final}
          onChange={handleChange}
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Descreva o resultado geral da implantação, problemas encontrados, soluções aplicadas..."
        />
      </div>

      {/* Observações */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Observações Adicionais
        </label>
        <textarea
          name="observacoes"
          value={formData.observacoes}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Observações adicionais..."
        />
      </div>

      {/* Botões */}
      <div className="flex justify-end gap-2 pt-4 border-t">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
          disabled={loading}
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Salvando...' : data ? 'Atualizar' : 'Criar Implantação'}
        </button>
      </div>
    </form>
  );
}

// Componente Select simples para evitar erro
function Select({ children, ...props }) {
  return <select {...props}>{children}</select>;
}