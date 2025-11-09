import { useState, useEffect } from 'react';

export default function ProjetoForm({ projeto, users, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    status: 'planejamento',
    data_inicio: '',
    data_fim_prevista: '',
    data_fim_real: '',
    responsavel_id: '',
    prioridade: 'media',
    observacoes: ''
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (projeto) {
      setFormData({
        nome: projeto.nome || '',
        descricao: projeto.descricao || '',
        status: projeto.status || 'planejamento',
        data_inicio: projeto.data_inicio || '',
        data_fim_prevista: projeto.data_fim_prevista || '',
        data_fim_real: projeto.data_fim_real || '',
        responsavel_id: projeto.responsavel_id || '',
        prioridade: projeto.prioridade || 'media',
        observacoes: projeto.observacoes || ''
      });
    }
  }, [projeto]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar projeto. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Nome do Projeto */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nome do Projeto <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Ex: Migração Switches Agência Centro"
          />
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Status
          </label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="planejamento">Planejamento</option>
            <option value="preparacao">Preparação</option>
            <option value="checklist">Checklist</option>
            <option value="implantacao">Implantação</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
          </select>
        </div>

        {/* Prioridade */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Prioridade
          </label>
          <select
            name="prioridade"
            value={formData.prioridade}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="baixa">Baixa</option>
            <option value="media">Média</option>
            <option value="alta">Alta</option>
            <option value="critica">Crítica</option>
          </select>
        </div>

        {/* Responsável */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Responsável
          </label>
          <select
            name="responsavel_id"
            value={formData.responsavel_id}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Selecione um responsável</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.nome} - {user.cargo}
              </option>
            ))}
          </select>
        </div>

        {/* Data Início */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data de Início
          </label>
          <input
            type="date"
            name="data_inicio"
            value={formData.data_inicio}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Data Fim Prevista */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data Prevista de Conclusão
          </label>
          <input
            type="date"
            name="data_fim_prevista"
            value={formData.data_fim_prevista}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Data Fim Real */}
        {(formData.status === 'concluido' || formData.data_fim_real) && (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Real de Conclusão
            </label>
            <input
              type="date"
              name="data_fim_real"
              value={formData.data_fim_real}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}

        {/* Descrição */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Descrição
          </label>
          <textarea
            name="descricao"
            value={formData.descricao}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Descreva o objetivo e escopo do projeto..."
          />
        </div>

        {/* Observações */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Observações
          </label>
          <textarea
            name="observacoes"
            value={formData.observacoes}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Observações adicionais..."
          />
        </div>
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
          {loading ? 'Salvando...' : projeto ? 'Atualizar' : 'Criar Projeto'}
        </button>
      </div>
    </form>
  );
}