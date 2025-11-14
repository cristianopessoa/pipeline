/**
 * Sistema de persistência local para substituir o backend PHP
 * Utiliza localStorage para dados simples e IndexedDB para dados complexos
 */

class LocalDatabase {
  constructor() {
    this.dbName = 'RedeManDB';
    this.version = 1;
    this.db = null;
    this.init();
  }

  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Criar object stores para cada entidade
        const stores = [
          'users', 'sites', 'switches', 'fluxos', 'projetos', 
          'planejamentos', 'preparacoes', 'checklists', 'implantacoes',
          'disponibilidades', 'tarefas', 'time_logs', 'alocacoes', 
          'procedimentos', 'comentarios', 'anexos', 'historico'
        ];
        
        stores.forEach(storeName => {
          if (!db.objectStoreNames.contains(storeName)) {
            const store = db.createObjectStore(storeName, { keyPath: 'id', autoIncrement: true });
            store.createIndex('created_at', 'created_at', { unique: false });
            store.createIndex('updated_at', 'updated_at', { unique: false });
          }
        });
      };
    });
  }

  // Métodos genéricos CRUD
  async create(storeName, data) {
    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    const now = new Date().toISOString();
    const record = {
      ...data,
      created_at: now,
      updated_at: now,
      id: Date.now() + Math.random() // ID único simples
    };
    
    return new Promise((resolve, reject) => {
      const request = store.add(record);
      request.onsuccess = () => resolve({ data: record });
      request.onerror = () => reject(request.error);
    });
  }

  async getAll(storeName, filters = {}) {
    const transaction = this.db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        let results = request.result;
        
        // Aplicar filtros básicos
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            results = results.filter(item => item[key] == value);
          }
        });
        
        resolve({ data: results });
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getById(storeName, id) {
    const transaction = this.db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.get(id);
      request.onsuccess = () => resolve({ data: request.result });
      request.onerror = () => reject(request.error);
    });
  }

  async update(storeName, id, data) {
    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const getRequest = store.get(id);
      getRequest.onsuccess = () => {
        const existing = getRequest.result;
        if (!existing) {
          reject(new Error('Record not found'));
          return;
        }
        
        const updated = {
          ...existing,
          ...data,
          updated_at: new Date().toISOString()
        };
        
        const updateRequest = store.put(updated);
        updateRequest.onsuccess = () => resolve({ data: updated });
        updateRequest.onerror = () => reject(updateRequest.error);
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  }

  async delete(storeName, id) {
    const transaction = this.db.transaction([storeName], 'readwrite');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve({ success: true });
      request.onerror = () => reject(request.error);
    });
  }

  // Métodos auxiliares
  async query(storeName, queryFn) {
    const transaction = this.db.transaction([storeName], 'readonly');
    const store = transaction.objectStore(storeName);
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const results = queryFn(request.result);
        resolve({ data: results });
      };
      request.onerror = () => reject(request.error);
    });
  }

  async count(storeName, filters = {}) {
    const result = await this.getAll(storeName, filters);
    return result.data.length;
  }

  // Inicialização com dados de exemplo
  async seedData() {
    // Dados de exemplo para demonstração
    const users = [
      {
        nome: 'Admin',
        email: 'admin@redeman.com',
        cargo: 'admin',
        status: true
      },
      {
        nome: 'João Silva',
        email: 'joao@redeman.com',
        cargo: 'analista',
        nivel: 'Pleno',
        status: true
      },
      {
        "nome": "Fabrício Costa do Nascimento ",
        "email": "fabriciocostadn@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "Sim, HCIA, NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "remoto, mas posso ir eventualmente",
        "status": true
      },
      {
        "nome": "Fernando Luis Da Silva Loiola",
        "email": "fernando.l.s.loiola@gmail.com ",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "Sim, HCIA",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "remoto, estou na região de Fortaleza",
        "status": true
      },
      {
        "nome": "Glória Maria de Andrade Alves ",
        "email": "gloria.alves61@aluno.ifce.edu.br",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Sábado",
        "modalidade": "remoto, mas posso ir eventualmente",
        "status": true
      },
      {
        "nome": "Heloisa Silva Carvalho",
        "email": "heloisa2006carvalho@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "Sim, HCIA",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "somente remoto, estou fora do Ceará",
        "status": true
      },
      {
        "nome": "João Guilherme Assis da Silva Alves",
        "email": "guilherme.alves09@aluno.ifce.edu.br",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "SIM, HCIA E HCIP",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "híbrido",
        "status": true
      },
      {
        "nome": "João Ruffino dos Santos",
        "email": "ruffino.joaoo@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NENHUMA",
        "disponibilidade": "Tarde, Noite",
        "modalidade": "somente remoto, estou fora do Ceará",
        "status": true
      },
      {
        "nome": "Lailton Bezerra de Abreu",
        "email": "lailtonabreu28@gmal.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "Sim, HCIA",
        "disponibilidade": "Manhã",
        "modalidade": null,
        "status": true
      },
      {
        "nome": "Lucas de Lima Araújo",
        "email": "llucas.lima03@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "SIM, MAS OUTRAS MARCAS COMO CISCO",
        "disponibilidade": "Noite",
        "modalidade": "remoto, estou na região de Fortaleza",
        "status": true
      },
      {
        "nome": "Marcelo dos Anjos Fernandes",
        "email": "marceloadm79@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "Sim, HCIA",
        "disponibilidade": "Noite, Sábado",
        "modalidade": null,
        "status": true
      },
      {
        "nome": "Nicolas de Sousa Soares",
        "email": "nickisoarez@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Tarde, Noite, Sábado",
        "modalidade": "híbrido",
        "status": true
      },
      {
        "nome": "Paulo Borges",
        "email": "borgespaulo026@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "SIM, HCIA E HCIP, SIM, MAS OUTRAS MARCAS COMO CISCO",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "somente remoto, estou fora do Ceará",
        "status": true
      },
      {
        "nome": "Pedro Abílio Dota de Mesquita",
        "email": "pedroabilio0303@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Tarde, Noite, Sábado",
        "modalidade": null,
        "status": true
      },
      {
        "nome": "Pedro Marques Clemonini",
        "email": "pclemonini-00@hotmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "SIM, MAS OUTRAS MARCAS COMO CISCO",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "somente remoto, estou fora do Ceará",
        "status": true
      },
      {
        "nome": "Raissa Moreira Martins",
        "email": "moreiraraissa81@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Tarde, Noite, Sábado",
        "modalidade": null,
        "status": true
      },
      {
        "nome": "Ruan Italo da Silva Carvalho",
        "email": "ruanitalo5@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "Sim, HCIA, SIM, HCIA E HCIP, SIM, MAS OUTRAS MARCAS COMO CISCO",
        "disponibilidade": "Horário comercial, Noite, Sábado",
        "modalidade": "remoto, mas posso ir eventualmente",
        "status": true
      },
      {
        "nome": "Samuel Pereira ",
        "email": "s.pereira@outlook.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Noite, Sábado",
        "modalidade": "remoto, estou na região de Fortaleza",
        "status": true
      },
      {
        "nome": "Vandenilson Araújo dos Santos",
        "email": "vhmg7705@gmail.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHIG",
        "disponibilidade": "Tarde",
        "modalidade": null,
        "status": true
      },
      {
        "nome": "vandenilson araujo",
        "email": "vhmg7705@gmial.com",
        "cargo": "analista",
        "nivel": "",
        "certificacao": "NAO, MAS DOMINO OU TENHO BONS CONHECIMENTOS EM SWITCHING",
        "disponibilidade": "Manhã, Noite, Sábado",
        "modalidade": "híbrido",
        "status": true
      }
    ];

    const sites = [
      {
        codigo: '1227-0',
        nome: 'Campus Brasília',
        sigla: 'BSB',
        tipo_site: 'normal',
        cidade: 'Brasília',
        estado: 'DF',
        campus: 'Asa Sul',
        qtd_switch_core: 0,
        qtd_switch_distribuicao: 2,
        qtd_switch_acesso: 2,
        status: 'aguardando'
      }
    ];

    // Criar registros se não existirem
    for (const user of users) {
      try {
        await this.create('users', user);
      } catch (e) {
        // Ignora se já existe
      }
    }
    
    for (const site of sites) {
      try {
        await this.create('sites', site);
      } catch (e) {
        // Ignora se já existe
      }
    }
  }
}

// Instância global
const localDB = new LocalDatabase();

// Utilitários para storage de sessão e auth
export const sessionStorage = {
  setToken(token) {
    localStorage.setItem('redeman_token', token);
  },
  
  getToken() {
    return localStorage.getItem('redeman_token');
  },
  
  clearToken() {
    localStorage.removeItem('redeman_token');
  },
  
  setUser(user) {
    localStorage.setItem('redeman_user', JSON.stringify(user));
  },
  
  getUser() {
    const user = localStorage.getItem('redeman_user');
    return user ? JSON.parse(user) : null;
  },
  
  clearUser() {
    localStorage.removeItem('redeman_user');
  }
};

export default localDB;