/**
 * Service Layer para substituir o backend PHP
 * Implementa todas as funcionalidades do backend usando localDatabase
 */

import SupabaseService, { sessionStorage } from './supabaseService';

class RedeManService {
  constructor() {
    this.db = new SupabaseService();
  }

  // ===================================
  // AUTENTICAÇÃO
  // ===================================

  async login(email, password) {
    try {
      return await this.db.login(email, password);
    } catch (error) {
      throw new Error(error.message || 'Erro no login');
    }
  }

  async logout() {
    return await this.db.logout();
  }

  async getCurrentUser() {
    return await this.db.getCurrentUser();
  }

  // ===================================
  // USUÁRIOS (USERS)
  // ===================================

  async listUsers() {
    return await this.db.listUsers();
  }

  async getUser(id) {
    const result = await this.db.getById('users', parseInt(id));
    if (!result.data) {
      throw new Error('Usuário não encontrado');
    }
    return { data: { ...result.data, password: undefined } };
  }

  async createUser(userData) {
    return await this.db.createUser(userData);
  }

  async updateUser(id, userData) {
    const result = await this.db.update('users', parseInt(id), userData);
    return { data: result.data, message: 'Usuário atualizado com sucesso' };
  }

  async deleteUser(id) {
    await this.db.delete('users', parseInt(id));
    return { message: 'Usuário removido com sucesso' };
  }

  // ===================================
  // SITES (AGÊNCIAS)
  // ===================================

  async listSites(filters = {}) {
    const result = await this.db.getAll('sites', filters);
    return { data: result.data };
  }

  async getSite(id) {
    const result = await this.db.getById('sites', parseInt(id));
    if (!result.data) {
      throw new Error('Site não encontrado');
    }
    return { data: result.data };
  }

  async createSite(siteData) {
    // Verificar se código já existe
    const sites = await this.db.getAll('sites');
    const existing = sites.data.find(s => s.codigo === siteData.codigo);
    if (existing) {
      throw new Error('Código do site já existe');
    }

    const site = {
      codigo: siteData.codigo,
      nome: siteData.nome,
      cidade: siteData.cidade,
      estado: siteData.estado,
      campus: siteData.campus,
      sigla: siteData.sigla,
      tipo_site: siteData.tipo_site,
      qtd_switch_core: siteData.qtd_switch_core || 0,
      qtd_switch_distribuicao: siteData.qtd_switch_distribuicao || 2,
      qtd_switch_acesso: siteData.qtd_switch_acesso || 2,
      observacoes: siteData.observacoes || null,
      status: siteData.status || 'aguardando'
    };

    const result = await this.db.create('sites', site);
    
    // Criar projeto automaticamente
    await this.db.create('projetos', {
      nome: `Migração Site: ${site.nome}`,
      descricao: `Projeto de migração para o site ${site.sigla} - ${site.nome}`,
      status: 'planejamento',
      responsavel_id: siteData.responsavel_id || null,
      prioridade: 'media',
      site_id: result.data.id
    });

    return { data: result.data, message: 'Site e projeto associado criados com sucesso' };
  }

  async updateSite(id, siteData) {
    const result = await this.db.update('sites', parseInt(id), siteData);
    return { data: result.data, message: 'Site atualizado com sucesso' };
  }

  async deleteSite(id) {
    await this.db.delete('sites', parseInt(id));
    return { message: 'Site removido com sucesso' };
  }

  // ===================================
  // SWITCHES
  // ===================================

  async listSwitches(filters = {}) {
    const result = await this.db.getAll('switches', filters);
    return { data: result.data };
  }

  async getSwitch(id) {
    const result = await this.db.getById('switches', parseInt(id));
    if (!result.data) {
      throw new Error('Switch não encontrado');
    }
    return { data: result.data };
  }

  async createSwitch(switchData) {
    // Verificar se número de série já existe
    const switches = await this.db.getAll('switches');
    const existing = switches.data.find(s => s.numero_serie === switchData.numero_serie);
    if (existing) {
      throw new Error('Número de série já existe');
    }

    const swtch = {
      numero_serie: switchData.numero_serie,
      modelo: switchData.modelo,
      hostname: switchData.hostname || null,
      agencia_id: switchData.agencia_id || null,
      role: switchData.role || 'acesso',
      status: switchData.status || 'estoque',
      vrp_version: switchData.vrp_version || null,
      pat_version: switchData.pat_version || null,
      patrimonio_bb: switchData.patrimonio_bb || null,
      ip_gerenciamento: switchData.ip_gerenciamento || null,
      vlan_gerenciamento: switchData.vlan_gerenciamento || null,
      gateway: switchData.gateway || null,
      observacoes: switchData.observacoes || null
    };

    const result = await this.db.create('switches', swtch);
    return { data: result.data, message: 'Switch criado com sucesso' };
  }

  async updateSwitch(id, switchData) {
    const result = await this.db.update('switches', parseInt(id), switchData);
    return { data: result.data, message: 'Switch atualizado com sucesso' };
  }

  async deleteSwitch(id) {
    await this.db.delete('switches', parseInt(id));
    return { message: 'Switch removido com sucesso' };
  }

  // ===================================
  // PROJETOS
  // ===================================

  async listProjetos() {
    const result = await this.db.getAll('projetos');
    return { data: result.data };
  }

  async getProjeto(id) {
    const result = await this.db.getById('projetos', parseInt(id));
    if (!result.data) {
      throw new Error('Projeto não encontrado');
    }
    return { data: result.data };
  }

