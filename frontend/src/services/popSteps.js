// POP 25.1 - Etapas de migração (exemplo; ajuste conforme seu documento)
export const POP_STEPS = [
  { slug: 'planejamento-inicial', nome: 'Planejamento Inicial' },
  { slug: 'levantamento-site', nome: 'Levantamento do Site' },
  { slug: 'validacao-infra', nome: 'Validação de Infraestrutura' },
  { slug: 'inventario-switches', nome: 'Inventário de Switches' },
  { slug: 'preparacao-config', nome: 'Preparação de Configuração' },
  { slug: 'pre-checklist', nome: 'Checklist Pré-Migração' },
  { slug: 'janela-implantacao', nome: 'Agendamento de Janela' },
  { slug: 'backup-configs', nome: 'Backup de Configurações' },
  { slug: 'execucao-migracao', nome: 'Execução da Migração' },
  { slug: 'testes-pos', nome: 'Testes Pós-Migração' },
  { slug: 'documentacao', nome: 'Documentação' },
  { slug: 'validacao-negocio', nome: 'Validação com Negócio' },
  { slug: 'encerramento', nome: 'Encerramento do Projeto' }
];

export const totalSteps = POP_STEPS.length;

export function nextStepFromTasks(tasksForSite) {
  const completedSlugs = new Set(
    (tasksForSite || [])
      .filter(t => t.status === 'concluida' && t.dados_tarefa && t.dados_tarefa.pop_step)
      .map(t => String(t.dados_tarefa.pop_step))
  );
  for (let i = 0; i < POP_STEPS.length; i++) {
    const s = POP_STEPS[i];
    if (!completedSlugs.has(s.slug)) return { index: i, step: s };
  }
  return { index: POP_STEPS.length - 1, step: POP_STEPS[POP_STEPS.length - 1], allDone: true };
}

export function progressFromTasks(tasksForSite) {
  const completed = new Set(
    (tasksForSite || [])
      .filter(t => t.status === 'concluida' && t.dados_tarefa && t.dados_tarefa.pop_step)
      .map(t => String(t.dados_tarefa.pop_step))
  );
  const done = completed.size;
  const pct = Math.round((done / totalSteps) * 100);
  return { done, total: totalSteps, pct: Math.min(pct, 100) };
}

export function computeSiteStatusFromProgress(pct) {
  if (!pct || pct <= 0) return 'Planejamento';
  if (pct >= 100) return 'Concluído';
  return 'Em Andamento';
}