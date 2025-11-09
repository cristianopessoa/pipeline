import axios from 'axios';

/**
 * Serviço de API para comunicação com o backend
 * 
 * Base URL: http://localhost:8000/api
 * Todos os endpoints retornam JSON
 */

// Configuração do Axios
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 30000, // 30 segundos
});

// Interceptor para adicionar token de autenticação (se existir)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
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
      // Token inválido ou expirado
      localStorage.removeItem('token');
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
   * 
   * @param {string} model - Nome do modelo (users, agencias, switches)
   * @param {string} format - Formato do arquivo (csv ou json)
   * @returns {Promise<Blob>}
   */
  async downloadTemplate(model, format = 'csv') {
    try {
      console.log(`📥 Baixando template: ${model}.${format}`);
      
      const response = await api.get(`/${model}/template`, {
        params: { format },
        responseType: 'blob',
      });

      // Extrai nome do arquivo do header Content-Disposition
      const contentDisposition = response.headers['content-disposition'];
      let filename = `template_${model}_${new Date().toISOString().split('T')[0]}.${format}`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Cria link para download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      console.log(`✅ Template baixado: ${filename}`);
      
      return { success: true, filename };
    } catch (error) {
      console.error('❌ Erro ao baixar template:', error);
      throw error;
    }
  },

  /**
   * Valida arquivo de importação
   * 
   * @param {string} model - Nome do modelo
   * @param {File} file - Arquivo a ser validado
   * @param {Object} options - Opções de importação
   * @returns {Promise<Object>}
   */
  async validateImport(model, file, options = {}) {
    try {
      console.log(`🔍 Validando importação: ${model}`, {
        arquivo: file.name,
        tamanho: `${(file.size / 1024).toFixed(2)}KB`,
        opcoes: options
      });

      const formData = new FormData();
      formData.append('file', file);
      formData.append('replace_duplicates', options.replaceDuplicates || false);
      formData.append('ignore_errors', options.ignoreErrors || false);

      const response = await api.post(`/${model}/import/validate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('✅ Validação concluída:', response.data.data.summary);
      
      return response.data;
    } catch (error) {
      console.error('❌ Erro na validação:', error);
      throw error;
    }
  },

  /**
   * Executa importação dos dados validados
   * 
   * @param {string} model - Nome do modelo
   * @param {Array} records - Registros a serem importados
   * @param {Object} options - Opções de importação
   * @returns {Promise<Object>}
   */
  async executeImport(model, records, options = {}) {
    try {
      console.log(`⚡ Executando importação: ${model}`, {
        registros: records.length,
        opcoes: options
      });

      const response = await api.post(`/${model}/import/execute`, {
        records,
        replace_duplicates: options.replaceDuplicates || false,
        ignore_errors: options.ignoreErrors || false,
      });

      console.log('✅ Importação concluída:', response.data.data);
      
      return response.data;
    } catch (error) {
      console.error('❌ Erro na importação:', error);
      throw error;
    }
  },

  /**
   * Exporta dados existentes
   * 
   * @param {string} model - Nome do modelo
   * @param {string} format - Formato do arquivo (csv ou json)
   * @param {Object} filters - Filtros opcionais
   * @returns {Promise<Blob>}
   */
  async exportData(model, format = 'csv', filters = {}) {
    try {
      console.log(`📤 Exportando dados: ${model}.${format}`, { filtros: filters });
      
      const response = await api.get(`/${model}/export`, {
        params: { format, ...filters },
        responseType: 'blob',
      });

      // Extrai nome do arquivo
      const contentDisposition = response.headers['content-disposition'];
      let filename = `export_${model}_${new Date().toISOString().split('T')[0]}.${format}`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="(.+)"/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }

      // Cria link para download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      console.log(`✅ Dados exportados: ${filename}`);
      
      return { success: true, filename };
    } catch (error) {
      console.error('❌ Erro ao exportar dados:', error);
      throw error;
    }
  },

  /**
   * Baixa log de erros
   * 
   * @param {string} model - Nome do modelo
   * @param {Array} errors - Lista de erros
   * @returns {Promise<Blob>}
   */
  async downloadErrorLog(model, errors) {
    try {
      console.log(`📥 Baixando log de erros: ${model}`, { total: errors.length });
      
      const response = await api.post(`/${model}/import/error-log`, 
        { errors },
        { responseType: 'blob' }
      );

      const filename = `erros_importacao_${model}_${new Date().toISOString().split('T')[0]}.txt`;
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();

      console.log(`✅ Log de erros baixado: ${filename}`);
      
      return { success: true, filename };
    } catch (error) {
      console.error('❌ Erro ao baixar log:', error);
      throw error;
    }
  },
  
  /**
   * Limpa base de dados (reset administrado)
   * 
   * @returns {Promise<Object>} Mensagem de sucesso
   */
  async resetDatabase() {
    try {
      console.log('🧹 Solicitando limpeza da base de dados...');
      const response = await api.post('/reset');
      console.log('✅ Base limpa:', response.data);
      return response.data;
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
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
    }
    return response.data;
  },

  async logout() {
    await api.post('/logout');
    localStorage.removeItem('token');
  },

  async getUser() {
    const response = await api.get('/user');
    return response.data;
  },
};

/**
 * Serviço genérico de CRUD
 */
export const crudService = {
  async getAll(model, params = {}) {
    const response = await api.get(`/${model}`, { params });
    return response.data;
  },

  async getById(model, id) {
    const response = await api.get(`/${model}/${id}`);
    return response.data;
  },

  async create(model, data) {
    const response = await api.post(`/${model}`, data);
    return response.data;
  },

  async update(model, id, data) {
    const response = await api.put(`/${model}/${id}`, data);
    return response.data;
  },

  async delete(model, id) {
    const response = await api.delete(`/${model}/${id}`);
    return response.data;
  },
};

export default api;