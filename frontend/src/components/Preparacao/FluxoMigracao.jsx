import { useState, useEffect } from 'react';
import { CheckSquare, Square, ChevronDown, ChevronRight, ExternalLink, Calendar, FileText, Users } from 'lucide-react';

export default function FluxoMigracao({ data, onSave }) {
  const [expandedSections, setExpandedSections] = useState({
    preparacao: true,
    atividades_previas: true,
    dia_preparacao: true,
    dia_migracao: true
  });

  const [tarefas, setTarefas] = useState({
    // PREPARAÇÃO
    prep_criar_pasta: false,
    prep_acessar_nnmi: false,
    prep_print_topologia: false,
    prep_coleta_info: false,
    prep_executar_coleta: false,
    prep_port_mapping: false,
    prep_desenhar_topologia_atual: false,
    prep_desenhar_topologia_nova: false,
    prep_criar_atalho_survey: false,
    prep_desenhar_bgp: false,
    prep_email_consulta: false,
    prep_criar_templates: false,
    prep_criar_scripts: false,
    prep_criar_mop: false,
    
    // ATIVIDADES PRÉVIAS
    prev_reuniao_bbts: false,
    prev_reuniao_ponto_focal: false,
    prev_autorizacoes: false,
    prev_informar_horario: false,
    
    // DIA DA PREPARAÇÃO
    dia_prep_identificar_infra: false,
    dia_prep_verificar_material: false,
    dia_prep_identificar_equipamentos: false,
    dia_prep_identificar_cabos: false,
    dia_prep_montar_equipamentos: false,
    dia_prep_atualizar: false,
    dia_prep_preparar_onboarding: false,
    
    // DIA DA MIGRAÇÃO
    dia_mig_retirar_antigos: false,
    dia_mig_empurrar_config: false,
    dia_mig_validar_template: false,
    dia_mig_solicitar_testes: false
  });

  useEffect(() => {
    if (data?.tarefas_migracao) {
      try {
        const parsed = typeof data.tarefas_migracao === 'string' 
          ? JSON.parse(data.tarefas_migracao) 
          : data.tarefas_migracao;
        setTarefas(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Erro ao carregar tarefas:', error);
      }
    }
  }, [data]);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const toggleTarefa = (key) => {
    setTarefas(prev => {
      const newTarefas = { ...prev, [key]: !prev[key] };
      if (onSave) {
        onSave({ tarefas_migracao: newTarefas });
      }
      return newTarefas;
    });
  };

  const CheckboxItem = ({ checked, onChange, children, indent = false }) => (
    <div 
      className={`flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer ${indent ? 'ml-6' : ''}`}
      onClick={onChange}
    >
      <div className="mt-0.5">
        {checked ? (
          <CheckSquare className="text-green-600" size={20} />
        ) : (
          <Square className="text-gray-400" size={20} />
        )}
      </div>
      <span className={`flex-1 text-sm ${checked ? 'text-gray-500 line-through' : 'text-gray-700'}`}>
        {children}
      </span>
    </div>
  );

  const Section = ({ title, sectionKey, icon: Icon, color, children }) => {
    const isExpanded = expandedSections[sectionKey];
    const totalTasks = children.filter(child => child.type === CheckboxItem).length;
    const completedTasks = children.filter((child, index) => {
      const taskKey = Object.keys(tarefas).filter(k => k.startsWith(sectionKey.substring(0, 4)))[index];
      return taskKey && tarefas[taskKey];
    }).length;
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return (
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden mb-4">
        <div 
          className={`flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors bg-gradient-to-r ${color}`}
          onClick={() => toggleSection(sectionKey)}
        >
          <div className="flex items-center gap-3">
            {isExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
            <Icon size={24} className="text-gray-700" />
            <div>
              <h3 className="font-bold text-gray-900">{title}</h3>
              <p className="text-xs text-gray-600 mt-0.5">
                {completedTasks} de {totalTasks} tarefas concluídas ({progress}%)
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm font-medium text-gray-700">{progress}%</span>
          </div>
        </div>
        
        {isExpanded && (
          <div className="p-4 space-y-1">
            {children}
          </div>
        )}
      </div>
    );
  };

  const LinkButton = ({ href, children }) => (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-xs"
      onClick={(e) => e.stopPropagation()}
    >
      {children}
      <ExternalLink size={12} />
    </a>
  );

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-2">Fluxo Sequencial de Migração</h2>
        <p className="text-sm text-gray-700">
          Acompanhe todas as etapas da migração do site. Marque cada tarefa conforme for concluindo.
        </p>
      </div>

      {/* FASE 1: PREPARAÇÃO */}
      <Section
        title="FASE 1 - Preparação (Migração de um Site)"
        sectionKey="preparacao"
        icon={FileText}
        color="from-purple-50 to-purple-100"
      >
        <CheckboxItem
          checked={tarefas.prep_criar_pasta}
          onChange={() => toggleTarefa('prep_criar_pasta')}
        >
          <strong>1.1. Criar pasta do site dentro da pasta Rollout</strong>
        </CheckboxItem>

        <CheckboxItem
          checked={tarefas.prep_acessar_nnmi}
          onChange={() => toggleTarefa('prep_acessar_nnmi')}
        >
          <strong>1.2. Acessar ferramenta do Banco NMMi</strong>
          <div className="mt-1">
            <LinkButton href="https://nnm.servicos.bb.com.br/nnm/">
              https://nnm.servicos.bb.com.br/nnm/
            </LinkButton>
          </div>
          <div className="text-xs text-gray-600 mt-1">
            Acessar site que será migrado para ter uma visão do trabalho e coletar os IPs ou range de IPs
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_print_topologia} 
          onChange={() => toggleTarefa('prep_print_topologia')}
          indent
        >
          Coletar print da topologia e colocar na pasta do projeto
        </CheckboxItem>

        <CheckboxItem
          checked={tarefas.prep_coleta_info}
          onChange={() => toggleTarefa('prep_coleta_info')}
        >
          <strong>1.3. Coleta de informações</strong>
          <div className="text-xs text-gray-600 mt-1">
            Após coletar os IPs ou range da rede de regência será necessário coletar as configurações dos equipamentos
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_executar_coleta} 
          onChange={() => toggleTarefa('prep_executar_coleta')}
          indent
        >
          Utilizar o programa de COLETA
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_port_mapping} 
          onChange={() => toggleTarefa('prep_port_mapping')}
          indent
        >
          Executar o programa de PortMapping (colocar todos os arquivos de configuração dentro da pasta entrada)
        </CheckboxItem>

        <CheckboxItem
          checked={tarefas.prep_desenhar_topologia_atual}
          onChange={() => toggleTarefa('prep_desenhar_topologia_atual')}
        >
          <strong>1.4. Topologia - Desenhar topologia atual</strong>
          <div className="text-xs text-gray-600 mt-1">
            Com base no portmapping (LLDP ou CDP)
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_desenhar_topologia_nova} 
          onChange={() => toggleTarefa('prep_desenhar_topologia_nova')}
          indent
        >
          Desenhar Topologia Nova (proposta)
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_criar_atalho_survey} 
          onChange={() => toggleTarefa('prep_criar_atalho_survey')}
          indent
        >
          Acessar pasta de Site Survey e criar atalho dentro da pasta do projeto
          <div className="text-xs text-gray-600 mt-1">
            Caso não tenha fotos, solicitar ao Líder Técnico
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_desenhar_bgp} 
          onChange={() => toggleTarefa('prep_desenhar_bgp')}
          indent
        >
          Desenhar Topologia lógica do BGP da saída de internet
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_email_consulta} 
          onChange={() => toggleTarefa('prep_email_consulta')}
        >
          <strong>5. Email de consulta</strong>
          <div className="text-xs text-gray-600 mt-1">
            Levantar portas em 10Mb e possíveis melhorias (ex: segunda fibra de uplink ou passagem de fibra para 10Gb)
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_criar_templates} 
          onChange={() => toggleTarefa('prep_criar_templates')}
        >
          <strong>6. Templates - Criar templates utilizando a ferramenta</strong>
          <div className="mt-1">
            <LinkButton href="/template">
              Abrir Template Generator
            </LinkButton>
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_criar_scripts} 
          onChange={() => toggleTarefa('prep_criar_scripts')}
        >
          <strong>7. Scripts</strong>
          <div className="text-xs text-gray-600 mt-1">
            Criar scripts com base nos já utilizados em outros sites (adaptar à realidade do site - nº de portas)
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prep_criar_mop} 
          onChange={() => toggleTarefa('prep_criar_mop')}
        >
          <strong>8. MOP</strong>
          <div className="text-xs text-gray-600 mt-1">
            Criar documento MOP que será enviado ao banco com as etapas da migração (seguir modelo aprovado)
          </div>
        </CheckboxItem>
      </Section>

      {/* ATIVIDADES PRÉVIAS */}
      <Section 
        title="Atividades ANTES da Data de Preparação" 
        sectionKey="atividades_previas"
        icon={Calendar}
        color="from-orange-50 to-orange-100"
      >
        <CheckboxItem 
          checked={tarefas.prev_reuniao_bbts} 
          onChange={() => toggleTarefa('prev_reuniao_bbts')}
        >
          <strong>Marcar reunião com a BBTS</strong>
          <div className="text-xs text-gray-600 mt-1">
            Explicar sobre o POP (Documento BBTS)
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prev_reuniao_ponto_focal} 
          onChange={() => toggleTarefa('prev_reuniao_ponto_focal')}
        >
          <strong>Marcar reunião de ponto de controle</strong>
          <div className="text-xs text-gray-600 mt-1">
            Com o ponto focal da localidade do banco (Alinhamento)
          </div>
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prev_autorizacoes} 
          onChange={() => toggleTarefa('prev_autorizacoes')}
          indent
        >
          Explicar a atividade, verificar autorizações de entrada dos técnicos da BBTS
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.prev_informar_horario} 
          onChange={() => toggleTarefa('prev_informar_horario')}
          indent
        >
          Informar o horário da manutenção
        </CheckboxItem>
      </Section>

      {/* DIA DA PREPARAÇÃO */}
      <Section 
        title="Data da Preparação da Migração (Documento BBTS)" 
        sectionKey="dia_preparacao"
        icon={Users}
        color="from-blue-50 to-blue-100"
      >
        <CheckboxItem 
          checked={tarefas.dia_prep_identificar_infra} 
          onChange={() => toggleTarefa('dia_prep_identificar_infra')}
        >
          Identificar infraestrutura
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_prep_verificar_material} 
          onChange={() => toggleTarefa('dia_prep_verificar_material')}
        >
          Verificar material
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_prep_identificar_equipamentos} 
          onChange={() => toggleTarefa('dia_prep_identificar_equipamentos')}
        >
          Identificar equipamentos (antigos e novos)
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_prep_identificar_cabos} 
          onChange={() => toggleTarefa('dia_prep_identificar_cabos')}
        >
          Identificar Cabos
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_prep_montar_equipamentos} 
          onChange={() => toggleTarefa('dia_prep_montar_equipamentos')}
        >
          Montar equipamentos
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_prep_atualizar} 
          onChange={() => toggleTarefa('dia_prep_atualizar')}
        >
          Atualizar
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_prep_preparar_onboarding} 
          onChange={() => toggleTarefa('dia_prep_preparar_onboarding')}
        >
          Preparar com configurações de Onboarding (Pasta Scripts)
        </CheckboxItem>
      </Section>

      {/* DIA DA MIGRAÇÃO */}
      <Section 
        title="Dia da Migração (Documento BBTS)" 
        sectionKey="dia_migracao"
        icon={CheckSquare}
        color="from-green-50 to-green-100"
      >
        <CheckboxItem 
          checked={tarefas.dia_mig_retirar_antigos} 
          onChange={() => toggleTarefa('dia_mig_retirar_antigos')}
        >
          Retirar equipamentos antigos e colocar novos
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_mig_empurrar_config} 
          onChange={() => toggleTarefa('dia_mig_empurrar_config')}
        >
          Empurrar configuração dos templates já criados na etapa de preparação
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_mig_validar_template} 
          onChange={() => toggleTarefa('dia_mig_validar_template')}
        >
          Validar se template foi aplicado com sucesso
        </CheckboxItem>

        <CheckboxItem 
          checked={tarefas.dia_mig_solicitar_testes} 
          onChange={() => toggleTarefa('dia_mig_solicitar_testes')}
        >
          Solicitar testes
        </CheckboxItem>
      </Section>

      {/* Resumo Geral */}
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-6 border border-gray-200">
        <h3 className="font-bold text-gray-900 mb-4">Resumo do Progresso</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">
              {Object.keys(tarefas).filter(k => k.startsWith('prep_') && tarefas[k]).length}
              /{Object.keys(tarefas).filter(k => k.startsWith('prep_')).length}
            </div>
            <div className="text-sm text-gray-600">Preparação</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-orange-600">
              {Object.keys(tarefas).filter(k => k.startsWith('prev_') && tarefas[k]).length}
              /{Object.keys(tarefas).filter(k => k.startsWith('prev_')).length}
            </div>
            <div className="text-sm text-gray-600">Atividades Prévias</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600">
              {Object.keys(tarefas).filter(k => k.startsWith('dia_prep_') && tarefas[k]).length}
              /{Object.keys(tarefas).filter(k => k.startsWith('dia_prep_')).length}
            </div>
            <div className="text-sm text-gray-600">Dia Preparação</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-green-600">
              {Object.keys(tarefas).filter(k => k.startsWith('dia_mig_') && tarefas[k]).length}
              /{Object.keys(tarefas).filter(k => k.startsWith('dia_mig_')).length}
            </div>
            <div className="text-sm text-gray-600">Dia Migração</div>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-300">
          <div className="flex justify-between items-center">
            <span className="text-gray-700 font-medium">Progresso Total:</span>
            <span className="text-2xl font-bold text-gray-900">
              {Object.values(tarefas).filter(v => v).length}/{Object.keys(tarefas).length} 
              ({Math.round((Object.values(tarefas).filter(v => v).length / Object.keys(tarefas).length) * 100)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}