import React, { useMemo, useState } from 'react';
import { CheckSquare, Square, ExternalLink, Calendar, FileText, Users, GitBranch, Network, Settings, ClipboardList } from 'lucide-react';
import FileUpload from '../common/FileUpload';

const Section = ({ title, description, icon: Icon, children, expanded, onToggle, progress }) => {
  return (
    <div className="card overflow-hidden">
      <button
        onClick={onToggle}
        className="btn btn-secondary w-full text-left flex items-start justify-between"
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-primary-50 border border-primary-200">
            <Icon className="text-primary-600" size={20} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
            {description && <p className="text-sm text-gray-600 mt-0.5">{description}</p>}
          </div>
        </div>
        <div className="min-w-[140px]">
          <div className="flex items-center justify-end gap-2">
            <div className="w-24 h-2 bg-gray-200 rounded">
              <div className="h-2 bg-primary-600 rounded" style={{ width: `${progress}%` }} />
            </div>
            <span className="text-xs text-gray-600">{Math.round(progress)}%</span>
          </div>
        </div>
      </button>
      {expanded && (
        <div className="p-4 border-t border-gray-200">
          {children}
        </div>
      )}
    </div>
  );
};

const CheckboxItem = ({ checked, onChange, children }) => (
  <label
    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${checked ? 'border-success-300 bg-success-50' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
  >
    <input type="checkbox" className="hidden" checked={checked} onChange={onChange} />
    {checked ? <CheckSquare className="text-success-600" size={18} /> : <Square className="text-gray-400" size={18} />}
    <div className="text-sm text-gray-800">
      {children}
    </div>
  </label>
);

const LinkButton = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="btn btn-primary inline-flex items-center gap-1 text-xs"
    onClick={(e) => e.stopPropagation()}
  >
    {children}
    <ExternalLink size={12} />
  </a>
);

