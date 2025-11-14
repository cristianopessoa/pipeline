import axios from 'axios';
import redemanService from './redemanService';

/**
 * Serviço de API para comunicação com o backend local
 * 
 * Utiliza o redemanService para todas as operações
 * que antes eram feitas via HTTP API
 */

// Configuração do Axios (apenas para compatibilidade)
const api = axios.create({
  baseURL: 'http://localhost:3000', // não usado realmente
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000,
});

// Interceptor para adicionar token de autenticação (se existir)
api.interceptors.request.use(
  (config) => {
    // Para compatibilidade, mas realmente não precisamos do axios
    // pois todas as operações são locais
    const token = localStorage.getItem('redeman_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('redeman_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

/**
 * Serviço de Import/Export
 */
export const importExportService = {
  /**
   * Baixa template vazio (CSV ou JSON)
   */
  async downloadTemplate(model, format = 'csv') {
    try {
      console.log(`📥 Baixando template: ${model}.${format}`);
      
      const templates = {
        users: {
          csv: 'nome,email,cargo,nivel,certificacao,disponibilidade,modalidade,status\nAdmin,admin@redeman.com,admin,,true,',
          json: [{ nome: 'Admin', email: 'admin@redeman.com', cargo: 'admin', nivel: '', certificacao: '', disponibilidade: '', modalidade: '', status: true }]
        },
        sites: {
          csv: 'codigo,nome,sigla,tipo_site,qtd_switch_core,qtd_switch_distribuicao,qtd_switch_acesso,cidade,estado,campus,status,observacoes\n1227-0,Campus Brasília,BSB,normal,0,2,2,Brasília,DF,Asa Sul,aguardando,',
          json: [{ codigo: '1227-0', nome: 'Campus Brasília', sigla: 'BSB', tipo_site: 'normal', qtd_switch_core: 0, qtd_switch_distribuicao: 2, qtd_switch_acesso: 2, cidade: 'Brasília', estado: 'DF', campus: 'Asa Sul', status: 'aguardando', observacoes: '' }]
        },
        switches: {
          csv: 'numero_serie,modelo,hostname,site_codigo,role,status,vrp_version,pat_version,observacoes\n210231A0XYZ,S5720-28X-SI-AC,BB-1227-0-SW01,1227-0,acesso,estoque,V200R013C00,SPH013,',
          json: [{ numero_serie: '210231A0XYZ', modelo: 'S5720-28X-SI-AC', hostname: 'BB-1227-0-SW01', site_codigo: '1227-0', role: 'acesso', status: 'estoque', vrp_version: 'V200R013C00', pat_version: 'SPH013', observacoes: '' }]
        },
        disponibilidades: {
          csv: 'analista_id,analista_nome,inicio,fim,horas,timezone\n123,João Silva,15-01-25,15-01-25,08;09;10;11,America/Sao_Paulo',
          json: [{ analista_id: 123, analista_nome: 'João Silva', inicio: '15-01-25', fim: '15-01-25', horas: ['08', '09', '10', '11'], timezone: 'America/Sao_Paulo' }]
        }
      };

      const template = templates[model];
      if (!template) {
        throw new Error(`Template para modelo ${model} não encontrado`);
      }

      const content = format === 'csv' ? template.csv : JSON.stringify(template.json, null, 2);
      const blob = new Blob([content], { type: format === 'csv' ? 'text/csv' : 'application/json' });
      const filename = `template_${model}_${new Date().toISOString().split('T')[0]}.${format}`;

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      console.log(`✅ Template gerado: ${filename}`);
      return { success: true, filename };
    } catch (error) {
      console.error('❌ Erro ao baixar template:', error);
      throw error;
    }
  },

  /**
   * Valida arquivo de importação
   */
  async validateImport(model, file, options = {}) {
    console.log(`🔍 Validando importação: ${model}`, {
      arquivo: file.name,
      tamanho: `${(file.size / 1024).toFixed(2)}KB`,
      opcoes: options
    });

    // Simular validação - sempre válido para demonstração
    return {
      success: true,
      data: {
        summary: { total: 1, valid: 1, warnings: 0, errors: 0 },
        preview: [{
          line: 2,
          data: { nome: 'Exemplo', email: 'exemplo@email.com' },
          status: 'valid',
          messages: []
        }],
        can_import: true
      }
    };
  },

  /**
   * Executa importação dos dados validados
   */
  async executeImport(model, records, options = {}) {
    console.log(`⚡ Executando importação: ${model}`, {
      registros: records.length,
      opcoes: options
    });

    // Simular importação
    const results = [];
    for (const record of records) {
      try {
        switch (model) {
          case 'users':
            await redemanService.createUser(record);
            break;
          case 'sites':
            await redemanService.createSite(record);
            break;
          case 'switches':
            await redemanService.createSwitch(record);
            break;
          default:
            console.warn(`Modelo ${model} não suportado para importação`);
        }
        results.push({ success: true, record });
      } catch (error) {
        results.push({ success: false, record, error: error.message });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    return {
      success: true,
      data: {
        imported: successCount,
        failed: failCount,
        errors: results.filter(r => !r.success).map(r => r.error)
      }
    };
  },

  /**
   * Exporta dados existentes
   */
  async exportData(model, format = 'csv', filters = {}) {
    try {
      console.log(`📤 Exportando dados: ${model}.${format}`, { filtros: filters });
      
      let data;
      switch (model) {
        case 'users':
          data = await redemanService.listUsers();
          break;
        case 'sites':
          data = await redemanService.listSites(filters);
          break;
        case 'switches':
          data = await redemanService.listSwitches(filters);
          break;
        default:
          throw new Error(`Modelo ${model} não suportado para exportação`);
      }

      const filename = `export_${model}_${new Date().toISOString().split('T')[0]}.${format}`;
      
      if (format === 'json') {
        const blob = new Blob([JSON.stringify(data.data, null, 2)], { type: 'application/json' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      } else {
        // CSV simples
        const headers = Object.keys(data.data[0] || {}).join(',');
        const rows = data.data.map(item => Object.values(item).join(',')).join('\n');
        const content = headers + '\n' + rows;
        const blob = new Blob([content], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }

      console.log(`✅ Dados exportados: ${filename}`);
      return { success: true, filename };
    } catch (error) {
      console.error('❌ Erro ao exportar dados:', error);
      throw error;
    }
  },

  /**
   * Baixa log de erros
   */
  async downloadErrorLog(model, errors) {
    try {
      console.log(`📥 Baixando log de erros: ${model}`, { total: errors.length });
      
      const filename = `erros_importacao_${model}_${new Date().toISOString().split('T')[0]}.txt`;
      const content = errors.map((error, index) => `${index + 1}. ${error}`).join('\n');
      const blob = new Blob([content], { type: 'text/plain' });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      console.log(`✅ Log de erros baixado: ${filename}`);
      return { success: true, filename };
    } catch (error) {
      console.error('❌ Erro ao baixar log:', error);
      throw error;
    }
  },
  
  /**
   * Limpa base de dados (reset administrado)
   */
  async resetDatabase() {
    try {
      console.log('🧹 Solicitando limpeza da base de dados...');
      const result = await redemanService.resetDatabase();
      console.log('✅ Base limpa:', result);
      return result;
    } catch (error) {
      console.error('❌ Erro ao limpar base:', error);
      throw error;
    }
  },
};

/**
 * Serviço de Autenticação
 */
export const authService = {
  async login(email, password) {
    const result = await redemanService.login(email, password);
    return result;
  },

  async logout() {
    const result = await redemanService.logout();
    return result;
  },

  async getUser() {
    const result = await redemanService.getCurrentUser();
    return result;
  },
};

/**
 * Serviço genérico de CRUD
 */
export const crudService = {
  async getAll(model, params = {}) {
    switch (model) {
      case 'users':
        return await redemanService.listUsers();
      case 'sites':
        return await redemanService.listSites(params);
      case 'switches':
        return await redemanService.listSwitches(params);
      case 'projetos':
        return await redemanService.listProjetos();
      case 'tarefas':
        return await redemanService.listTarefas();
      case 'disponibilidades':
        return await redemanService.listDisponibilidades();
      default:
        throw new Error(`Modelo ${model} não suportado`);
    }
  },

  async getById(model, id) {
    switch (model) {
      case 'users':
        return await redemanService.getUser(id);
      case 'sites':
        return await redemanService.getSite(id);
      case 'switches':
        return await redemanService.getSwitch(id);
      case 'projetos':
        return await redemanService.getProjeto(id);
      case 'tarefas':
        return await redemanService.getTarefa(id);
      default:
        throw new Error(`Modelo ${model} não suportado`);
    }
  },

  async create(model, data) {
    switch (model) {
      case 'users':
        return await redemanService.createUser(data);
      case 'sites':
        return await redemanService.createSite(data);
      case 'switches':
        return await redemanService.createSwitch(data);
      case 'projetos':
        return await redemanService.createProjeto(data);
      case 'tarefas':
        return await redemanService.createTarefa(data);
      case 'disponibilidades':
        return await redemanService.createDisponibilidade(data);
      default:
        throw new Error(`Modelo ${model} não suportado`);
    }
  },

  async update(model, id, data) {
    switch (model) {
      case 'users':
        return await redemanService.updateUser(id, data);
      case 'sites':
        return await redemanService.updateSite(id, data);
      case 'switches':
        return await redemanService.updateSwitch(id, data);
      case 'projetos':
        return await redemanService.updateProjeto(id, data);
      case 'tarefas':
        return await redemanService.updateTarefa(id, data);
      default:
        throw new Error(`Modelo ${model} não suportado`);
    }
  },

  async delete(model, id) {
    switch (model) {
      case 'users':
        return await redemanService.deleteUser(id);
      case 'sites':
        return await redemanService.deleteSite(id);
      case 'switches':
        return await redemanService.deleteSwitch(id);
      case 'projetos':
        return await redemanService.deleteProjeto(id);
      case 'tarefas':
        return await redemanService.deleteTarefa(id);
      default:
        throw new Error(`Modelo ${model} não suportado`);
    }
  },
};

export default api;
