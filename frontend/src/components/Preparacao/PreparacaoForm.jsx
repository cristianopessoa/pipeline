import { useState, useEffect } from 'react';
import FluxoMigracao from './FluxoMigracao';

export default function PreparacaoForm({ data, projeto, onSubmit, onCancel }) {
  const [activeTab, setActiveTab] = useState('dados');
  const [formData, setFormData] = useState({
    materiais_ferramentas: [],
    equipe_designada: [],
    treinamentos_realizados: [],
    documentacao_tecnica: [],
    acesso_sistemas: [],
    infraestrutura_validada: false,
    status_preparacao: 'iniciando',
    observacoes: ''
  });

  const [loading, setLoading] = useState(false);
  const [novoItem, setNovoItem] = useState({ campo: '', valor: '' });
  const [tarefasMigracao, setTarefasMigracao] = useState({});

  useEffect(() => {
    if (data) {
      setFormData({
        materiais_ferramentas: parseJsonField(data.materiais_ferramentas),
        equipe_designada: parseJsonField(data.equipe_designada),
        treinamentos_realizados: parseJsonField(data.treinamentos_realizados),
        documentacao_tecnica: parseJsonField(data.documentacao_tecnica),
        acesso_sistemas: parseJsonField(data.acesso_sistemas),
        infraestrutura_validada: data.infraestrutura_validada || false,
        status_preparacao: data.status_preparacao || 'iniciando',
        observacoes: data.observacoes || '',
        tarefas_migracao: data.tarefas_migracao || {}
      });
      
      if (data.tarefas_migracao) {
        setTarefasMigracao(parseJsonField(data.tarefas_migracao));
      }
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

  const handleAddItem = (campo) => {
    if (novoItem.valor.trim()) {
      setFormData(prev => ({
        ...prev,
        [campo]: [...prev[campo], novoItem.valor.trim()]
      }));
      setNovoItem({ campo: '', valor: '' });
    }
  };

  const handleRemoveItem = (campo, index) => {
    setFormData(prev => ({
      ...prev,
      [campo]: prev[campo].filter((_, i) => i !== index)
    }));
  };

  const handleFluxoSave = (fluxoData) => {
    setTarefasMigracao(fluxoData.tarefas_migracao);
    setFormData(prev => ({
      ...prev,
      tarefas_migracao: fluxoData.tarefas_migracao
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const dataToSubmit = {
        ...formData,
        tarefas_migracao: tarefasMigracao
      };
      await onSubmit(dataToSubmit);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar preparação. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const renderListSection = (campo, titulo, placeholder) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {titulo}
      </label>
      
      {formData[campo].length > 0 && (
        <div className="mb-3 space-y-2">
          {formData[campo].map((item, index) => (
            <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              <span className="flex-1 text-sm">{item}</span>
              <button
                type="button"
                onClick={() => handleRemoveItem(campo, index)}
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
          placeholder={placeholder}
          value={novoItem.campo === campo ? novoItem.valor : ''}
          onChange={(e) => setNovoItem({ campo, valor: e.target.value })}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAddItem(campo);
            }
          }}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={() => handleAddItem(campo)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Adicionar
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          type="button"
          onClick={() => setActiveTab('dados')}
          className={`px-6 py-3 font-medium text-sm transition-all ${
            activeTab === 'dados'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Dados da Preparação
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('fluxo')}
          className={`px-6 py-3 font-medium text-sm transition-all ${
            activeTab === 'fluxo'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Fluxo de Migração
        </button>
      </div>

      {activeTab === 'dados' && (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Status da Preparação */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Status da Preparação
        </label>
        <select
          name="status_preparacao"
          value={formData.status_preparacao}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="iniciando">Iniciando</option>
          <option value="em_andamento">Em Andamento</option>
          <option value="aguardando_validacao">Aguardando Validação</option>
          <option value="concluido">Concluído</option>
        </select>
      </div>

      {/* Materiais e Ferramentas */}
      {renderListSection(
        'materiais_ferramentas',
        'Materiais e Ferramentas',
        'Ex: Notebook, Cabo console, Chave Philips...'
      )}

      {/* Equipe Designada */}
      {renderListSection(
        'equipe_designada',
        'Equipe Designada',
        'Ex: João Silva - Técnico Senior'
      )}

      {/* Treinamentos Realizados */}
      {renderListSection(
        'treinamentos_realizados',
        'Treinamentos Realizados',
        'Ex: Treinamento POP 25.1 - 10/01/2024'
      )}

      {/* Documentação Técnica */}
      {renderListSection(
        'documentacao_tecnica',
        'Documentação Técnica',
        'Ex: Manual Switch Huawei S5732, Diagrama de rede'
      )}

      {/* Acessos a Sistemas */}
      {renderListSection(
        'acesso_sistemas',
        'Acessos a Sistemas',
        'Ex: Acesso Teams ZOOM, VPN Corporativa'
      )}

      {/* Infraestrutura Validada */}
      <div className="flex items-center gap-2 p-4 bg-gray-50 rounded-lg">
        <input
          type="checkbox"
          name="infraestrutura_validada"
          id="infraestrutura_validada"
          checked={formData.infraestrutura_validada}
          onChange={handleChange}
          className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
        />
        <label htmlFor="infraestrutura_validada" className="text-sm font-medium text-gray-700">
          Infraestrutura validada e pronta para início
        </label>
      </div>

      {/* Observações */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Observações
        </label>
        <textarea
          name="observacoes"
          value={formData.observacoes}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Observações adicionais sobre a preparação..."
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
              {loading ? 'Salvando...' : data ? 'Atualizar' : 'Criar Preparação'}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'fluxo' && (
        <div>
          <FluxoMigracao
            data={{ tarefas_migracao: tarefasMigracao }}
            onSave={handleFluxoSave}
          />
          
          {/* Botões no fluxo */}
          <div className="flex justify-end gap-2 pt-6 mt-6 border-t">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              Fechar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Salvando...' : 'Salvar Progresso'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}