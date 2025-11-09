import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Save, Loader, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { CHECKLIST_STRUCTURE } from '../components/Checklist/checklistStructure';
import ChecklistSection from '../components/Checklist/ChecklistSection';

const initialChecklistState = () => {
  const state = {};
  Object.keys(CHECKLIST_STRUCTURE).forEach(sectionKey => {
    state[sectionKey] = {};
    CHECKLIST_STRUCTURE[sectionKey].items.forEach(item => {
      state[sectionKey][item.id] = item.type === 'boolean' ? false : '';
    });
  });
  return {
    nome_tecnico_bbts: '',
    data_checklist: new Date().toISOString().split('T')[0],
    status_go_nogo: 'pendente',
    observacoes_finais: '',
    ...state
  };
};

const ChecklistForm = () => {
  const { projetoId } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialChecklistState());
  const [checklistId, setChecklistId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchChecklistData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get(`/checklists/projeto/${projetoId}`);
      const data = response.data.data;
      
      const parsedData = { ...data };
      Object.keys(CHECKLIST_STRUCTURE).forEach(sectionKey => {
        if (typeof data[sectionKey] === 'string') {
          try {
            parsedData[sectionKey] = JSON.parse(data[sectionKey]);
          } catch {
            parsedData[sectionKey] = {}; // Em caso de JSON inválido, usa objeto vazio
          }
        }
      });

      setFormData(parsedData);
      setChecklistId(data.id);
    } catch (error) {
      if (error.response && error.response.status === 404) {
        console.log('Nenhum checklist encontrado. Criando um novo.');
        setFormData(initialChecklistState());
        setChecklistId(null);
      } else {
        console.error('Erro ao buscar checklist:', error);
        toast.error('Falha ao carregar os dados do checklist.');
      }
    } finally {
      setLoading(false);
    }
  }, [projetoId]);

  useEffect(() => {
    fetchChecklistData();
  }, [fetchChecklistData]);

  const handleValueChange = (section, id, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [id]: value,
      },
    }));
  };

  const handleGeneralChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      projeto_id: parseInt(projetoId),
      ...formData,
    };

    // Garante que os campos JSON sejam enviados como objetos
    Object.keys(CHECKLIST_STRUCTURE).forEach(sectionKey => {
        payload[sectionKey] = formData[sectionKey] || {};
    });

    try {
      let response;
      if (checklistId) {
        response = await api.put(`/checklists/${checklistId}`, payload);
        toast.success('Checklist atualizado com sucesso!');
      } else {
        response = await api.post('/checklists', payload);
        setChecklistId(response.data.data.id);
        toast.success('Checklist criado e salvo com sucesso!');
      }
      // Opcional: recarregar dados após salvar
      // fetchChecklistData(); 
    } catch (error) {
      console.error('Erro ao salvar checklist:', error.response?.data || error.message);
      toast.error(error.response?.data?.error || 'Falha ao salvar o checklist.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader className="animate-spin h-8 w-8 text-blue-600" />
        <span className="ml-4 text-lg">Carregando Checklist...</span>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(`/projeto/${projetoId}`)}
          className="flex items-center gap-2 text-sm text-blue-600 hover:underline mb-4"
        >
          <ArrowLeft size={16} />
          Voltar para o Hub do Projeto
        </button>

        <form onSubmit={handleSubmit}>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Checklist Pré-Implantação (POP 25.1)</h1>
            <p className="text-gray-500 mb-6">Formulário baseado no procedimento operacional padrão do Banco do Brasil.</p>

            {/* Informações Gerais */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 p-4 border rounded-lg">
              <div>
                <label htmlFor="nome_tecnico_bbts" className="block text-sm font-medium text-gray-700">Técnico BBTS Responsável</label>
                <input
                  type="text"
                  id="nome_tecnico_bbts"
                  value={formData.nome_tecnico_bbts || ''}
                  onChange={(e) => handleGeneralChange('nome_tecnico_bbts', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  required
                />
              </div>
              <div>
                <label htmlFor="data_checklist" className="block text-sm font-medium text-gray-700">Data do Checklist</label>
                <input
                  type="date"
                  id="data_checklist"
                  value={formData.data_checklist || ''}
                  onChange={(e) => handleGeneralChange('data_checklist', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  required
                />
              </div>
            </div>

            {/* Seções do Checklist */}
            <div className="space-y-6">
              {Object.entries(CHECKLIST_STRUCTURE).map(([key, section]) => (
                <ChecklistSection
                  key={key}
                  sectionKey={key}
                  title={section.title}
                  items={section.items}
                  data={formData[key] || {}}
                  onValueChange={handleValueChange}
                />
              ))}
            </div>

            {/* Seção 7: GO/NO-GO */}
            <div className="mt-8">
                <h2 className="text-lg font-semibold text-gray-800">Seção 7: Critérios de GO / NO-GO</h2>
                <div className="mt-4 flex space-x-4">
                    <button type="button" onClick={() => handleGeneralChange('status_go_nogo', 'go')} className={`px-6 py-3 rounded-lg font-bold ${formData.status_go_nogo === 'go' ? 'bg-green-600 text-white' : 'bg-gray-200'}`}>GO</button>
                    <button type="button" onClick={() => handleGeneralChange('status_go_nogo', 'no-go')} className={`px-6 py-3 rounded-lg font-bold ${formData.status_go_nogo === 'no-go' ? 'bg-red-600 text-white' : 'bg-gray-200'}`}>NO-GO</button>
                    <button type="button" onClick={() => handleGeneralChange('status_go_nogo', 'pendente')} className={`px-6 py-3 rounded-lg font-bold ${formData.status_go_nogo === 'pendente' ? 'bg-yellow-500 text-white' : 'bg-gray-200'}`}>PENDENTE</button>
                </div>
            </div>

            {/* Observações Finais */}
            <div className="mt-8">
                <label htmlFor="observacoes_finais" className="block text-lg font-semibold text-gray-800">Observações Finais</label>
                <textarea
                    id="observacoes_finais"
                    rows={5}
                    value={formData.observacoes_finais || ''}
                    onChange={(e) => handleGeneralChange('observacoes_finais', e.target.value)}
                    className="mt-2 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                    placeholder="Descreva quaisquer impedimentos, pontos de atenção ou informações relevantes..."
                />
            </div>

            {/* Botão de Salvar */}
            <div className="mt-8 pt-5">
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-md border border-transparent bg-blue-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader className="animate-spin h-5 w-5" />
                      Salvando...
                    </>
                  ) : (
                    <>
                      <Save className="h-5 w-5" />
                      Salvar Checklist
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChecklistForm;

```

Para que o código acima funcione, ele depende de dois componentes auxiliares que vou criar também: `checklistStructure.js` (que define os 67 itens) e `ChecklistSection.jsx` (que renderiza cada seção expansível).

### 2. Criação dos Componentes Auxiliares

**`components/Checklist/checklistStructure.js`**

```diff