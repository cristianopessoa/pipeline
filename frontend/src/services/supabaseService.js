import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://meuprojeto.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export class SupabaseService {
  constructor() {
    this.supabase = supabase
  }

  // Autenticação
  async login(email, password) {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    })
    if (error) throw new Error(error.message)
    return { data: { user: data.user, session: data.session } }
  }

  async logout() {
    const { error } = await this.supabase.auth.signOut()
    if (error) throw new Error(error.message)
    return { success: true }
  }

  async getCurrentUser() {
    const { data: { user } } = await this.supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')
    return { data: user }
  }

  // CRUD genérico
  async getAll(table, filters = {}) {
    let query = this.supabase.from(table).select('*')
    
    // Aplicar filtros
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        query = query.eq(key, value)
      }
    })

    const { data, error } = await query
    if (error) throw new Error(error.message)
    return { data: data || [] }
  }

  async getById(table, id) {
    const { data, error } = await this.supabase
      .from(table)
      .select('*')
      .eq('id', id)
      .single()
    if (error && error.code !== 'PGRST116') throw new Error(error.message)
    return { data: data || null }
  }

  async create(table, data) {
    const { data: result, error } = await this.supabase
      .from(table)
      .insert([data])
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { data: result }
  }

  async update(table, id, data) {
    const { data: result, error } = await this.supabase
      .from(table)
      .update(data)
      .eq('id', id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    return { data: result }
  }

  async delete(table, id) {
    const { error } = await this.supabase
      .from(table)
      .delete()
      .eq('id', id)
    if (error) throw new Error(error.message)
    return { success: true }
  }

  // Métodos específicos
  async listUsers() {
    return this.getAll('users')
  }

  async createUser(userData) {
    // Verificar email único
    const { data: existing } = await this.getAll('users', { email: userData.email })
    if (existing.length > 0) throw new Error('Email já existe')
    return this.create('users', userData)
  }

  async listSites(filters = {}) {
    return this.getAll('sites', filters)
  }

  async createSite(siteData) {
    // Verificar código único
    const { data: existing } = await this.getAll('sites', { codigo: siteData.codigo })
    if (existing.length > 0) throw new Error('Código do site já existe')
    return this.create('sites', siteData)
  }

  async listSwitches(filters = {}) {
    return this.getAll('switches', filters)
  }

  async createSwitch(switchData) {
    // Verificar número de série único
    const { data: existing } = await this.getAll('switches', { numero_serie: switchData.numero_serie })
    if (existing.length > 0) throw new Error('Número de série já existe')
    return this.create('switches', switchData)
  }

  async listProjetos() {
    return this.getAll('projetos')
  }

  async createProjeto(projetoData) {
    return this.create('projetos', projetoData)
  }

  async listTarefas() {
    return this.getAll('tarefas')
  }

  async createTarefa(tarefaData) {
    return this.create('tarefas', tarefaData)
  }

  async listDisponibilidades() {
    return this.getAll('disponibilidades')
  }

  async createDisponibilidade(disponibilidadeData) {
    return this.create('disponibilidades', disponibilidadeData)
  }

  // Health check simulado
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
          name: 'Supabase PostgreSQL',
          status: 'active',
          version: '15.x'
        },
        storage: {
          name: 'Supabase Storage',
          status: 'active',
          version: '1.0'
        }
      }
    }
  }

  // Reset database (cuidado!)
  async resetDatabase() {
    const tables = ['users', 'sites', 'switches', 'projetos', 'tarefas', 'disponibilidades']
    for (const table of tables) {
      const { error } = await this.supabase.from(table).delete().neq('id', 0)
      if (error) throw new Error(`Erro ao limpar ${table}: ${error.message}`)
    }
    return { success: true, message: 'Base de dados limpa com sucesso' }
  }
}

export default new SupabaseService()