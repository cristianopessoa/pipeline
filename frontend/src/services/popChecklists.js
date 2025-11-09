// Checklist por Etapa POP 25.1
// Ajuste os itens conforme seu documento oficial do POP

export const POP_CHECKLISTS = {
  // 1. Planejamento Inicial / Pastas
  'planejamento-inicial': {
    title: 'Planejamento Inicial',
    items: [
      { key: 'prep_criar_pasta', label: 'Criar pasta do site dentro da pasta Rollout' },
    ],
  },

  // 2. Levantamento do Site / NMMi e Topologia Inicial
  'levantamento-site': {
    title: 'Levantamento do Site',
    items: [
      { key: 'prep_acessar_nnmi', label: 'Acessar ferramenta do Banco NMMi', link: 'https://nnm.servicos.bb.com.br/nnm/' },
      { key: 'prep_acessar_site', label: 'Acessar site a ser migrado e coletar IPs/ranges' },
      { key: 'prep_print_topologia', label: 'Coletar print da topologia e salvar na pasta do projeto' },
    ],
  },

  // 3. Coleta de Informações / Port Mapping
  'inventario-switches': {
    title: 'Coleta de Informações e Port Mapping',
    items: [
      { key: 'prep_coleta_info', label: 'Coletar configurações dos equipamentos (IPs, ranges, configs)' },
      { key: 'prep_executar_coleta', label: 'Executar programa de coleta (COLETA)' },
      { key: 'prep_port_mapping', label: 'Executar Port Mapping (configs na pasta entrada do Port Mapping)' },
    ],
  },

  // 4. Topologia (Atual e Proposta) + Site Survey + BGP
  'validacao-infra': {
    title: 'Topologia Atual e Proposta',
    items: [
      { key: 'prep_desenhar_topologia_atual', label: 'Desenhar topologia atual com base no Port Mapping (LLDP/CDP)' },
      { key: 'prep_desenhar_topologia_nova', label: 'Desenhar topologia nova (proposta)' },
      { key: 'prep_criar_atalho_survey', label: 'Criar atalho para pasta Site Survey dentro dos arquivos do projeto' },
      { key: 'prep_solicitar_fotos', label: 'Solicitar fotos ao Banco caso não existam (via Líder Técnico)' },
      { key: 'prep_desenhar_bgp', label: 'Desenhar topologia lógica BGP da saída de internet' },
    ],
  },

  // 5. Email de Consulta (Portas 10Mb, melhorias, segunda fibra, 10Gb)
  'pre-checklist': {
    title: 'Consultas e Pré-Preparação',
    items: [
      { key: 'prep_email_consulta', label: 'Enviar email de consulta (portas 10Mb, melhorias, segunda fibra, 10Gb)' },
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
      { key: 'prep_onboarding', label: 'Preparar configurações de Onboarding (Pasta Scripts)' },
    ],
  },

  // 6. Templates
  'preparacao-config': {
    title: 'Templates e Scripts',
    items: [
      { key: 'prep_criar_templates', label: 'Criar templates utilizando a ferramenta', link: 'http://160.238.217.14:3001/interface.html' },
      { key: 'prep_criar_scripts', label: 'Criar scripts adaptados à realidade do site (nº de portas)' },
      { key: 'prep_criar_mop', label: 'Criar documento MOP com as etapas da migração (modelo aprovado)' },
    ],
  },

  // 7. Janela
  'janela-implantacao': {
    title: 'Agendamento de Janela',
    items: [
      { key: 'janela_agendada', label: 'Agendar e confirmar janela de implantação' },
      { key: 'janela_comunicada', label: 'Comunicar horários e procedimentos às equipes' },
    ],
  },

  // 8. Backup
  'backup-configs': {
    title: 'Backup de Configurações',
    items: [
      { key: 'bk_configs', label: 'Backup das configurações atuais (Cisco/Huawei)' },
      { key: 'bk_validacao', label: 'Validar integridade dos backups' },
    ],
  },

  // 9. Execução (Dia da Migração)
  'execucao-migracao': {
    title: 'Dia da Migração',
    items: [
      { key: 'mig_retirar_antigos', label: 'Retirar equipamentos antigos e colocar novos' },
      { key: 'mig_empurrar_config', label: 'Empurrar configuração dos templates criados na preparação' },
      { key: 'mig_validar_template', label: 'Validar se template foi aplicado com sucesso' },
      { key: 'mig_solicitar_testes', label: 'Solicitar testes' },
    ],
  },

  // 10. Testes Pós-Migração
  'testes-pos': {
    title: 'Testes Pós-Migração',
    items: [
      { key: 'pos_testes_conect', label: 'Testar conectividade e serviços' },
      { key: 'pos_bgp', label: 'Validar topologia lógica BGP' },
      { key: 'pos_ajustes', label: 'Aplicar ajustes finais' },
    ],
  },

  // 11. Documentação
  'documentacao': {
    title: 'Documentação Final',
    items: [
      { key: 'doc_diagramas', label: 'Atualizar diagramas e Port Mapping' },
      { key: 'doc_registros', label: 'Registrar evidências e resultados' },
    ],
  },

  // 12. Validação com Negócio
  'validacao-negocio': {
    title: 'Validação com o Negócio',
    items: [
      { key: 'vn_go_nogo', label: 'Obter GO/NO-GO do negócio' },
      { key: 'vn_aceite', label: 'Termo de aceite e aprovação' },
    ],
  },

  // 13. Encerramento
  'encerramento': {
    title: 'Encerramento do Projeto',
    items: [
      { key: 'end_revisao', label: 'Revisão final e lições aprendidas' },
      { key: 'end_entregas', label: 'Entregar documentação final' },
    ],
  },
};