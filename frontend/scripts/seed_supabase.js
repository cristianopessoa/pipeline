import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://meuprojeto.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'

const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Dados de seed (equipe do JSON + exemplos)
const seedData = {
  users: [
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
  ],
  sites: [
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
  ],
  switches: [
    {
      numero_serie: '210231A0XYZ',
      modelo: 'S5720-28X-SI-AC',
      hostname: 'BB-1227-0-SW01',
      site_codigo: '1227-0',
      role: 'acesso',
      status: 'estoque',
      vrp_version: 'V200R013C00',
      pat_version: 'SPH013'
    }
  ],
  projetos: [
    {
      nome: 'Migração Site Brasília',
      descricao: 'Projeto de migração para Campus Brasília',
      status: 'planejamento',
      site_id: 1
    }
  ]
}

async function seedTable(table, data) {
  console.log(`🌱 Seedando tabela: ${table} (${data.length} registros)`)
  
  for (const record of data) {
    const { error } = await supabase
      .from(table)
      .insert([record])
      .select()
    
    if (error) {
      console.error(`❌ Erro ao inserir em ${table}:`, error.message)
    } else {
      console.log(`✅ Inserido: ${record.nome || record.codigo || record.numero_serie}`)
    }
  }
}

async function main() {
  console.log('🚀 Iniciando seed do Supabase...')
  
  try {
    // Seed users
    await seedTable('users', seedData.users)
    
    // Seed sites
    await seedTable('sites', seedData.sites)
    
    // Seed switches
    await seedTable('switches', seedData.switches)
    
    // Seed projetos
    await seedTable('projetos', seedData.projetos)
    
    console.log('🎉 Seed concluído com sucesso!')
    console.log('📋 Verifique no dashboard Supabase se os dados foram inseridos corretamente.')
    
  } catch (error) {
    console.error('💥 Erro no seed:', error)
  }
}

// Executar
main()