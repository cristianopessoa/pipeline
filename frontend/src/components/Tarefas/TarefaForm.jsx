import { useState, useEffect } from 'react';
import { POP_STEPS } from '../../services/popSteps';
import { POP_CHECKLISTS } from '../../services/popChecklists';
import Modal from '../common/Modal';

export default function TarefaForm({ tarefa, users, sites = [], onSubmit, onCancel }) {
  const MAX_IMAGES_PER_ITEM = 5;
  const MAX_IMAGE_SIZE = 6 * 1024 * 1024; // 6MB

  const [formData, setFormData] = useState({
    nome: '',
    descricao: '',
    tipo: 'preparacao',
    fase: '',
    analista_id: '',
    analista_nome: '',
    prioridade: 'media',
    tempo_estimado_minutos: 0,
    site_id: '',
    site_nome: '',
    equipamentos: [],
    checklist_items: {},
    checklist_attachments: {},
    observacoes: '',
    dados_tarefa: { pop_step: '' }
  });

  const [attachmentErrors, setAttachmentErrors] = useState({});
  const [imagePreview, setImagePreview] = useState({ open: false, src: '', name: '' });

  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState({});
  const [siteQuery, setSiteQuery] = useState('');
  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    if (tarefa) {
      setFormData({
        nome: tarefa.nome || '',
        descricao: tarefa.descricao || '',
        tipo: tarefa.tipo || 'preparacao',
        fase: tarefa.fase || '',
        analista_id: tarefa.analista_id || '',
        analista_nome: tarefa.analista_nome || '',
        prioridade: tarefa.prioridade || 'media',
        tempo_estimado_minutos: tarefa.tempo_estimado_minutos || 0,
        site_id: tarefa.site_id || '',
        site_nome: tarefa.site_nome || '',
        equipamentos: tarefa.equipamentos ? (typeof tarefa.equipamentos === 'string' ? JSON.parse(tarefa.equipamentos) : tarefa.equipamentos) : [],
        checklist_items: tarefa.checklist_items ? (typeof tarefa.checklist_items === 'string' ? JSON.parse(tarefa.checklist_items) : tarefa.checklist_items) : {},
        checklist_attachments: tarefa.checklist_attachments ? (typeof tarefa.checklist_attachments === 'string' ? JSON.parse(tarefa.checklist_attachments) : tarefa.checklist_attachments) : {},
        observacoes: tarefa.observacoes || '',
        dados_tarefa: tarefa.dados_tarefa 
          ? (typeof tarefa.dados_tarefa === 'string' ? JSON.parse(tarefa.dados_tarefa) : tarefa.dados_tarefa)
          : (tarefa.pop_step ? { pop_step: tarefa.pop_step } : { pop_step: '' })
      });
    }
  }, [tarefa]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Atualizar nome do analista quando selecionado
    if (name === 'analista_id') {
      const user = users.find(u => u.id == value);
      if (user) {
        setFormData(prev => ({
          ...prev,
          analista_nome: user.nome
        }));
      }
    }
  };

  const handlePopStepChange = (e) => {
    const slug = e.target.value;
    setFormData(prev => ({
      ...prev,
      dados_tarefa: {
        ...(prev.dados_tarefa || {}),
        pop_step: slug
      },
      // Reinicia os checklists ao trocar a etapa POP
      checklist_items: {},
      checklist_attachments: {}
    }));
  };

  // Ajusta fase automaticamente quando o tipo muda
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      fase: prev.tipo === 'migracao' ? 'fase_4' : 'fase_1'
    }));
  }, [formData.tipo]);

  const handleChecklistChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      checklist_items: {
        ...prev.checklist_items,
        [key]: value
      }
    }));
  };

  // Progresso global e por seção
  const getProgressStats = (sections) => {
    let total = 0;
    let done = 0;
    const perSection = {};
    sections.forEach(sec => {
      const items = sec.items || [];
      const secTotal = items.length;
      const secDone = items.filter(it => formData.checklist_items[it.key]).length;
      perSection[sec.title] = { total: secTotal, done: secDone };
      total += secTotal;
      done += secDone;
    });
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return { total, done, percent, perSection };
  };

  const toggleSection = (title) => {
    setExpandedSections(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const handleChecklistAddPhotos = (key, files) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files);

    const errors = [];
    const existingCount = (formData.checklist_attachments?.[key] || []).length;
    const remainingSlots = Math.max(0, MAX_IMAGES_PER_ITEM - existingCount);
    if (remainingSlots <= 0) {
      errors.push(`Limite de ${MAX_IMAGES_PER_ITEM} fotos atingido para este item.`);
      setAttachmentErrors(prev => ({ ...prev, [key]: errors }));
      return;
    }

    const validFiles = fileArray
      .filter(file => {
        if (file.size > MAX_IMAGE_SIZE) {
          errors.push(`Arquivo "${file.name}" excede 6MB.`);
          return false;
        }
        return true;
      })
      .slice(0, remainingSlots);

    const readers = validFiles.map(file => new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, dataUrl: reader.result });
      reader.readAsDataURL(file);
    }));
    Promise.all(readers).then(images => {
      setFormData(prev => ({
        ...prev,
        checklist_attachments: {
          ...prev.checklist_attachments,
          [key]: [...(prev.checklist_attachments?.[key] || []), ...images]
        }
      }));
      setAttachmentErrors(prev => ({ ...prev, [key]: errors }));
    });
  };

  const handleChecklistRemovePhoto = (key, index) => {
    setFormData(prev => {
      const current = prev.checklist_attachments?.[key] || [];
      const next = current.filter((_, i) => i !== index);
      return {
        ...prev,
        checklist_attachments: {
          ...prev.checklist_attachments,
          [key]: next
        }
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validação obrigatória: Site e Analista
      const errors = {};
      if (!formData.site_id) {
        errors.site_id = 'Selecione um Site para continuar.';
      }
      if (!formData.analista_id) {
        errors.analista_id = 'Selecione o Analista responsável.';
      }
      setValidationErrors(errors);
      if (Object.keys(errors).length > 0) {
        setLoading(false);
        return;
      }

      // Preparar dados para envio
      const dataToSubmit = {
        ...formData,
        equipamentos: JSON.stringify(formData.equipamentos),
        checklist_items: JSON.stringify(formData.checklist_items),
        checklist_attachments: JSON.stringify(formData.checklist_attachments)
      };

      // Definir fase automaticamente conforme tipo
      if (!dataToSubmit.fase) {
        dataToSubmit.fase = formData.tipo === 'migracao' ? 'fase_4' : 'fase_1';
      }

      // Gerar nome automático se não informado (campo removido da UI)
      if (!dataToSubmit.nome) {
        const faseNome = formData.fase ? `Fase ${formData.fase.split('_')[1]}` : (formData.tipo || 'Tarefa');
        const selectedSite = sites.find(s => String(s.id) === String(formData.site_id));
        const siteCode = selectedSite?.codigo || selectedSite?.sigla || formData.site_nome || 'Site';
        // Se existir etapa POP, inclui no nome para facilitar tracking
        const stepIdx = POP_STEPS.findIndex(s => s.slug === (formData.dados_tarefa?.pop_step));
        const stepLabel = stepIdx >= 0 ? ` - Etapa ${stepIdx + 1} (${POP_STEPS[stepIdx].nome})` : '';
        dataToSubmit.nome = `${siteCode} - ${faseNome}${stepLabel}`;
      }

      await onSubmit(dataToSubmit, { continueNext: false });
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar tarefa. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitContinue = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Validação obrigatória: Site e Analista
      const errors = {};
      if (!formData.site_id) {
        errors.site_id = 'Selecione um Site para continuar.';
      }
      if (!formData.analista_id) {
        errors.analista_id = 'Selecione o Analista responsável.';
      }
      setValidationErrors(errors);
      if (Object.keys(errors).length > 0) {
        setLoading(false);
        return;
      }

      const dataToSubmit = {
        ...formData,
        equipamentos: JSON.stringify(formData.equipamentos),
        checklist_items: JSON.stringify(formData.checklist_items),
        checklist_attachments: JSON.stringify(formData.checklist_attachments)
      };

      // Definir fase automaticamente conforme tipo
      if (!dataToSubmit.fase) {
        dataToSubmit.fase = formData.tipo === 'migracao' ? 'fase_4' : 'fase_1';
      }
      if (!dataToSubmit.nome) {
        const faseNome = formData.fase ? `Fase ${formData.fase.split('_')[1]}` : (formData.tipo || 'Tarefa');
        const selectedSite = sites.find(s => String(s.id) === String(formData.site_id));
        const siteCode = selectedSite?.codigo || selectedSite?.sigla || formData.site_nome || 'Site';
        const stepIdx = POP_STEPS.findIndex(s => s.slug === (formData.dados_tarefa?.pop_step));
        const stepLabel = stepIdx >= 0 ? ` - Etapa ${stepIdx + 1} (${POP_STEPS[stepIdx].nome})` : '';
        dataToSubmit.nome = `${siteCode} - ${faseNome}${stepLabel}`;
      }
      await onSubmit(dataToSubmit, { continueNext: true });
    } catch (error) {
      console.error('Erro ao salvar e continuar:', error);
      alert('Erro ao salvar tarefa. Verifique os dados e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const getChecklistSections = () => {
    // Se a etapa POP estiver selecionada e houver checklist específico, usar ele
    const popSlug = formData?.dados_tarefa?.pop_step;
    if (popSlug && POP_CHECKLISTS[popSlug]) {
      const def = POP_CHECKLISTS[popSlug];
      return [
        {
          title: def.title,
          items: def.items,
        },
      ];
    }

    // Fallback para estrutura genérica por tipo
    const sections = {
      preparacao: [
        {
          title: 'Etapas para Preparação do Site',
          items: [
            { key: 'prep_criar_pasta', label: 'Criar pasta do site dentro da pasta Rollout' },
            { key: 'prep_acessar_nnmi', label: 'Acessar ferramenta do Banco NMMi', link: 'https://nnm.servicos.bb.com.br/nnm/' },
            { key: 'prep_print_topologia', label: 'Coletar print da topologia e salvar na pasta do projeto' },
            { key: 'prep_coleta_info', label: 'Coleta de informações dos equipamentos (IPs, ranges, configs)' },
            { key: 'prep_executar_coleta', label: 'Executar programa de coleta (COLETA)' },
            { key: 'prep_port_mapping', label: 'Executar Port Mapping (configs na pasta entrada do Port Mapping)' },
            { key: 'prep_desenhar_topologia_atual', label: 'Desenhar topologia atual com base no Port Mapping (LLDP/CDP)' },
            { key: 'prep_desenhar_topologia_nova', label: 'Desenhar topologia nova (proposta)' },
            { key: 'prep_criar_atalho_survey', label: 'Criar atalho para pasta Site Survey dentro dos arquivos do projeto' },
            { key: 'prep_desenhar_bgp', label: 'Desenhar topologia lógica BGP da saída de internet' },
            { key: 'prep_email_consulta', label: 'Email de consulta (portas 10Mb, melhorias e uplink)' },
            { key: 'prep_criar_templates', label: 'Criar templates utilizando a ferramenta', link: '/template' },
            { key: 'prep_criar_scripts', label: 'Criar scripts adaptados (não apenas copiar; ajustar ao nº de portas)' },
            { key: 'prep_criar_mop', label: 'Criar documento MOP a ser enviado ao banco' }
          ]
        },
        {
          title: 'Atividades antes da Data de Preparação',
          items: [
            { key: 'prep_reuniao_bbts', label: 'Marcar reunião com a BBTS para explicar sobre o POP (Documento BBTS)' },
            { key: 'prep_reuniao_ponto_controle', label: 'Marcar reunião de ponto de controle com o ponto focal do banco' },
            { key: 'prep_autorizacoes', label: 'Verificar autorizações de entrada dos técnicos da BBTS' },
            { key: 'prep_informar_horario', label: 'Informar horário da manutenção' },
            { key: 'prep_identificar_infra', label: 'Identificar infraestrutura' },
            { key: 'prep_verificar_material', label: 'Verificar material' },
            { key: 'prep_identificar_equipamentos', label: 'Identificar equipamentos (antigos e novos)' },
            { key: 'prep_identificar_cabos', label: 'Identificar cabos' },
            { key: 'prep_montar_equipamentos', label: 'Montar equipamentos' },
            { key: 'prep_atualizar', label: 'Atualizar equipamentos' },
            { key: 'prep_onboarding', label: 'Preparar configurações de Onboarding (Pasta Scripts)' }
          ]
        }
      ],
      migracao: [
        {
          title: 'Dia da Migração',
          items: [
            { key: 'mig_retirar_antigos', label: 'Retirar equipamentos antigos e colocar novos' },
            { key: 'mig_empurrar_config', label: 'Empurrar configuração dos templates já criados na preparação' },
            { key: 'mig_validar_template', label: 'Validar se template foi aplicado com sucesso' },
            { key: 'mig_solicitar_testes', label: 'Solicitar testes' }
          ]
        }
      ]
    };

    return sections[formData.tipo] || [];
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Campos Nome e Descrição removidos conforme solicitação */}

      {/* Tipo definido pela tela anterior (somente leitura) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Tipo</label>
        <div className="inline-flex items-center px-3 py-1 rounded-full text-sm 
          bg-gray-100 text-gray-800 border border-gray-200">
          {formData.tipo === 'migracao' ? 'Migração' : 'Preparação'}
        </div>
      </div>

      {/* Etapa POP (filtrada pelo tipo) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Etapa POP</label>
        <select
          name="pop_step"
          value={(formData.dados_tarefa?.pop_step) || ''}
          onChange={handlePopStepChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Selecione a etapa do POP</option>
          {(formData.tipo === 'migracao' ? POP_STEPS.slice(10) : POP_STEPS.slice(0, 10)).map((step, idx) => (
            <option key={step.slug} value={step.slug}>{`Etapa ${formData.tipo === 'migracao' ? idx + 11 : idx + 1} - ${step.nome}`}</option>
          ))}
        </select>
      </div>

      {/* Fase definida automaticamente pelo tipo (somente leitura) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Fase</label>
        <div className="inline-flex items-center px-3 py-1 rounded-full text-sm 
          bg-gray-100 text-gray-800 border border-gray-200">
          {formData.tipo === 'migracao' ? 'Fase 4 — Dia da Migração' : 'Fase 1 — Preparação'}
        </div>
      </div>

      {/* Filtros alinhados (Analista e Busca de Site) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Analista Responsável</label>
          <select
            name="analista_id"
            value={formData.analista_id}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Selecione um analista</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.nome}</option>
            ))}
          </select>
          {validationErrors.analista_id && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.analista_id}</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Buscar Site</label>
          <input
            type="text"
            value={siteQuery}
            onChange={(e) => setSiteQuery(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            placeholder="Buscar site por sigla, código ou nome"
          />
        </div>
      </div>

      {/* Tempo Estimado removido conforme solicitação */}

      {/* Seleção de Site em formato de cards com busca/ordenação */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Selecione o Site</label>
        {/* Busca deslocada para o topo ao lado do Analista */}
        {validationErrors.site_id && (
          <p className="mb-2 text-sm text-red-600">{validationErrors.site_id}</p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {(sites
            .filter((s) => {
              const q = siteQuery.trim().toLowerCase();
              if (!q) return true;
              const code = (s.codigo || s.sigla || '').toLowerCase();
              const name = (s.nome || '').toLowerCase();
              return code.includes(q) || name.includes(q);
            })
            .sort((a, b) => {
              const aCode = (a.codigo || a.sigla || a.nome || '').toLowerCase();
              const bCode = (b.codigo || b.sigla || b.nome || '').toLowerCase();
              return aCode.localeCompare(bCode);
            }))
            .map((s) => {
            const selected = String(formData.site_id) === String(s.id);
            return (
              <button
                type="button"
                key={s.id}
                onClick={() => setFormData(prev => ({ ...prev, site_id: s.id, site_nome: s.nome }))}
                className={`text-left p-4 rounded-lg border transition-all ${selected ? 'border-blue-600 bg-blue-50 shadow' : 'border-gray-200 bg-white hover:shadow'}`}
              >
                <div className="text-sm text-gray-600">{s.codigo || s.sigla || 'Site'}</div>
                <div className="text-lg font-semibold text-gray-900">{s.nome}</div>
                <div className="mt-2 text-xs text-gray-500">Tipo: {s.tipo_site || 'normal'}</div>
                <div className="mt-1 text-xs text-gray-500">
                  {s.tipo_site === 'core' ? (
                    <>Core: {s.qtd_switch_core ?? 0}</>
                  ) : (
                    <>Dist.: {s.qtd_switch_distribuicao ?? 2} · Acesso: {s.qtd_switch_acesso ?? 2}</>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Checklist com estilo novo: progresso global e seções colapsáveis */}
      <div className={`transition-all duration-300 ${formData.site_id ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
        {(() => {
          const sections = getChecklistSections();
          if (sections.length === 0) return null;
          const stats = getProgressStats(sections);
          return (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Checklist de Atividades</label>

              {/* Barra de progresso global */}
              <div className="mb-4 bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-700">Progresso</div>
                  <div className="text-xs text-gray-500">{stats.done}/{stats.total}</div>
                </div>
                <div className="mt-2 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-2 bg-blue-600 rounded-full transition-all" style={{ width: `${stats.percent}%` }} />
                </div>
              </div>

              {/* Seções colapsáveis */}
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {sections.map((section, si) => {
                  const sec = stats.perSection[section.title] || { total: 0, done: 0 };
                  const percent = sec.total > 0 ? Math.round((sec.done / sec.total) * 100) : 0;
                  const isOpen = !!expandedSections[section.title];
                  return (
                    <div key={si} className="border border-gray-200 rounded-lg overflow-hidden bg-white">
                      <button
                        type="button"
                        onClick={() => toggleSection(section.title)}
                        className="w-full px-4 py-3 flex items-center justify-between bg-gray-50 hover:bg-gray-100"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-900 text-sm">{section.title}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-28 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div className={`h-2 ${percent === 100 ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${percent}%` }} />
                            </div>
                            <span className="text-xs text-gray-600">{sec.done}/{sec.total}</span>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500">{isOpen ? 'Ocultar' : 'Mostrar'}</span>
                      </button>

                      {isOpen && (
                        <div className="p-4 space-y-4">
                          {section.items.map((item, idx) => (
                            <div key={item.key} className="flex flex-col gap-2">
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1">
                                  <div className="text-sm text-gray-900">
                                    <span className="font-medium mr-2">{idx + 1}.</span>
                                    {item.label}
                                  </div>
                                  {item.link && (
                                    <a
                                      href={item.link}
                                      className="text-xs text-blue-600 hover:underline"
                                      target={item.link.startsWith('/') ? undefined : '_blank'}
                                      rel={item.link.startsWith('/') ? undefined : 'noreferrer'}
                                    >
                                      Abrir recurso
                                    </a>
                                  )}
                                </div>
                                <div className="pt-1">
                                  <input
                                    type="checkbox"
                                    id={item.key}
                                    checked={formData.checklist_items[item.key] || false}
                                    onChange={(e) => handleChecklistChange(item.key, e.target.checked)}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                  />
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <label className="text-xs text-gray-600">Evidências (fotos):</label>
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  onChange={(e) => handleChecklistAddPhotos(item.key, e.target.files)}
                                  className="text-xs"
                                />
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="text-xs text-gray-500">
                                  {(formData.checklist_attachments?.[item.key] || []).length}/{MAX_IMAGES_PER_ITEM} anexos
                                </div>
                                {attachmentErrors[item.key] && attachmentErrors[item.key].length > 0 && (
                                  <div className="text-xs text-red-600">{attachmentErrors[item.key].join(' · ')}</div>
                                )}
                              </div>

                              {(formData.checklist_attachments?.[item.key] || []).length > 0 && (
                                <div className="grid grid-cols-3 gap-2">
                                  {formData.checklist_attachments[item.key].map((img, i) => (
                                    <div key={i} className="relative border rounded overflow-hidden">
                                      <button type="button" onClick={() => setImagePreview({ open: true, src: img.dataUrl, name: img.name })}>
                                        <img src={img.dataUrl} alt={img.name} className="w-full h-20 object-cover" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleChecklistRemovePhoto(item.key, i)}
                                        className="absolute top-1 right-1 bg-white/80 text-xs px-1 rounded shadow"
                                      >
                                        Remover
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>

      {/* Modal de Zoom da Imagem */}
      <Modal
        isOpen={imagePreview.open}
        onClose={() => setImagePreview({ open: false, src: '', name: '' })}
        title={imagePreview.name || 'Pré-visualização'}
        size="lg"
      >
        <div className="flex items-center justify-center">
          {imagePreview.src && (
            <img src={imagePreview.src} alt={imagePreview.name} className="max-h-[70vh] object-contain" />
          )}
        </div>
      </Modal>

      {/* Observações */}
      <div>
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
          {loading ? 'Salvando...' : 'Salvar'}
        </button>
        <button
          type="button"
          onClick={handleSubmitContinue}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Salvando...' : 'Salvar e Continuar Próxima'}
        </button>
      </div>
    </form>
  );
}