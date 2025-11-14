import React, { useEffect, useMemo, useState } from 'react'
import { CalendarCheck2, Search, UserPlus } from 'lucide-react'
import api from '../services/api'
import toast from 'react-hot-toast'

const diasSemana = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']

const AgendaSemanal = () => {
  const [filtroDia, setFiltroDia] = useState('')
  const [analistaSelecionado, setAnalistaSelecionado] = useState('')
  const [users, setUsers] = useState([])
  const [janelas, setJanelas] = useState([])
  const [loading, setLoading] = useState(false)

  const inicioSemana = useMemo(() => {
    const hoje = new Date()
    const day = hoje.getDay()
    const diff = day === 0 ? 6 : day - 1
    const segunda = new Date(hoje)
    segunda.setDate(hoje.getDate() - diff)
    return segunda.toISOString().split('T')[0]
  }, [])

  const fimSemana = useMemo(() => {
    const ini = new Date(`${inicioSemana}T00:00:00`)
    const sab = new Date(ini)
    sab.setDate(ini.getDate() + 6)
    return sab.toISOString().split('T')[0]
  }, [inicioSemana])

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const resp = await api.get('/analistas')
        setUsers(resp.data?.data || [])
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
      }
    }
    fetchUsers()
  }, [])

  useEffect(() => {
    const fetchJanelas = async () => {
      setLoading(true)
      try {
        const resp = await api.get('/alocacoes', { params: { start: inicioSemana, end: fimSemana } })
        const data = resp.data?.data || []
        const mapped = data.map(item => {
          const inicio = item.inicio_at || item.inicio
          const fim = item.fim_at || item.fim
          const dt = new Date(inicio)
          return {
            id: item.id,
            dia: diasSemana[dt.getDay()],
            inicio: inicio?.substring(11,16),
            fim: fim?.substring(11,16),
            tipo: item.tipo || 'planejamento',
            site: item.site_nome || item.site || '—',
            analistas: Array.isArray(item.analistas) ? item.analistas : [],
            raw: item,
          }
        })
        setJanelas(mapped)
      } catch (error) {
        console.error('Erro ao carregar alocações:', error)
        toast.error('Erro ao carregar janelas da semana')
      } finally {
        setLoading(false)
      }
    }
    fetchJanelas()
  }, [inicioSemana, fimSemana])

  const analistasDisponiveis = useMemo(() => users.map(u => ({ id: u.id, nome: u.nome })), [users])

  const janelasFiltradas = janelas.filter(j => (
    (filtroDia ? j.dia === filtroDia : true) &&
    (analistaSelecionado ? j.analistas.includes(parseInt(analistaSelecionado, 10)) : true)
  ))

  const disponibilidadeCache = {}
  const isAnalistaDisponivel = async (userId, janela) => {
    if (!userId) return false
    if (!disponibilidadeCache[userId]) {
      try {
        const resp = await api.get(`/disponibilidades/user/${userId}`)
        disponibilidadeCache[userId] = resp.data?.data || []
      } catch (error) {
        console.error('Erro ao consultar disponibilidade:', error)
        return false
      }
    }
    const slots = disponibilidadeCache[userId]
    const inicioStr = janela.raw?.inicio_at || `${inicioSemana} ${janela.inicio}:00`
    const dt = new Date(inicioStr)
    const dia = diasSemana[dt.getDay()]
    const [hIni] = janela.inicio.split(':')
    const [hFim] = janela.fim.split(':')
    return slots.some(s => {
      const diaOk = s.dia_semana?.toLowerCase() === dia.toLowerCase()
      const hi = parseInt((s.horario_inicio || '').substring(0,2) || '0', 10)
      const hf = parseInt((s.horario_fim || '').substring(0,2) || '0', 10)
      const jIni = parseInt(hIni, 10)
      const jFim = parseInt(hFim, 10)
      return diaOk && hi <= jIni && hf >= jFim
    })
  }

  const adicionarAnalista = async (janelaId, userId) => {
    const janela = janelas.find(j => j.id === janelaId)
    if (!janela) return
    if (janela.analistas.includes(userId)) {
      toast('Analista já está na janela')
      return
    }
    const disponivel = await isAnalistaDisponivel(userId, janela)
    if (!disponivel) {
      toast.error('Este analista não está disponível neste horário para esta atividade')
      return
    }
    try {
      const payload = { analistas: [...janela.analistas, userId] }
      await api.put(`/alocacoes/${janelaId}`, payload)
      setJanelas(prev => prev.map(j => j.id === janelaId ? { ...j, analistas: payload.analistas } : j))
      toast.success('Analista adicionado à janela')
    } catch (error) {
      console.error('Erro ao adicionar analista:', error)
      const msg = error.response?.data?.error || 'Erro ao salvar janela'
      toast.error(msg)
    }
  }

  const dias = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex items-center space-x-3 mb-6">
          <CalendarCheck2 className="w-6 h-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Agenda Semanal</h1>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dia</label>
            <select className="w-full border rounded px-3 py-2" value={filtroDia} onChange={e => setFiltroDia(e.target.value)}>
              <option value="">Todos</option>
              {dias.map(d => (<option key={d} value={d}>{d}</option>))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Analista Disponível</label>
            <select className="w-full border rounded px-3 py-2" value={analistaSelecionado} onChange={e => setAnalistaSelecionado(e.target.value)}>
              <option value="">Todos</option>
              {analistasDisponiveis.map(a => (<option key={a.id} value={a.id}>{a.nome}</option>))}
            </select>
          </div>
          <div className="flex items-end">
            <button className="inline-flex items-center px-4 py-2 bg-gray-100 rounded hover:bg-gray-200 text-gray-700">
              <Search className="w-4 h-4 mr-2" /> Filtrar
            </button>
          </div>
        </div>
        {loading ? (
          <div className="text-center py-6 text-gray-600">Carregando janelas...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {janelasFiltradas.map(j => (
              <div key={j.id} className="border rounded-lg p-4">
                <div className="text-sm text-gray-500">{j.dia}</div>
                <div className="text-lg font-semibold text-gray-900">{j.site}</div>
                <div className="text-sm text-gray-700">{j.tipo} • {j.inicio} - {j.fim}</div>
                <div className="mt-2 text-sm text-gray-600">Analistas: {j.analistas.length}</div>
                <div className="mt-3">
                  <label className="block text-xs font-medium text-gray-700 mb-1 inline-flex items-center"><UserPlus className="w-4 h-4 mr-1" /> Adicionar Analista</label>
                  <div className="flex gap-2">
                    <select className="flex-1 border rounded px-3 py-2" defaultValue="">
                      <option value="">Selecione...</option>
                      {users.map(u => (<option key={u.id} value={u.id}>{u.nome}</option>))}
                    </select>
                    <button
                      className="px-3 py-2 bg-primary-600 text-white rounded hover:bg-primary-700"
                      onClick={(e) => {
                        const sel = e.currentTarget.previousSibling.value
                        const id = parseInt(sel || '0', 10)
                        if (!id) return
                        adicionarAnalista(j.id, id)
                      }}
                    >Adicionar</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AgendaSemanal

