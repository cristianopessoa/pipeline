import { useState, useEffect } from 'react';

export default function PlanejamentoForm({ data, projeto, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    objetivo: '',
    escopo: '',
    recursos_necessarios: '',
    cronograma_planejado: [],
    riscos_identificados: '',
    plano_mitigacao: '',
    aprovado: false,
    aprovado_por_id: null,
    aprovado_em: null
  });

  const [loading, setLoading] = useState(false);
  const [novaEtapa, setNovaEtapa] = useState({ nome: '', inicio: '', fim: '', responsavel: '' });

  useEffect(() => {
    if (data) {
      setFormData({
        objetivo: data.objetivo || '',
        escopo: data.escopo || '',
        recursos_necessarios: data.recursos_necessarios || '',
        cronograma_planejado: typeof data.cronograma_planejado === 'string' 
          ? JSON.parse(data.cronograma_planejado) 
          : (data.cronograma_planejado || []),
        riscos_identificados: data.riscos_identificados || '',
        plano_mitigacao: data.plano_mitigacao || '',
        aprovado: data.aprovado || false,
        aprovado_por_id: data.aprovado_por_id || null,
        aprovado_em: data.aprovado_em || null
      });
    }
  }, [data]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddEtapa = () => {
    if (novaEtapa.nome && novaEtapa.inicio && novaEtapa.fim) {
      setFormData(prev => ({
        ...prev,
        cronograma_planejado: [...prev.cronograma_planejado, { ...novaEtapa }]
      }));
      setNovaEtapa({ nome: '', inicio: '', fim: '', responsavel: '' });
    }
  };

  const handleRemoveEtapa = (index) => {
    setFormData(prev => ({
      ...prev,
      cronograma_planejado: prev.cronograma_planejado.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar planejamento. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Objetivo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Objetivo do Projeto
        </label>
        <textarea
          name="objetivo"
          value={formData.objetivo}
          onChange={handleChange}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Descreva o objetivo principal do projeto..."
        />
      </div>

      {/* Escopo */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Escopo do Projeto
        </label>
        <textarea
          name="escopo"
          value={formData.escopo}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Defina o escopo: o que está incluído e o que não está..."
        />
      </div>

      {/* Recursos Necessários */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Recursos Necessários
        </label>
        <textarea
          name="recursos_necessarios"
          value={formData.recursos_necessarios}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Liste os recursos necessários: equipe, equipamentos, ferramentas, etc..."
        />
      </div>

      {/* Cronograma Planejado */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cronograma Planejado
        </label>
        
        {/* Lista de Etapas */}
        {formData.cronograma_planejado.length > 0 && (
          <div className="mb-4 space-y-2">
            {formData.cronograma_planejado.map((etapa, index) => (
              <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{etapa.nome}</div>
                  <div className="text-sm text-gray-600">
                    {new Date(etapa.inicio).toLocaleDateString('pt-BR')} até {new Date(etapa.fim).toLocaleDateString('pt-BR')}
                    {etapa.responsavel && ` • ${etapa.responsavel}`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveEtapa(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Adicionar Nova Etapa */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <input
            type="text"
            placeholder="Nome da etapa"
            value={novaEtapa.nome}
            onChange={(e) => setNovaEtapa(prev => ({ ...prev, nome: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="date"
            placeholder="Data início"
            value={novaEtapa.inicio}
            onChange={(e) => setNovaEtapa(prev => ({ ...prev, inicio: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="date"
            placeholder="Data fim"
            value={novaEtapa.fim}
            onChange={(e) => setNovaEtapa(prev => ({ ...prev, fim: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={handleAddEtapa}
            className="px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* Riscos Identificados */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Riscos Identificados
        </label>
        <textarea
          name="riscos_identificados"
          value={formData.riscos_identificados}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Liste os riscos identificados para o projeto..."
        />
      </div>

      {/* Plano de Mitigação */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Plano de Mitigação de Riscos
        </label>
        <textarea
          name="plano_mitigacao"
          value={formData.plano_mitigacao}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Descreva as ações para mitigar os riscos identificados..."
        />
      </div>

      {/* Aprovação */}
      <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg">
        <input
          type="checkbox"
          name="aprovado"
          id="aprovado"
          checked={formData.aprovado}
          onChange={handleChange}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="aprovado" className="text-sm font-medium text-gray-700">
          Marcar planejamento como aprovado
        </label>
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
          {loading ? 'Salvando...' : data ? 'Atualizar' : 'Criar Planejamento'}
        </button>
      </div>
    </form>
  );
}