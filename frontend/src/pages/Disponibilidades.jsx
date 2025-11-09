import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Calendar, Save, UserCheck, Loader, CalendarDays, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import WeeklyCalendar from '../components/Disponibilidades/WeeklyCalendar'
import Badge from '../components/common/Badge'

const Disponibilidades = () => {
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [selectedSlots, setSelectedSlots] = useState([])
  const [existingDisponibilidades, setExistingDisponibilidades] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const location = useLocation()

  // Carregar usuários
  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/users')
      setUsers(response.data.data || [])
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
      toast.error('Erro ao carregar usuários')
    }
  }

  // Carregar disponibilidades existentes do usuário selecionado
  const fetchUserDisponibilidades = async (userId) => {
    if (!userId) return
    
    setLoading(true)
    try {
      const response = await axios.get(`/api/disponibilidades/user/${userId}`)
      const disponibilidades = response.data.data || []
      
      // Converter para formato do calendário
      const slots = disponibilidades.map(d => ({
        id: d.id,
        dia_semana: d.dia_semana,
        horario_inicio: d.horario_inicio.substring(0, 5), // Remove segundos
        horario_fim: d.horario_fim.substring(0, 5),
        data_inicio: d.data_inicio,
        data_fim: d.data_fim
      }))
      
      setSelectedSlots(slots)
      setExistingDisponibilidades(disponibilidades)
    } catch (error) {
      console.error('Erro ao carregar disponibilidades:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
    // Definir data início como hoje
    setDataInicio(new Date().toISOString().split('T')[0])
  }, [])

  // Seleciona usuário via querystring (userId) quando a lista de usuários é carregada
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const userIdParam = params.get('userId')
    if (userIdParam && users.length > 0) {
      const user = users.find(u => String(u.id) === String(userIdParam))
      if (user) setSelectedUser(user)
    }
  }, [location.search, users])

  useEffect(() => {
    if (selectedUser) {
      fetchUserDisponibilidades(selectedUser.id)
    } else {
      setSelectedSlots([])
      setExistingDisponibilidades([])
    }
  }, [selectedUser])

  // Salvar disponibilidades
  const handleSave = async () => {
    if (!selectedUser) {
      toast.error('Selecione um analista')
      return
    }
    
    if (!dataInicio) {
      toast.error('Informe a data de início')
      return
    }
    
    if (selectedSlots.length === 0) {
      toast.error('Selecione pelo menos um horário')
      return
    }
    
    setSaving(true)
    try {
      // Remove slots existentes primeiro (se existirem)
      if (existingDisponibilidades.length > 0) {
        for (const disp of existingDisponibilidades) {
          await axios.delete(`/api/disponibilidades/${disp.id}`)
        }
      }
      
      // Cria novos slots em batch
      await axios.post('/api/disponibilidades/batch', {
        user_id: selectedUser.id,
        data_inicio: dataInicio,
        data_fim: dataFim || null,
        slots: selectedSlots.map(slot => ({
          dia_semana: slot.dia_semana,
          horario_inicio: slot.horario_inicio,
          horario_fim: slot.horario_fim
        }))
      })
      
      toast.success(`${selectedSlots.length} horários salvos com sucesso!`)
      fetchUserDisponibilidades(selectedUser.id)
    } catch (error) {
      console.error('Erro ao salvar disponibilidades:', error)
      toast.error('Erro ao salvar disponibilidades')
    } finally {
      setSaving(false)
    }
  }

  // Limpar seleção
  const handleClear = () => {
    setSelectedSlots([])
  }

  // Estatísticas
  const getStatistics = () => {
    const stats = {
      total: selectedSlots.length,
      porDia: {}
    }
    
    selectedSlots.forEach(slot => {
      if (!stats.porDia[slot.dia_semana]) {
        stats.porDia[slot.dia_semana] = 0
      }
      stats.porDia[slot.dia_semana]++
    })
    
    return stats
  }

  const stats = getStatistics()

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center space-x-3 mb-2">
            <CalendarDays className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Disponibilidades</h1>
          </div>
          <p className="text-gray-600">
            Gerenciar disponibilidade de horários dos analistas
          </p>
        </div>

        {/* Painel de Controle */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Seletor de Analista */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <UserCheck className="w-4 h-4 inline mr-1" />
                Selecionar Analista *
              </label>
              <select
                value={selectedUser?.id || ''}
                onChange={(e) => {
                  const user = users.find(u => u.id === parseInt(e.target.value))
                  setSelectedUser(user || null)
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione um analista...</option>
                {users.filter(u => u.status).map(user => (
                  <option key={user.id} value={user.id}>
                    {user.nome} - {user.cargo || 'Sem cargo'} {user.nivel && `(${user.nivel})`}
                  </option>
                ))}
              </select>
            </div>

            {/* Data Início */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Data Início *
              </label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Data Fim */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Data Fim (opcional)
              </label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                min={dataInicio}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Estatísticas e Ações */}
          {selectedUser && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between flex-wrap gap-4">
                {/* Estatísticas */}
                <div className="flex items-center space-x-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                    <div className="text-xs text-gray-500">Horários</div>
                  </div>
                  
                  {Object.keys(stats.porDia).length > 0 && (
                    <div className="flex items-center space-x-2">
                      {Object.entries(stats.porDia).map(([dia, qtd]) => (
                        <Badge key={dia} variant="info">
                          {dia}: {qtd}h
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Botões de Ação */}
                <div className="flex items-center space-x-3">
                  {selectedSlots.length > 0 && (
                    <button
                      onClick={handleClear}
                      className="flex items-center space-x-2 px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Limpar</span>
                    </button>
                  )}
                  
                  <button
                    onClick={handleSave}
                    disabled={saving || selectedSlots.length === 0}
                    className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {saving ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span>Salvando...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>Salvar Disponibilidades</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Calendário Semanal */}
        {selectedUser ? (
          loading ? (
            <div className="flex items-center justify-center py-12 bg-white rounded-xl shadow-lg">
              <Loader className="w-8 h-8 text-blue-600 animate-spin mr-3" />
              <span className="text-gray-600">Carregando disponibilidades...</span>
            </div>
          ) : (
            <>
              {/* Informações */}
              <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Instruções:</strong> Clique nos horários para selecionar/desselecionar. 
                  Os horários em azul escuro estão selecionados. 
                  Disponibilidade de <strong>segunda a sexta das 08h às 23h</strong> e <strong>sábado das 08h às 14h</strong>.
                </p>
              </div>
              
              <WeeklyCalendar
                slots={selectedSlots}
                onToggleSlot={setSelectedSlots}
                readOnly={false}
              />
            </>
          )
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <UserCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Selecione um analista
            </h3>
            <p className="text-gray-500">
              Escolha um analista acima para gerenciar suas disponibilidades
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default Disponibilidades