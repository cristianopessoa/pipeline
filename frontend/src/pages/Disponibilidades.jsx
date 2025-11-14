import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Calendar, Save, UserCheck, Loader, CalendarDays, Trash2, Upload } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../services/api'
import WeeklyCalendar from '../components/Disponibilidades/WeeklyCalendar'
import TeamAvailabilityPanel from './TeamAvailabilityPanel'
import Badge from '../components/common/Badge'
import Modal from '../components/common/Modal'

const Disponibilidades = () => {
  const profile = (localStorage.getItem('perfil') || localStorage.getItem('cargo') || '').toLowerCase().trim()
  const normalized = profile.replace(/\s+/g, '_')
  // modo livre permite escolha de analista independente de perfil
  
  const freeMode = React.useMemo(() => {
    try {
      const params = new URLSearchParams(location.search || '')
      return params.get('livre') === '1' || params.get('modo') === 'livre'
    } catch {
      return false
    }
  }, [location.search])
  const canChooseAnalystBase = ['admin','coordenador','gestor_projetos','gerente_projetos','gestor_de_projetos','gerente_de_projetos'].includes(normalized)
  const canChooseAnalyst = freeMode || canChooseAnalystBase
  const [users, setUsers] = useState([])
  const [selectedUser, setSelectedUser] = useState(null)
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [selectedSlots, setSelectedSlots] = useState([])
  const [existingDisponibilidades, setExistingDisponibilidades] = useState([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [isImportSimpleOpen, setIsImportSimpleOpen] = useState(false)
  const [importSimpleText, setImportSimpleText] = useState('')
  // Filtros de visualização
  const [filtroDia, setFiltroDia] = useState('')
  const [filtroInicio, setFiltroInicio] = useState('')
  const [filtroFim, setFiltroFim] = useState('')
  // Busca de usuário na combo
  const [userSearch, setUserSearch] = useState('')
  // Modo livre exibe visão semanal da equipe por padrão

  // Exibição de datas em formato DD-MM-AAAA
  const [dataInicioDisplay, setDataInicioDisplay] = useState('')
  const [dataFimDisplay, setDataFimDisplay] = useState('')

  // Semana (Seg-Sáb) com navegação
  const [weekOffset, setWeekOffset] = useState(0)

  const isoToDisplay = (iso) => {
    if (!iso) return ''
    const [y, m, d] = iso.split('-')
    if (!y || !m || !d) return ''
    return `${d}-${m}-${y}`
  }
  const displayToIso = (display) => {
    if (!display) return ''
    const cleaned = display.replace(/\D/g, '')
    if (cleaned.length !== 8) return ''
    const d = cleaned.slice(0, 2)
    const m = cleaned.slice(2, 4)
    const y = cleaned.slice(4, 8)
    const iso = `${y}-${m}-${d}`
    const dt = Date.parse(iso)
    if (Number.isNaN(dt)) return ''
    return iso
  }
  const maskDate = (value) => {
    const digits = value.replace(/\D/g, '').slice(0, 8)
    if (digits.length <= 2) return digits
    if (digits.length <= 4) return `${digits.slice(0, 2)}-${digits.slice(2)}`
    return `${digits.slice(0, 2)}-${digits.slice(2, 4)}-${digits.slice(4)}`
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
  const applyWeekRange = (offset = 0) => {
    const base = new Date()
    base.setDate(base.getDate() + offset * 7)
    const start = startOfWeekMonday(base)
    const end = endOfWeekSaturday(base)
    const startIso = dateToIso(start)
    const endIso = dateToIso(end)
    setDataInicio(startIso)
    setDataInicioDisplay(isoToDisplay(startIso))
    setDataFim(endIso)
    setDataFimDisplay(isoToDisplay(endIso))
  }

  // Pré-seleção de analista via query param (ex.: ?user_id=123)
  React.useEffect(() => {
    try {
      const params = new URLSearchParams((typeof window !== 'undefined' && window.location && window.location.search) || '')
      const uidStr = params.get('user_id')
      if (uidStr && users.length > 0) {
        const u = users.find(x => x.id === parseInt(uidStr, 10))
        if (u) setSelectedUser(u)
      }
    } catch {}
  }, [users])

  const location = useLocation()

  // Carregar usuários
  const fetchUsers = async () => {
    try {
      const response = await api.get('/analistas')
      setUsers(response.data.data || [])
    } catch (error) {
      console.error('Erro ao carregar analistas:', error)
      toast.error('Erro ao carregar analistas')
    }
  }

  // Carregar disponibilidades existentes do usuário selecionado
  const fetchUserDisponibilidades = async (userId) => {
    if (!userId) return
    
    setLoading(true)
    try {
      const response = await api.get('/disponibilidades', { params: { analista_id: userId } })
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
    applyWeekRange(0)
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
      // Persistir user_id na URL para facilitar compartilhamento
      try {
        const url = new URL(window.location.href)
        url.searchParams.set('user_id', String(selectedUser.id))
        window.history.replaceState(null, '', url.toString())
      } catch {}
    } else {
      setSelectedSlots([])
      setExistingDisponibilidades([])
      try {
        const url = new URL(window.location.href)
        url.searchParams.delete('user_id')
        window.history.replaceState(null, '', url.toString())
      } catch {}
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
          await api.delete(`/disponibilidades/${disp.id}`)
        }
      }
      
      // Cria novos slots em batch
      await api.post('/disponibilidades/batch', {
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
      porDia: {},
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

  // Resumo por blocos de horas (manhã, tarde, noite) para o usuário selecionado
  const getBlockStats = () => {
    const toHour = (t) => parseInt(String(t).substring(0,2) || '0', 10)
    const overlaps = (startH, endH, blkStart, blkEnd) => (startH < blkEnd && endH > blkStart)
    const res = { morning: 0, afternoon: 0, night: 0 }
    selectedSlots.forEach(s => {
      const hi = toHour(s.horario_inicio)
      const hf = toHour(s.horario_fim)
      if (overlaps(hi, hf, 8, 12)) res.morning++
      if (overlaps(hi, hf, 13, 18)) res.afternoon++
      if (overlaps(hi, hf, 18, 23)) res.night++
    })
    return res
  }
  const blockStats = getBlockStats()

  return (
    <>
    <div className="page-container">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="page-header">
          <div className="page-header-title">
          <CalendarDays className="page-header-icon" />
            <h1 className="page-header-text">Disponibilidades</h1>
          </div>
          <p className="page-header-description">
            Gerenciar disponibilidade de horários dos analistas
          </p>
        </div>

        {/* Painel de Controle */}
        <div className="control-panel">
          <div className="control-panel-grid">
            {/* Seletor de Analista - sempre disponível (atuando como filtro em modo livre) */}
            <div className="form-group">
              <label className="form-label">
                <UserCheck className="form-label-icon" />
                Selecionar Analista *
              </label>
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Buscar analista por nome, cargo ou nível"
                className="input mb-1"
              />
              <select
                value={selectedUser?.id || ''}
                onChange={(e) => {
                  const val = e.target.value
                  if (!val) {
                    setSelectedUser(null)
                    return
                  }
                  const user = users.find(u => u.id === parseInt(val, 10))
                  setSelectedUser(user || null)
                }}
                className="input"
              >
                {freeMode ? (
                  <option value="">Todos os analistas</option>
                ) : (
                  <option value="">Selecione um analista...</option>
                )}
                {users
                  .filter(u => {
                    const q = userSearch.trim().toLowerCase()
                    if (!q) return true
                    const composite = `${u.nome || ''} ${(u.cargo || '')} ${(u.nivel || '')}`.toLowerCase()
                    return composite.includes(q)
                  })
                  .map(user => (
                  <option key={user.id} value={user.id}>
                    {user.nome} - {user.cargo || 'Sem cargo'} {user.nivel && `(${user.nivel})`}
                  </option>
                ))}
              </select>
            </div>

            {/* Data Início */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="w-4 h-4 inline mr-1" />
                Data Início *
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{2}-\d{2}-\d{4}"
                placeholder="DD-MM-AAAA"
                value={dataInicioDisplay}
                onChange={(e) => {
                  const masked = maskDate(e.target.value)
                  setDataInicioDisplay(masked)
                  const iso = displayToIso(masked)
                  if (iso) setDataInicio(iso)
                }}
                className="input"
              />
            </div>

            {/* Data Fim */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <Calendar className="w-4 h-4 inline mr-1" />
                Data Fim (opcional)
              </label>
              <input
                type="text"
                inputMode="numeric"
                pattern="\d{2}-\d{2}-\d{4}"
                placeholder="DD-MM-AAAA"
                value={dataFimDisplay}
                onChange={(e) => {
                  const masked = maskDate(e.target.value)
                  setDataFimDisplay(masked)
                  const iso = displayToIso(masked)
                  // Apenas define se estiver válido; se vazio, limpa
                  if (iso) {
                    setDataFim(iso)
                  } else if (!masked) {
                    setDataFim('')
                  }
                }}
                className="input"
              />
            </div>

            {/* Semana (Seg–Sáb) */}
            <div className="flex-1 min-w-[220px]">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                <CalendarDays className="w-4 h-4 inline mr-1" />
                Semana (Seg–Sáb)
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const next = weekOffset - 1
                    setWeekOffset(next)
                    applyWeekRange(next)
                  }}
                  className="btn btn-secondary"
                >Anterior</button>
                <button
                  onClick={() => {
                    setWeekOffset(0)
                    applyWeekRange(0)
                  }}
                  className="btn btn-secondary"
                >Atual</button>
                <button
                  onClick={() => {
                    const next = weekOffset + 1
                    setWeekOffset(next)
                    applyWeekRange(next)
                  }}
                  className="btn btn-secondary"
                >Próxima</button>
              </div>
              <div className="mt-1 text-xs text-gray-600">
                {`Seg: ${dataInicioDisplay || '-'} — Sáb: ${dataFimDisplay || '-'}`}
              </div>
            </div>
          </div>

          {/* Estatísticas e Ações (somente fora do modo livre) */}
          {selectedUser && !freeMode && (
            <div className="stats-panel">
              <div className="flex items-center justify-between flex-wrap gap-4">
                {/* Estatísticas */}
                <div className="stats-container">
                  <div className="stat-item">
        <div className="stat-value">{stats.total}</div>
                    <div className="stat-label">Horários</div>
                  </div>
                  
                  {Object.keys(stats.porDia).length > 0 && (
                    <div className="stats-badges">
                      {Object.entries(stats.porDia).map(([dia, qtd]) => (
                        <Badge key={dia} variant="info">
                          {dia}: {qtd}h
                        </Badge>
                      ))}
                    </div>
                  )}
                  {/* Resumo por Blocos */}
                  <div className="stats-badges">
                    <Badge variant="warning">Manhã: {blockStats.morning}</Badge>
                    <Badge variant="success">Tarde: {blockStats.afternoon}</Badge>
                    <Badge variant="primary">Noite: {blockStats.night}</Badge>
                  </div>
                </div>

                {/* Botões de Ação */}
                <div className="action-buttons">
                  <button
                    onClick={() => setIsImportSimpleOpen(true)}
                    className="btn btn-secondary btn-icon"
                    title="Importar JSON simples"
                  >
                    <Upload className="w-4 h-4" />
                    <span>Importar JSON Simples</span>
                  </button>
                  {selectedSlots.length > 0 && (
                    <button
                      onClick={handleClear}
                      className="btn btn-secondary btn-icon"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Limpar</span>
                    </button>
                  )}
                  
                  <button
                    onClick={handleSave}
                    disabled={saving || selectedSlots.length === 0}
                    className="btn btn-primary btn-icon disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* Conteúdo principal */}
          {freeMode ? (
            // Em modo livre, sempre mostrar a disponibilidade semanal da equipe
            <TeamAvailabilityPanel embedded filterUserId={selectedUser?.id || null} />
          ) : selectedUser ? (
            loading ? (
            <div className="loading-container">
            <Loader className="loading-spinner" />
              <span className="loading-text">Carregando disponibilidades...</span>
            </div>
          ) : (
            <>
              {/* Informações */}
        <div className="info-panel">
          <p className="info-panel-text">
                  <strong>Instruções:</strong> Clique nos horários para selecionar/desselecionar. 
                  Os horários em azul escuro estão selecionados. 
                  Disponibilidade de <strong>segunda a sexta das 08h às 23h</strong> e <strong>sábado das 08h às 14h</strong>.
                </p>
              </div>
              
              {/* Filtros de visualização */}
              <div className="filter-grid">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dia</label>
                  <select className="input" value={filtroDia} onChange={e => setFiltroDia(e.target.value)}>
                    <option value="">Todos</option>
                    <option value="segunda">Segunda</option>
                    <option value="terca">Terça</option>
                    <option value="quarta">Quarta</option>
                    <option value="quinta">Quinta</option>
                    <option value="sexta">Sexta</option>
                    <option value="sabado">Sábado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Início (faixa)</label>
                  <input type="time" className="input" value={filtroInicio} onChange={e => setFiltroInicio(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fim (faixa)</label>
                  <input type="time" className="input" value={filtroFim} onChange={e => setFiltroFim(e.target.value)} />
                </div>
              </div>
              <div className="filter-actions">
                <button
                  type="button"
                  onClick={() => { setFiltroDia(''); setFiltroInicio(''); setFiltroFim(''); }}
                  className="btn btn-secondary text-sm"
                >
                  Limpar filtros
                </button>
              </div>

              <WeeklyCalendar
                slots={selectedSlots}
                onToggleSlot={setSelectedSlots}
                readOnly={false}
                dayFilter={filtroDia || ''}
                timeRange={(filtroInicio && filtroFim) ? { inicio: filtroInicio, fim: filtroFim } : null}
              />
            </>
          )
        ) : (
          <div className="empty-state">
            <UserCheck className="empty-state-icon" />
            <h3 className="empty-state-title">
              {canChooseAnalyst ? 'Selecione um analista' : 'Acesso individual não identificado'}
            </h3>
            <p className="empty-state-text">
              {canChooseAnalyst 
                ? 'Escolha um analista acima para gerenciar suas disponibilidades'
                : 'Analistas e técnicos não escolhem outros analistas. Use seu próprio acesso.'}
            </p>
          </div>
        )}
      </div>
    </div>
    {/* Modal: Importar JSON Simples */}
    <Modal isOpen={isImportSimpleOpen} onClose={() => setIsImportSimpleOpen(false)} title="Importar Disponibilidades (JSON simples)">
      <div className="modal-simple">
        <p className="modal-description">
          Cole um JSON no formato simples. Cada entrada pode ter
          <code className="mx-1">user_id</code> ou <code className="mx-1">analista_id</code>,
          <code className="mx-1">date</code> ou <code className="mx-1">inicio</code> (aceita <code>YYYY-MM-DD</code> ou <code>DD-MM-YY</code>),
          opcional <code className="mx-1">fim</code>, e lista <code className="mx-1">horas</code> como ["HH"|"HH:MM"].
        </p>
        <textarea
          value={importSimpleText}
          onChange={(e) => setImportSimpleText(e.target.value)}
          placeholder='[\n  { "analista_id": 10, "inicio": "10-11-25", "fim": "10-11-25", "horas": ["14","15","16"], "timezone": "America/Sao_Paulo" }\n]'
          className="modal-textarea"
        />
        <div className="modal-actions">
          <button
            onClick={() => setIsImportSimpleOpen(false)}
            className="btn btn-secondary"
          >
            Cancelar
          </button>
          <button
            onClick={async () => {
              if (!selectedUser) {
                toast.error('Selecione um analista antes de importar')
                return
              }
              let payload
              try {
                payload = JSON.parse(importSimpleText)
              } catch (e) {
                toast.error('JSON inválido')
                return
              }
              try {
                // Normaliza payload para array e injeta user_id se ausente
                let entries
                if (Array.isArray(payload)) {
                  entries = payload
                } else if (payload && Array.isArray(payload.entries)) {
                  entries = payload.entries
                } else if (payload && typeof payload === 'object') {
                  entries = [payload]
                } else {
                  toast.error('Formato de JSON não suportado')
                  return
                }

                entries = entries.map((item) => {
                  const hasUser = item.user_id != null || item.analista_id != null
                  if (!hasUser) {
                    return { ...item, user_id: selectedUser.id }
                  }
                  return item
                })

                const res = await api.post('/disponibilidades/import/simple', entries)
                const imported = res.data?.imported || (res.data?.data?.length ?? 0)
                toast.success(`${imported} horários importados com sucesso!`)
                setIsImportSimpleOpen(false)
                setImportSimpleText('')
                fetchUserDisponibilidades(selectedUser.id)
              } catch (error) {
                console.error('Erro ao importar:', error)
                const msg = error.response?.data?.error || error.response?.data?.message || 'Falha na importação'
                toast.error(msg)
              }
            }}
            className="btn btn-primary"
          >
            Importar
          </button>
        </div>
      </div>
    </Modal>
    </>
  )
}

export default Disponibilidades