  async createProjeto(projetoData) {
    const projeto = {
      nome: projetoData.nome,
      descricao: projetoData.descricao || null,
      status: projetoData.status || 'planejamento',
      data_inicio: projetoData.data_inicio || null,
      data_fim_prevista: projetoData.data_fim_prevista || null,
      data_fim_real: projetoData.data_fim_real || null,
      responsavel_id: projetoData.responsavel_id || null,
      prioridade: projetoData.prioridade || 'media',
      observacoes: projetoData.observacoes || null
    };

    const result = await this.db.create('projetos', projeto);
    return { data: result.data, message: 'Projeto criado com sucesso' };
  }

  async updateProjeto(id, projetoData) {
    const result = await this.db.update('projetos', parseInt(id), projetoData);
    return { data: result.data, message: 'Projeto atualizado com sucesso' };
  }

  async deleteProjeto(id) {
    await this.db.delete('projetos', parseInt(id));
    return { message: 'Projeto removido com sucesso' };
  }

  // ===================================
  // TAREFAS
  // ===================================

  async listTarefas() {
    const result = await this.db.getAll('tarefas');
    return { data: result.data };
  }

  async getTarefa(id) {
    const result = await this.db.getById('tarefas', parseInt(id));
    if (!result.data) {
      throw new Error('Tarefa não encontrada');
    }
    return { data: result.data };
  }

  async createTarefa(tarefaData) {
    const tarefa = {
      nome: tarefaData.nome,
      descricao: tarefaData.descricao || null,
      tipo: tarefaData.tipo,
      fase: tarefaData.fase || null,
      subtarefa_de: tarefaData.subtarefa_de || null,
      analista_id: tarefaData.analista_id || null,
      analista_nome: tarefaData.analista_nome || null,
      status: tarefaData.status || 'pendente',
      prioridade: tarefaData.prioridade || 'media',
      tempo_estimado_minutos: tarefaData.tempo_estimado_minutos || 0,
      tempo_total_minutos: tarefaData.tempo_total_minutos || 0,
      data_inicio: tarefaData.data_inicio || null,
      data_conclusao: tarefaData.data_conclusao || null,
      dados_tarefa: tarefaData.dados_tarefa || null,
      checklist_items: tarefaData.checklist_items || null,
      site_id: tarefaData.site_id || null,
      site_nome: tarefaData.site_nome || null,
      equipamentos: tarefaData.equipamentos || null,
      ordem: tarefaData.ordem || 0,
      observacoes: tarefaData.observacoes || null
    };

    const result = await this.db.create('tarefas', tarefa);
    
    // Adicionar ao histórico
    await this.db.create('historico', {
      tarefa_id: result.data.id,
      acao: 'criada',
      campo_alterado: 'status',
      valor_novo: 'pendente',
      user_id: tarefaData.analista_id || null,
      user_nome: tarefaData.analista_nome || null
    });

    return { data: result.data, message: 'Tarefa criada com sucesso' };
  }

  async updateTarefa(id, tarefaData) {
    const result = await this.db.update('tarefas', parseInt(id), tarefaData);
    return { data: result.data, message: 'Tarefa atualizada com sucesso' };
  }

  async deleteTarefa(id) {
    await this.db.delete('tarefas', parseInt(id));
    return { message: 'Tarefa removida com sucesso' };
  }

  // ===================================
  // DISPONIBILIDADES
  // ===================================

  async listDisponibilidades() {
    const result = await this.db.getAll('disponibilidades');
    return { data: result.data };
  }

  async createDisponibilidade(disponibilidadeData) {
    const disponibilidade = {
      user_id: disponibilidadeData.user_id,
      dia_semana: disponibilidadeData.dia_semana,
      horario_inicio: disponibilidadeData.horario_inicio,
      horario_fim: disponibilidadeData.horario_fim,
      data_inicio: disponibilidadeData.data_inicio || null,
      data_fim: disponibilidadeData.data_fim || null,
      observacoes: disponibilidadeData.observacoes || null
    };

    const result = await this.db.create('disponibilidades', disponibilidade);
    return { data: result.data, message: 'Disponibilidade criada com sucesso' };
  }

  // ===================================
  // MANUTENÇÃO
  // ===================================

  async resetDatabase() {
    // Limpar todas as tabelas
    const tables = ['users', 'sites', 'switches', 'fluxos', 'projetos', 'planejamentos', 'preparacoes', 'checklists', 'implantacoes', 'disponibilidades', 'tarefas', 'time_logs', 'alocacoes', 'procedimentos', 'comentarios', 'anexos', 'historico'];
    
    for (const table of tables) {
      const records = await this.db.getAll(table);
      for (const record of records.data) {
        await this.db.delete(table, record.id);
      }
    }

    // Reinserir dados de exemplo
    await this.db.seedData();

    return { success: true, message: 'Base de dados limpa com sucesso' };
  }

  async healthCheck() {
    return {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        frontend: {
          name: 'Frontend App',
          status: 'active',
          version: '1.0.0'
        },
        database: {
          name: 'IndexedDB',
          status: 'active',
          version: 'Local Storage'
        }
      }
    };
  }
}

// Instância global
const redemanService = new RedeManService();

// Inicializar dados de exemplo na primeira carga
if (!localStorage.getItem('redeman_initialized')) {
  redemanService.db.seedData().then(() => {
    localStorage.setItem('redeman_initialized', 'true');
  });
}

export default redemanService;