export default function HuaweiSwitchChecklist() {
  const [expanded, setExpanded] = useState({
    fase1: true,
    fase2: true,
    fase3: true,
    fase4: true,
    fase5: true,
    fase6: true,
    fase7: true,
  });

  const [files, setFiles] = useState({
    nnmi_evidencias: null,
    port_mapping_doc: null,
    equipamentos_doc: null,
    template_arquivo: null,
    imaster_import_log: null,
    scripts_zip: null,
    mop_pdf: null,
  });

  const [tasks, setTasks] = useState({
    // Fase 1 - Iniciação e Planejamento
    f1_acessar_nnmi: false,
    f1_coletar_topologia: false,
    f1_confirmar_dados_site: false,

    // Fase 2 - Coleta de Dados e Port Mapping
    f2_executar_coleta: false,
    f2_port_mapping: false,
    f2_validar_mop_preliminar: false,

    // Fase 3 - Documentação de Equipamentos
    f3_listar_equipamentos_antigos: false,
    f3_listar_equipamentos_novos: false,
    f3_coletar_serials_e_fotos: false,

    // Fase 4 - Geração do Template
    f4_param_vlan: false,
    f4_param_bgp: false,
    f4_param_dhcp_relay: false,
    f4_gerar_template: false,

    // Fase 5 - Preparação no iMaster
    f5_importar_template: false,
    f5_ajustes_finais: false,
    f5_validacao_pre_implantacao: false,

    // Fase 6 - Desenvolvimento de Scripts
    f6_gerar_scripts: false,
    f6_revisar_scripts: false,
    f6_testar_lab: false,

    // Fase 7 - Elaboração do MOP
    f7_redigir_mop: false,
    f7_revisar_mop: false,
    f7_publicar_mop: false,
  });

  const toggle = (key) => setTasks(prev => ({ ...prev, [key]: !prev[key] }));
  const setFile = (id, file) => setFiles(prev => ({ ...prev, [id]: file }));
  const removeFile = (id) => setFiles(prev => ({ ...prev, [id]: null }));

  const phaseProgress = useMemo(() => {
    const groups = {
      fase1: ['f1_acessar_nnmi', 'f1_coletar_topologia', 'f1_confirmar_dados_site'],
      fase2: ['f2_executar_coleta', 'f2_port_mapping', 'f2_validar_mop_preliminar'],
      fase3: ['f3_listar_equipamentos_antigos', 'f3_listar_equipamentos_novos', 'f3_coletar_serials_e_fotos'],
      fase4: ['f4_param_vlan', 'f4_param_bgp', 'f4_param_dhcp_relay', 'f4_gerar_template'],
      fase5: ['f5_importar_template', 'f5_ajustes_finais', 'f5_validacao_pre_implantacao'],
      fase6: ['f6_gerar_scripts', 'f6_revisar_scripts', 'f6_testar_lab'],
      fase7: ['f7_redigir_mop', 'f7_revisar_mop', 'f7_publicar_mop'],
    };
    const calc = (keys) => {
      const done = keys.filter(k => tasks[k]).length;
      return keys.length ? (done / keys.length) * 100 : 0;
    };
    return Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, calc(v)]));
  }, [tasks]);

  const totalProgress = useMemo(() => {
    const values = Object.values(tasks);
    const done = values.filter(Boolean).length;
    return values.length ? Math.round((done / values.length) * 100) : 0;
  }, [tasks]);

  return (
    <div className="space-y-6">
      <div className="card border border-primary-200">
        <h2 className="text-xl font-bold text-gray-900">Checklist de Migração de Switches Huawei</h2>
        <p className="text-sm text-gray-700 mt-1">7 fases alinhadas ao manual, com subtarefas, links e uploads.</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="w-48 h-2 bg-gray-200 rounded">
            <div className="h-2 bg-primary-600 rounded" style={{ width: `${totalProgress}%` }} />
          </div>
          <span className="text-sm font-medium text-gray-700">Progresso total: {totalProgress}%</span>
        </div>
      </div>

      {/* FASE 1 */}
      <Section
        title="Fase 1 - Iniciação e Planejamento da Topologia"
        description="Acesso ao NNMI, coleta de topologia e confirmação de dados do site."
        icon={Network}
        expanded={expanded.fase1}
        onToggle={() => setExpanded(prev => ({ ...prev, fase1: !prev.fase1 }))}
        progress={phaseProgress.fase1 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f1_acessar_nnmi} onChange={() => toggle('f1_acessar_nnmi')}>
            Acessar NNMI <LinkButton href="https://nnm.servicos.bb.com.br/nnm/">NNMI</LinkButton>
          </CheckboxItem>
          <CheckboxItem checked={tasks.f1_coletar_topologia} onChange={() => toggle('f1_coletar_topologia')}>
            Coletar topologia atual e registrar evidências
          </CheckboxItem>
          <CheckboxItem checked={tasks.f1_confirmar_dados_site} onChange={() => toggle('f1_confirmar_dados_site')}>
            Confirmar sigla, código e informações do site
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload de evidências NNMI</label>
            <FileUpload id="nnmi_evidencias" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.nnmi_evidencias} onRemove={removeFile} />
          </div>
        </div>
      </Section>

      {/* FASE 2 */}
      <Section
        title="Fase 2 - Coleta de Dados e Mapeamento de Portas"
        description="Execução de coleta, Port Mapping e validação do MOP preliminar."
        icon={ClipboardList}
        expanded={expanded.fase2}
        onToggle={() => setExpanded(prev => ({ ...prev, fase2: !prev.fase2 }))}
        progress={phaseProgress.fase2 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f2_executar_coleta} onChange={() => toggle('f2_executar_coleta')}>
            Executar coleta de dados de rede (endereços, serviços)
          </CheckboxItem>
          <CheckboxItem checked={tasks.f2_port_mapping} onChange={() => toggle('f2_port_mapping')}>
            Realizar Port Mapping e validar portas críticas
          </CheckboxItem>
          <CheckboxItem checked={tasks.f2_validar_mop_preliminar} onChange={() => toggle('f2_validar_mop_preliminar')}>
            Validar MOP preliminar com equipe
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload de Port Mapping/MOP preliminar</label>
            <FileUpload id="port_mapping_doc" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.port_mapping_doc} onRemove={removeFile} />
          </div>
        </div>
      </Section>

      {/* FASE 3 */}
      <Section
        title="Fase 3 - Documentação de Equipamentos"
        description="Inventário de equipamentos antigos e novos, SNs e evidências."
        icon={Users}
        expanded={expanded.fase3}
        onToggle={() => setExpanded(prev => ({ ...prev, fase3: !prev.fase3 }))}
        progress={phaseProgress.fase3 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f3_listar_equipamentos_antigos} onChange={() => toggle('f3_listar_equipamentos_antigos')}>
            Listar equipamentos antigos (modelo, SN)
          </CheckboxItem>
          <CheckboxItem checked={tasks.f3_listar_equipamentos_novos} onChange={() => toggle('f3_listar_equipamentos_novos')}>
            Listar equipamentos novos (modelo, SN)
          </CheckboxItem>
          <CheckboxItem checked={tasks.f3_coletar_serials_e_fotos} onChange={() => toggle('f3_coletar_serials_e_fotos')}>
            Coletar seriais e fotos para registro
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload da documentação de equipamentos</label>
            <FileUpload id="equipamentos_doc" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.equipamentos_doc} onRemove={removeFile} />
          </div>
        </div>
      </Section>

      {/* FASE 4 */}
      <Section
        title="Fase 4 - Geração do Template"
        description="Gerar template com VLANs, BGP e DHCP Relay."
        icon={FileText}
        expanded={expanded.fase4}
        onToggle={() => setExpanded(prev => ({ ...prev, fase4: !prev.fase4 }))}
        progress={phaseProgress.fase4 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f4_param_vlan} onChange={() => toggle('f4_param_vlan')}>
            Definir parâmetros de VLANs
          </CheckboxItem>
          <CheckboxItem checked={tasks.f4_param_bgp} onChange={() => toggle('f4_param_bgp')}>
            Definir parâmetros de BGP
          </CheckboxItem>
          <CheckboxItem checked={tasks.f4_param_dhcp_relay} onChange={() => toggle('f4_param_dhcp_relay')}>
            Definir parâmetros de DHCP Relay
          </CheckboxItem>
          <CheckboxItem checked={tasks.f4_gerar_template} onChange={() => toggle('f4_gerar_template')}>
            Gerar template <LinkButton href="/template">Abrir Template Generator</LinkButton>
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload do template gerado</label>
            <FileUpload id="template_arquivo" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.template_arquivo} onRemove={removeFile} />
          </div>
        </div>
      </Section>

      {/* FASE 5 */}
      <Section
        title="Fase 5 - Preparação no iMaster"
        description="Importar no iMaster e executar ajustes finais."
        icon={Settings}
        expanded={expanded.fase5}
        onToggle={() => setExpanded(prev => ({ ...prev, fase5: !prev.fase5 }))}
        progress={phaseProgress.fase5 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f5_importar_template} onChange={() => toggle('f5_importar_template')}>
            Importar template no iMaster <LinkButton href="https://imaster.example.local">iMaster</LinkButton>
          </CheckboxItem>
          <CheckboxItem checked={tasks.f5_ajustes_finais} onChange={() => toggle('f5_ajustes_finais')}>
            Executar ajustes finais e validações
          </CheckboxItem>
          <CheckboxItem checked={tasks.f5_validacao_pre_implantacao} onChange={() => toggle('f5_validacao_pre_implantacao')}>
            Validar conformidade pré-implantação
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload de log/relatório de importação</label>
            <FileUpload id="imaster_import_log" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.imaster_import_log} onRemove={removeFile} />
          </div>
        </div>
      </Section>

      {/* FASE 6 */}
      <Section
        title="Fase 6 - Desenvolvimento de Scripts de Migração"
        description="Gerar, revisar e testar scripts de migração."
        icon={GitBranch}
        expanded={expanded.fase6}
        onToggle={() => setExpanded(prev => ({ ...prev, fase6: !prev.fase6 }))}
        progress={phaseProgress.fase6 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f6_gerar_scripts} onChange={() => toggle('f6_gerar_scripts')}>
            Gerar scripts de migração
          </CheckboxItem>
          <CheckboxItem checked={tasks.f6_revisar_scripts} onChange={() => toggle('f6_revisar_scripts')}>
            Revisar e aprovar scripts
          </CheckboxItem>
          <CheckboxItem checked={tasks.f6_testar_lab} onChange={() => toggle('f6_testar_lab')}>
            Testar scripts em ambiente de laboratório
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload dos scripts (zip)</label>
            <FileUpload id="scripts_zip" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.scripts_zip} onRemove={removeFile} />
          </div>
        </div>
      </Section>

      {/* FASE 7 */}
      <Section
        title="Fase 7 - Elaboração do MOP"
        description="Redação, revisão e publicação do MOP final."
        icon={Calendar}
        expanded={expanded.fase7}
        onToggle={() => setExpanded(prev => ({ ...prev, fase7: !prev.fase7 }))}
        progress={phaseProgress.fase7 || 0}
      >
        <div className="space-y-2">
          <CheckboxItem checked={tasks.f7_redigir_mop} onChange={() => toggle('f7_redigir_mop')}>
            Redigir MOP com etapas detalhadas
          </CheckboxItem>
          <CheckboxItem checked={tasks.f7_revisar_mop} onChange={() => toggle('f7_revisar_mop')}>
            Revisar MOP com equipe e aprovação
          </CheckboxItem>
          <CheckboxItem checked={tasks.f7_publicar_mop} onChange={() => toggle('f7_publicar_mop')}>
            Publicar e disponibilizar MOP
          </CheckboxItem>
          <div className="pt-2">
            <label className="text-xs text-gray-600">Upload do MOP (PDF)</label>
            <FileUpload id="mop_pdf" onUpload={(id, f) => setFile(id, f)} uploadedFile={files.mop_pdf} onRemove={removeFile} />
          </div>
        </div>
      </Section>
    </div>
  );
}

