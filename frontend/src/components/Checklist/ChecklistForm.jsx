import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

export default function ChecklistForm({ data, projeto, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    nome_tecnico_bbts: '',
    data_checklist: new Date().toISOString().split('T')[0],
    data_agendamento_migracao: '',
    qtd_equipamentos: '',
    tipo_equipamentos: '',
    equipamentos: [],
    secao1_equipamentos_comunicacao: {},
    secao1_ferramentas_manuais: {},
    secao1_cabos_acessorios: {},
    secao2_energia_rack: {},
    secao2_condicoes_sala: {},
    secao3_equipamentos_antigos: {},
    secao3_fibras_uplink: {},
    secao3_cabos_cpe: {},
    secao3_portas_switches: {},
    secao4_tomadas: {},
    secao4_espaco_fisico: {},
    secao4_profundidade: {},
    secao4_parafusos: {},
    secao5_fotos_antes: [],
    secao5_fotos_problemas: [],
    secao6_antes_vistoria: {},
    secao6_checklist_ambiente: {},
    secao6_durante_vistoria: {},
    secao7_impedimentos_criticos: [],
    secao7_impedimentos_moderados: [],
    status_go_nogo: 'PENDENTE',
    secao8_checklist_final: {},
    aprovado: false,
    observacoes_finais: ''
  });

  const [loading, setLoading] = useState(false);
  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    if (data) {
      setFormData({
        nome_tecnico_bbts: data.nome_tecnico_bbts || '',
        data_checklist: data.data_checklist || new Date().toISOString().split('T')[0],
        data_agendamento_migracao: data.data_agendamento_migracao || '',
        qtd_equipamentos: data.qtd_equipamentos ||'',
        tipo_equipamentos: data.tipo_equipamentos || '',
        equipamentos: parseJsonField(data.equipamentos),
        secao1_equipamentos_comunicacao: parseJsonField(data.secao1_equipamentos_comunicacao),
        secao1_ferramentas_manuais: parseJsonField(data.secao1_ferramentas_manuais),
        secao1_cabos_acessorios: parseJsonField(data.secao1_cabos_acessorios),
        secao2_energia_rack: parseJsonField(data.secao2_energia_rack),
        secao2_condicoes_sala: parseJsonField(data.secao2_condicoes_sala),
        secao3_equipamentos_antigos: parseJsonField(data.secao3_equipamentos_antigos),
        secao3_fibras_uplink: parseJsonField(data.secao3_fibras_uplink),
        secao3_cabos_cpe: parseJsonField(data.secao3_cabos_cpe),
        secao3_portas_switches: parseJsonField(data.secao3_portas_switches),
        secao4_tomadas: parseJsonField(data.secao4_tomadas),
        secao4_espaco_fisico: parseJsonField(data.secao4_espaco_fisico),
        secao4_profundidade: parseJsonField(data.secao4_profundidade),
        secao4_parafusos: parseJsonField(data.secao4_parafusos),
        secao5_fotos_antes: parseJsonField(data.secao5_fotos_antes),
        secao5_fotos_problemas: parseJsonField(data.secao5_fotos_problemas),
        secao6_antes_vistoria: parseJsonField(data.secao6_antes_vistoria),
        secao6_checklist_ambiente: parseJsonField(data.secao6_checklist_ambiente),
        secao6_durante_vistoria: parseJsonField(data.secao6_durante_vistoria),
        secao7_impedimentos_criticos: parseJsonField(data.secao7_impedimentos_criticos),
        secao7_impedimentos_moderados: parseJsonField(data.secao7_impedimentos_moderados),
        status_go_nogo: data.status_go_nogo || 'PENDENTE',
        secao8_checklist_final: parseJsonField(data.secao8_checklist_final),
        aprovado: data.aprovado || false,
        observacoes_finais: data.observacoes_finais || ''
      });
    }
  }, [data]);

  const parseJsonField = (field) => {
    if (!field) return {};
    if (typeof field === 'string') {
      try {
        return JSON.parse(field);
      } catch {
        return {};
      }
    }
    return field;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCheckboxChange = (section, key) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: !prev[section][key]
      }
    }));
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar checklist. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const renderSection = (title, sectionKey, items) => {
    const isExpanded = expandedSections[sectionKey];
    const completedItems = Object.values(formData[sectionKey]).filter(Boolean).length;
    const totalItems = items.length;
    const completionPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

    return (
      <div className="border border-gray-300 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => toggleSection(sectionKey)}
          className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="font-medium text-gray-900">{title}</span>
            <div className="flex items-center gap-2">
              <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                  completionPercentage === 100 ? 'bg-green-500' : 'bg-primary-500'
                  }`}
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <span className="text-sm text-gray-600">
                {completedItems}/{totalItems}
              </span>
            </div>
          </div>
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
        </button>

        {isExpanded && (
          <div className="p-4 space-y-2 bg-white">
            {items.map((item, index) => (
              <label key={index} className="flex items-start gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData[sectionKey][item.key] || false}
                  onChange={() => handleCheckboxChange(sectionKey, item.key)}
              className="mt-1 w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-700">{item.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    );
  };

  // Definição dos itens de cada seção
  const secao1Items = {
    equipamentos_comunicacao: [
      { key: 'celular_funcional', label: 'Celular com internet funcional' },
      { key: 'hotspot_ativo', label: 'Função de roteador (hotspot) ativada e testada' },
      { key: 'sinal_estavel', label: 'Sinal de internet estável na localidade' },
      { key: 'bateria_ok', label: 'Bateria carregada (mínimo 80%)' },
      { key: 'notebook_admin', label: 'Notebook com perfil administrador' },
      { key: 'teams_instalado', label: 'Microsoft Teams instalado e testado' },
      { key: 'teraterm_putty', label: 'TeraTerm ou PuTTY instalados e funcionais' },
      { key: 'cabo_console', label: 'Cabo console conectado e porta COM reconhecida' },
      { key: 'pendrive_fat32', label: 'Pendrive FAT32 formatado com arquivos validados' }
    ],
    ferramentas_manuais: [
      { key: 'chave_philips', label: 'Chave Philips (tamanho adequado para rack)' },
      { key: 'chave_fenda', label: 'Chave de fenda (diversos tamanhos)' },
      { key: 'porcas_gaiola', label: 'Porcas gaiola (quantidade suficiente)' },
      { key: 'parafusos_rack', label: 'Parafusos para rack (extras disponíveis)' },
      { key: 'etiquetadora', label: 'Etiquetadora (fita compatível, bateria carregada)' },
      { key: 'furadeira', label: 'Furadeira (bateria carregada, broca adequada)' },
      { key: 'velcro', label: 'Velcro para organização de cabos' },
      { key: 'lanterna', label: 'Lanterna funcionando' }
    ],
    cabos_acessorios: [
      { key: 'cabo_console_ok', label: 'Cabo console USB-Serial funcionando' },
      { key: 'cabos_stack', label: 'Cabos de stack Huawei 100G (quantidade conforme projeto)' },
      { key: 'gbics_sfps', label: 'GBICs/SFPs conforme especificação ZOOM' },
      { key: 'cabos_energia', label: 'Cabos de energia padrão novo (extras disponíveis)' }
    ]
  };

  const secao2Items = {
    energia_rack: [
      { key: 'min_2_tomadas', label: 'Mínimo de 2 tomadas disponíveis na régua do rack' },
      { key: 'regua_energizada', label: 'Régua está energizada e testada' },
      { key: 'padrao_novo', label: 'Padrão de tomadas é o NOVO (NBR 14136)' },
      { key: 'teste_carga', label: 'Teste de carga elétrica realizado' }
    ],
    condicoes_sala: [
      { key: 'identificacao_sala', label: 'Identificação da sala correta (conforme IC)' },
      { key: 'sinal_internet', label: 'Sinal de internet disponível na sala' },
      { key: 'iluminacao_ok', label: 'Iluminação adequada para trabalho' },
      { key: 'temperatura_ok', label: 'Temperatura ambiente aceitável (ar-condicionado funcionando)' },
      { key: 'acesso_liberado', label: 'Acesso físico liberado (portas, cadeados, chaves)' }
    ]
  };

  const secao3Items = {
    equipamentos_antigos: [
      { key: 'hostnames_etiquetados', label: 'Hostnames etiquetados em todos os switches Cisco' },
      { key: 'posicao_documentada', label: 'Posição no rack documentada (número da U)' },
      { key: 'fotos_equipamentos', label: 'Fotografias de cada equipamento realizadas' }
    ],
    fibras_uplink: [
      { key: 'fibras_etiquetadas', label: 'Fibras de uplink etiquetadas (formato SW1-P49)' },
      { key: 'etiquetas_duas_pontas', label: 'Etiquetas nas duas pontas da fibra' },
      { key: 'teste_identificacao', label: 'Teste de identificação com lanterna realizado' }
    ],
    cabos_cpe: [
      { key: 'cabos_cpe_identificados', label: 'Cabos para CPE identificados' },
      { key: 'roteadores_mapeados', label: 'Roteadores de saída de internet mapeados' },
      { key: 'firewalls_identificados', label: 'Firewalls identificados' },
      { key: 'dwdm_marcados', label: 'DWDM e outros devices especiais marcados' }
    ],
    portas_switches: [
      { key: 'todas_portas_etiquetadas', label: 'TODAS as portas conectadas etiquetadas' },
      { key: 'destinos_identificados', label: 'Destinos identificados (estação, AP, câmera, etc.)' },
      { key: 'portas_vazias_documentadas', label: 'Portas vazias documentadas' }
    ]
  };

  const secao4Items = {
    tomadas: [
      { key: 'tomadas_padrao_novo', label: 'Tomadas seguem padrão novo (NBR 14136)' },
      { key: 'quantidade_suficiente', label: 'Quantidade de tomadas suficiente (mínimo 2 por switch)' },
      { key: 'circuito_dedicado', label: 'Rack está em circuito dedicado (se possível)' }
    ],
    espaco_fisico: [
      { key: 'espaco_u_disponivel', label: 'Espaço em U disponível para todos os switches (1U por switch)' },
      { key: 'ventilacao_ok', label: 'Espaço para ventilação (1U livre acima/abaixo recomendado)' },
      { key: 'organizacao_cabos', label: 'Organização de cabos não impede instalação' }
    ],
    profundidade: [
      { key: 'profundidade_compativel', label: 'Profundidade compatível com switches Huawei (mínimo 450mm)' },
      { key: 'encaixe_orelhas', label: 'Encaixe das "orelhas" de fixação testado' },
      { key: 'trilhos_bom_estado', label: 'Trilhos/Suportes em bom estado' }
    ],
    parafusos: [
      { key: 'parafusos_nao_espanados', label: 'Parafusos não estão espanados' },
      { key: 'teste_remocao', label: 'Teste de remoção/instalação realizado' },
      { key: 'porcas_suficientes', label: 'Porcas gaiola em quantidade suficiente' }
    ]
  };

  const secao6Items = {
    antes_vistoria: [
      { key: 'conferencia_nomes', label: 'Conferência de nomes dos profissionais com acesso liberado' },
      { key: 'acesso_predial', label: 'Acesso predial autorizado (guaritas, catracas)' },
      { key: 'apresentacao_equipes', label: 'Apresentação das equipes (BBTS + ZOOM + BB)' },
      { key: 'alinhamento_atividades', label: 'Alinhamento de atividades e cronograma' }
    ],
    checklist_ambiente: [
      { key: 'notebook_funcionando', label: 'Notebook funcionando (bateria >50%, Teams ativo)' },
      { key: 'celular_internet', label: 'Celular com internet (hotspot testado)' },
      { key: 'teraterm_configurado', label: 'TeraTerm/PuTTY configurado (porta COM reconhecida)' },
      { key: 'pendrive_validado', label: 'Pendrive FAT32 com arquivos validados' },
      { key: 'ferramentas_completas', label: 'Ferramentas completas conforme lista' },
      { key: 'epi_adequado', label: 'EPI adequado se exigido' }
    ],
    durante_vistoria: [
      { key: 'comunicacao_teams', label: 'Comunicação constante via Teams com ZOOM' },
      { key: 'relatar_impedimentos', label: 'Impedimentos relatados IMEDIATAMENTE' },
      { key: 'nao_decidir_sem_zoom', label: 'Não tomar decisões técnicas sem validação ZOOM' },
      { key: 'registrar_observacoes', label: 'Observações registradas em planilha/caderno' }
    ]
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Informações Gerais */}
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <h3 className="font-bold text-gray-900 mb-4">Informações Gerais</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome do Técnico BBTS <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nome_tecnico_bbts"
              value={formData.nome_tecnico_bbts}
              onChange={handleChange}
              required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data do Checklist <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              name="data_checklist"
              value={formData.data_checklist}
              onChange={handleChange}
              required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Agendamento Migração
            </label>
            <input
              type="date"
              name="data_agendamento_migracao"
              value={formData.data_agendamento_migracao}
              onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantidade de Equipamentos
            </label>
            <input
              type="number"
              name="qtd_equipamentos"
              value={formData.qtd_equipamentos}
              onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tipo de Equipamentos
            </label>
            <input
              type="text"
              name="tipo_equipamentos"
              value={formData.tipo_equipamentos}
              onChange={handleChange}
              placeholder="Ex: Switches Core, Distribuição, Acesso"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Seção 1: Materiais e Ferramentas */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg text-gray-900">Seção 1: Materiais e Ferramentas</h3>
        {renderSection('1.1 Equipamentos de Comunicação', 'secao1_equipamentos_comunicacao', secao1Items.equipamentos_comunicacao)}
        {renderSection('1.2 Ferramentas Manuais', 'secao1_ferramentas_manuais', secao1Items.ferramentas_manuais)}
        {renderSection('1.3 Cabos e Acessórios', 'secao1_cabos_acessorios', secao1Items.cabos_acessorios)}
      </div>

      {/* Seção 2: Infraestrutura Elétrica */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg text-gray-900">Seção 2: Análise de Infraestrutura Elétrica</h3>
        {renderSection('2.1 Verificação de Energia no Rack', 'secao2_energia_rack', secao2Items.energia_rack)}
        {renderSection('2.2 Condições da Sala Técnica', 'secao2_condicoes_sala', secao2Items.condicoes_sala)}
      </div>

      {/* Seção 3: Etiquetagem e Identificação */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg text-gray-900">Seção 3: Etiquetagem e Identificação</h3>
        {renderSection('3.1 Equipamentos Antigos (Cisco)', 'secao3_equipamentos_antigos', secao3Items.equipamentos_antigos)}
        {renderSection('3.2 Fibras de Uplink', 'secao3_fibras_uplink', secao3Items.fibras_uplink)}
        {renderSection('3.3 Cabos para CPE/Roteadores/Firewalls', 'secao3_cabos_cpe', secao3Items.cabos_cpe)}
        {renderSection('3.4 Portas dos Switches', 'secao3_portas_switches', secao3Items.portas_switches)}
      </div>

      {/* Seção 4: Vistoria Visual dos Racks */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg text-gray-900">Seção 4: Vistoria Visual dos Racks</h3>
        {renderSection('4.1 Padrão e Disponibilidade de Tomadas', 'secao4_tomadas', secao4Items.tomadas)}
        {renderSection('4.2 Espaço Físico no Rack', 'secao4_espaco_fisico', secao4Items.espaco_fisico)}
        {renderSection('4.3 Profundidade dos Racks', 'secao4_profundidade', secao4Items.profundidade)}
        {renderSection('4.4 Parafusos e Fixações', 'secao4_parafusos', secao4Items.parafusos)}
      </div>

      {/* Seção 6: Comunicação e Coordenação */}
      <div className="space-y-3">
        <h3 className="font-bold text-lg text-gray-900">Seção 6: Comunicação e Coordenação</h3>
        {renderSection('6.1 Antes de Iniciar Vistoria', 'secao6_antes_vistoria', secao6Items.antes_vistoria)}
        {renderSection('6.2 Checklist de Ambiente por Técnico', 'secao6_checklist_ambiente', secao6Items.checklist_ambiente)}
        {renderSection('6.3 Durante a Vistoria', 'secao6_durante_vistoria', secao6Items.durante_vistoria)}
      </div>

      {/* Status GO/NO-GO */}
      <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
        <h3 className="font-bold text-lg text-gray-900 mb-4">Seção 7: Status GO/NO-GO</h3>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, status_go_nogo: 'GO' }))}
            className={`p-4 rounded-lg border-2 transition-all ${
              formData.status_go_nogo === 'GO'
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 bg-white hover:border-green-300'
            }`}
          >
            <CheckCircle className={`mx-auto mb-2 ${formData.status_go_nogo === 'GO' ? 'text-green-600' : 'text-gray-400'}`} size={32} />
            <div className="text-center font-semibold">GO</div>
            <div className="text-xs text-center text-gray-600">Pronto para implantação</div>
          </button>

          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, status_go_nogo: 'NO-GO' }))}
            className={`p-4 rounded-lg border-2 transition-all ${
              formData.status_go_nogo === 'NO-GO'
                ? 'border-red-500 bg-red-50'
                : 'border-gray-300 bg-white hover:border-red-300'
            }`}
          >
            <XCircle className={`mx-auto mb-2 ${formData.status_go_nogo === 'NO-GO' ? 'text-red-600' : 'text-gray-400'}`} size={32} />
            <div className="text-center font-semibold">NO-GO</div>
            <div className="text-xs text-center text-gray-600">Impedimentos críticos</div>
          </button>

          <button
            type="button"
            onClick={() => setFormData(prev => ({ ...prev, status_go_nogo: 'PENDENTE' }))}
            className={`p-4 rounded-lg border-2 transition-all ${
              formData.status_go_nogo === 'PENDENTE'
                ? 'border-yellow-500 bg-yellow-50'
                : 'border-gray-300 bg-white hover:border-yellow-300'
            }`}
          >
            <AlertCircle className={`mx-auto mb-2 ${formData.status_go_nogo === 'PENDENTE' ? 'text-yellow-600' : 'text-gray-400'}`} size={32} />
            <div className="text-center font-semibold">PENDENTE</div>
            <div className="text-xs text-center text-gray-600">Aguardando validação</div>
          </button>
        </div>
      </div>

      {/* Observações Finais */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Observações Finais
        </label>
        <textarea
          name="observacoes_finais"
          value={formData.observacoes_finais}
          onChange={handleChange}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          placeholder="Observações gerais sobre o checklist..."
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
          Marcar checklist como aprovado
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
          {loading ? 'Salvando...' : data ? 'Atualizar' : 'Criar Checklist'}
        </button>
      </div>
    </form>
  );
}
