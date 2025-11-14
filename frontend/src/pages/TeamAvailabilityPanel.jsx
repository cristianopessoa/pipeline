import React, { useEffect, useMemo, useState } from 'react'
import api from '../services/api'
import { CalendarDays, CalendarRange, Loader, Users, Search, AlertCircle, Clock } from 'lucide-react'
import Modal from '../components/common/Modal'
import Badge from '../components/common/Badge'

// Utilitários de datas
const isoToDisplay = (iso) => {
  if (!iso) return ''
  const [y, m, d] = iso.split('-')
  if (!y || !m || !d) return ''
  return `${d}-${m}-${y}`
}
const dateToIso = (d) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${dd}`
}
const startOfWeekMonday = (dateObj) => {
  const d = new Date(dateObj)
  const day = d.getDay() // 0=Sun,1=Mon,...6=Sat
  const diff = (day === 0 ? -6 : 1 - day)
  d.setDate(d.getDate() + diff)
  return d
}
const endOfWeekSaturday = (dateObj) => {
  const s = startOfWeekMonday(dateObj)
  s.setDate(s.getDate() + 5)
  return s
}

// Cores por período
const periodMeta = {
  morning: { label: 'Manhã', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
  afternoon: { label: 'Tarde', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
  night: { label: 'Noite', color: 'bg-purple-100 text-purple-700', dot: 'bg-purple-500' },
}

// Map de dias
const weekDays = [
  { key: 'segunda', label: 'Segunda' },
  { key: 'terca', label: 'Terça' },
  { key: 'quarta', label: 'Quarta' },
  { key: 'quinta', label: 'Quinta' },
  { key: 'sexta', label: 'Sexta' },
  { key: 'sabado', label: 'Sábado' },
]

// Conversão dia_semana numérico -> nome
const diaNumeroParaNome = (n) => {
  const map = { 1: 'segunda', 2: 'terca', 3: 'quarta', 4: 'quinta', 5: 'sexta', 6: 'sabado' }
  return map[n] || ''
}

// Checagem de overlap por período
const overlaps = (startH, endH, blkStart, blkEnd) => (startH < blkEnd && endH > blkStart)
const toHour = (hhmm) => parseInt(String(hhmm).substring(0, 2) || '0', 10)

const TeamAvailabilityPanel = ({ embedded = false, filterUserId = null }) => {
  const [weekOffset, setWeekOffset] = useState(0)
  const [startIso, setStartIso] = useState('')
  const [endIso, setEndIso] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [users, setUsers] = useState([])
  const [data, setData] = useState([]) // slots por usuário
  const [modalCell, setModalCell] = useState(null)

  const canEdit = useMemo(() => {
    const profile = (localStorage.getItem('perfil') || localStorage.getItem('cargo') || '').toLowerCase().trim()
    const normalized = profile.replace(/\s+/g, '_')
    return ['admin', 'coordenador', 'gestor_projetos', 'gerente_projetos', 'gestor_de_projetos', 'gerente_de_projetos'].includes(normalized)
  }, [])

  const applyWeekRange = (offset = 0) => {
    const base = new Date()
    base.setDate(base.getDate() + offset * 7)
    const s = startOfWeekMonday(base)
    const e = endOfWeekSaturday(base)
    const sIso = dateToIso(s)
    const eIso = dateToIso(e)
    setStartIso(sIso)
    setEndIso(eIso)
  }

  useEffect(() => {
    applyWeekRange(0)
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await api.get('/analistas')
      setUsers(response.data.data || [])
    } catch (err) {
      // Mock fallback
      setUsers([
        { id: 1, nome: 'Samuel Pereira', cargo: 'analista', nivel: 'junior' },
        { id: 2, nome: 'João Silva', cargo: 'analista', nivel: 'senior' },
        { id: 3, nome: 'Maria Souza', cargo: 'analista', nivel: 'pleno' },
        { id: 4, nome: 'Ana Lima', cargo: 'coordenadora', nivel: 'senior' },
        { id: 5, nome: 'Carlos Mendes', cargo: 'analista', nivel: 'junior' },
        { id: 6, nome: 'Luiza Carvalho', cargo: 'analista', nivel: 'pleno' },
      ])
    }
  }

  const fetchTeamAvailability = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get(`/disponibilidades/equipe`, { params: { semana: weekOffset, inicio: startIso, fim: endIso } })
      const items = response.data.data || []
      setData(items)
    } catch (err) {
      // Mock fallback com estrutura: { user_id, slots: [{ dia_semana, horario_inicio, horario_fim }] }
      const mock = [
        { user_id: 1, slots: [
          { dia_semana: 1, horario_inicio: '08:00', horario_fim: '12:00' },
          { dia_semana: 1, horario_inicio: '13:00', horario_fim: '18:00' },
          { dia_semana: 3, horario_inicio: '18:00', horario_fim: '22:00' },
          { dia_semana: 6, horario_inicio: '08:00', horario_fim: '12:00' },
        ] },
        { user_id: 2, slots: [
          { dia_semana: 2, horario_inicio: '08:00', horario_fim: '11:00' },
          { dia_semana: 2, horario_inicio: '13:00', horario_fim: '16:00' },
          { dia_semana: 5, horario_inicio: '18:00', horario_fim: '23:00' },
        ] },
        { user_id: 3, slots: [
          { dia_semana: 3, horario_inicio: '09:00', horario_fim: '12:00' },
          { dia_semana: 4, horario_inicio: '13:00', horario_fim: '17:00' },
        ] },
        { user_id: 4, slots: [
          { dia_semana: 1, horario_inicio: '08:00', horario_fim: '12:00' },
          { dia_semana: 4, horario_inicio: '18:00', horario_fim: '22:00' },
        ] },
        { user_id: 5, slots: [
          { dia_semana: 2, horario_inicio: '13:00', horario_fim: '18:00' },
          { dia_semana: 6, horario_inicio: '08:00', horario_fim: '12:00' },
        ] },
        { user_id: 6, slots: [
          { dia_semana: 5, horario_inicio: '08:00', horario_fim: '12:00' },
          { dia_semana: 5, horario_inicio: '13:00', horario_fim: '17:00' },
        ] },
      ]
      setData(mock)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  useEffect(() => {
    fetchTeamAvailability()
  }, [weekOffset])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    let base = users
    if (filterUserId) base = base.filter(u => String(u.id) === String(filterUserId))
    if (!q) return base
    return base.filter(u => (`${u.nome || ''} ${(u.cargo || '')} ${(u.nivel || '')}`).toLowerCase().includes(q))
  }, [users, search, filterUserId])

  const availabilityIndex = useMemo(() => {
    // Cria um índice: user_id -> dia -> { morning: has, afternoon: has, night: has, slots: [] }
    const idx = {}
    const ensure = (uid, dayKey) => {
      if (!idx[uid]) idx[uid] = {}
      if (!idx[uid][dayKey]) idx[uid][dayKey] = { morning: false, afternoon: false, night: false, slots: [] }
      return idx[uid][dayKey]
    }
    const isoToDate = (iso) => {
      if (!iso) return null
      const [y, m, d] = String(iso).split('-')
      if (!y || !m || !d) return null
      return new Date(parseInt(y, 10), parseInt(m, 10) - 1, parseInt(d, 10))
    }
    const rangeStart = isoToDate(startIso)
    const rangeEnd = isoToDate(endIso)
    const overlapsDateRange = (s) => {
      if (!rangeStart || !rangeEnd) return true
      const slotStartIso = s.data_inicio || s.inicio || s.date || null
      const slotEndIso = s.data_fim || s.fim || s.date || null
      if (!slotStartIso && !slotEndIso) return true // sem datas, considera válido
      const slotStart = isoToDate(slotStartIso)
      const slotEnd = isoToDate(slotEndIso || slotStartIso)
      if (!slotStart || !slotEnd) return true
      return (slotStart <= rangeEnd && slotEnd >= rangeStart)
    }
    data.forEach(item => {
      const uid = item.user_id
      ;(item.slots || []).forEach(s => {
        if (!overlapsDateRange(s)) return
        const dayKey = diaNumeroParaNome(s.dia_semana)
        const entry = ensure(uid, dayKey)
        const hi = toHour(s.horario_inicio)
        const hf = toHour(s.horario_fim)
        if (overlaps(hi, hf, 8, 12)) entry.morning = true
        if (overlaps(hi, hf, 13, 18)) entry.afternoon = true
        if (overlaps(hi, hf, 18, 23)) entry.night = true
        entry.slots.push(s)
      })
    })
    return idx
  }, [data])

  const summaryByDay = useMemo(() => {
    const res = {}
    weekDays.forEach(d => { res[d.key] = { morning: 0, afternoon: 0, night: 0 } })
    filteredUsers.forEach(u => {
      const uidx = availabilityIndex[u.id] || {}
      weekDays.forEach(d => {
        const cell = uidx[d.key] || { morning: false, afternoon: false, night: false }
        if (cell.morning) res[d.key].morning++
        if (cell.afternoon) res[d.key].afternoon++
        if (cell.night) res[d.key].night++
      })
    })
    return res
  }, [availabilityIndex, filteredUsers])

  const openCellModal = (user, dayKey, period) => {
    const uidx = availabilityIndex[user.id] || {}
    const cell = uidx[dayKey] || { slots: [] }
    const filteredSlots = cell.slots.filter(s => {
      const hi = toHour(s.horario_inicio)
      const hf = toHour(s.horario_fim)
      let blkStart, blkEnd
      if (period === 'morning') { blkStart = 8; blkEnd = 12 }
      else if (period === 'afternoon') { blkStart = 13; blkEnd = 18 }
      else if (period === 'night') { blkStart = 18; blkEnd = 23 }
      else return false
      return overlaps(hi, hf, blkStart, blkEnd)
    })
    setModalCell({ user, dayKey, period, slots: filteredSlots })
  }

  const closeModal = () => setModalCell(null)

  return (
    <div className={embedded ? "" : "min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6"}>
      <div className={embedded ? "" : "max-w-7xl mx-auto"}>
        {/* Header */}
        {!embedded && (
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-2">
              <CalendarDays className="w-8 h-8 text-primary-600" />
              <h1 className="text-3xl font-bold text-gray-900">Visualização de Disponibilidades da Equipe - Semana Inteira</h1>
            </div>
            <p className="text-gray-600">Visão geral da semana para todos os analistas</p>
          </div>
        )}

        {/* Filtros topo */}
        <div className={embedded ? "mb-4" : "card mb-6"}>
          <div className="flex flex-wrap gap-3 items-end">
            <div className="min-w-[220px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <CalendarRange className="w-4 h-4 inline mr-1" /> Semana
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { const next = weekOffset - 1; setWeekOffset(next) }}
                  className="btn btn-secondary"
                >Anterior</button>
                <button
                  onClick={() => setWeekOffset(0)}
                  className="btn btn-secondary"
                >Atual</button>
                <button
                  onClick={() => { const next = weekOffset + 1; setWeekOffset(next) }}
                  className="btn btn-secondary"
                >Próxima</button>
              </div>
              <div className="mt-1 text-xs text-gray-600">
                {`Seg: ${isoToDisplay(startIso)} — Sáb: ${isoToDisplay(endIso)}`}
              </div>
            </div>

            <div className="flex-1 min-w-[220px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Search className="w-4 h-4 inline mr-1" /> Buscar analista
              </label>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nome ou cargo"
                className={embedded ? "input" : "input"}
              />
            </div>

            <div className={embedded ? "" : undefined}>
              <button
                onClick={fetchTeamAvailability}
                className="btn btn-primary"
              >Atualizar</button>
            </div>
          </div>
        </div>

        {/* Conteúdo principal */}
        <div className={embedded ? "" : "card"}>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-6 h-6 text-primary-600 animate-spin mr-2" />
              <span className="text-gray-600">Carregando disponibilidades da equipe...</span>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-12 text-red-600">
              <AlertCircle className="w-5 h-5 mr-2" />
              <span>{error}</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr>
                    <th className="sticky left-0 bg-white z-10 text-left px-3 py-2 border-b">
                      <div className="flex items-center gap-2"><Users className="w-4 h-4" /> Analista</div>
                    </th>
                    {weekDays.map(day => (
                      <th key={day.key} className="text-center px-3 py-2 border-b">
                        <div className="flex items-center justify-center gap-2">
                          <Clock className="w-4 h-4" /> {day.label}
                        </div>
                        <div className="mt-1 flex items-center justify-center gap-2 text-xs text-gray-500 whitespace-nowrap">
                          <span>Manhã</span>
                          <span>Tarde</span>
                          <span>Noite</span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="sticky left-0 bg-white z-10 px-3 py-2 border-b text-sm">
                        {user.nome} {user.nivel ? `[${user.nivel}]` : ''}
                        <div className="text-xs text-gray-500">{user.cargo || '—'}</div>
                      </td>
                      {weekDays.map(day => {
                        const uidx = availabilityIndex[user.id] || {}
                        const cell = uidx[day.key] || { morning: false, afternoon: false, night: false }
                        const classes = {
                          morning: cell.morning ? periodMeta.morning.color : 'bg-gray-100 text-gray-400',
                          afternoon: cell.afternoon ? periodMeta.afternoon.color : 'bg-gray-100 text-gray-400',
                          night: cell.night ? periodMeta.night.color : 'bg-gray-100 text-gray-400',
                        }
                        return (
                          <td key={day.key} className="px-3 py-2 border-b align-top">
                            <div className="flex items-center justify-center gap-1 flex-nowrap">
                              <button
                                onClick={() => openCellModal(user, day.key, 'morning')}
                                className={`px-2 py-1 rounded-lg text-xs whitespace-nowrap ${classes.morning}`}
                                title="Manhã"
                              >Manhã</button>
                              <button
                                onClick={() => openCellModal(user, day.key, 'afternoon')}
                                className={`px-2 py-1 rounded-lg text-xs whitespace-nowrap ${classes.afternoon}`}
                                title="Tarde"
                              >Tarde</button>
                              <button
                                onClick={() => openCellModal(user, day.key, 'night')}
                                className={`px-2 py-1 rounded-lg text-xs whitespace-nowrap ${classes.night}`}
                                title="Noite"
                              >Noite</button>
                            </div>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Resumo rodapé */}
        <div className={embedded ? "mt-4" : "mt-6 card"}>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Resumo semanal</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {weekDays.map(day => (
              <div key={day.key} className="border rounded-lg p-3">
                <div className="font-medium text-gray-700 mb-2">{day.label}</div>
                <div className="flex items-center gap-2">
                  <Badge variant="info">Manhã: {summaryByDay[day.key]?.morning || 0} analistas</Badge>
                  <Badge variant="warning">Tarde: {summaryByDay[day.key]?.afternoon || 0} analistas</Badge>
                  <Badge variant="primary">Noite: {summaryByDay[day.key]?.night || 0} analistas</Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Modal de detalhes */}
        {modalCell && (
          <Modal isOpen={true} onClose={closeModal} title={`Detalhes - ${modalCell.user.nome} | ${modalCell.dayKey} - ${periodMeta[modalCell.period]?.label || modalCell.period}`}>
            <div className="space-y-3">
              <div className="text-sm text-gray-600">Visualização de slots para o período. Edição primária é feita na tela individual. {canEdit && 'Você possui permissão para editar.'}</div>
              <div className="grid grid-cols-1 gap-2">
                {(modalCell.slots || []).length === 0 ? (
                  <div className="text-gray-500 text-sm">Sem slots neste período</div>
                ) : (
                  modalCell.slots.map((s, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <span className={`inline-block w-2 h-2 rounded-full ${periodMeta[modalCell.period]?.dot || 'bg-gray-400'}`} />
                      <span>{`${s.horario_inicio} - ${s.horario_fim}`}</span>
                    </div>
                  ))
                )}
              </div>
              {canEdit && (
                <div className="pt-3 border-t">
                  <a
                    href={`/disponibilidades?user_id=${modalCell.user.id}&livre=1`}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                  >Abrir tela individual</a>
                </div>
              )}
            </div>
          </Modal>
        )}
      </div>
    </div>
  )
}

export default TeamAvailabilityPanel
