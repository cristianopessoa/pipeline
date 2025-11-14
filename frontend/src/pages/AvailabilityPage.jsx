import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  format,
  isToday,
  startOfWeek,
  addDays,
  setHours,
  setMinutes,
} from 'date-fns'
import {
  CalendarIcon,
  UserCircleIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from '@heroicons/react/24/outline'

// Página de Disponibilidades em DARK MODE com design premium
export default function AvailabilityPage() {
  const [activeTab, setActiveTab] = useState('equipe') // 'individual' | 'equipe'
  const [selectedDay, setSelectedDay] = useState('quarta')
  const [selectedWeek, setSelectedWeek] = useState('atual')
  const [searchTerm, setSearchTerm] = useState('')
  const [teamData, setTeamData] = useState([])
  const [modalAnalyst, setModalAnalyst] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const dias = [
    { id: 'segunda', label: 'Segunda-feira' },
    { id: 'terca', label: 'Terça-feira' },
    { id: 'quarta', label: 'Quarta-feira' },
    { id: 'quinta', label: 'Quinta-feira' },
    { id: 'sexta', label: 'Sexta-feira' },
    { id: 'sabado', label: 'Sábado' },
    { id: 'domingo', label: 'Domingo' },
  ]

  const semanas = [
    { id: 'anterior', label: 'Anterior' },
    { id: 'atual', label: 'Atual' },
    { id: 'proxima', label: 'Próxima' },
  ]

  const startHour = 8
  const endHour = selectedDay === 'sabado' ? 14 : 23
  const resolution = 1

  const hours = useMemo(() => {
    const arr = []
    for (let h = startHour; h <= endHour; h += resolution) {
      arr.push(h)
    }
    return arr
  }, [startHour, endHour, resolution])

  // Mock de dados + fallback para API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await axios.get(`/api/disponibilidades/equipe`, {
          params: { dia: selectedDay, semana: selectedWeek },
        })
        setTeamData(Array.isArray(data) ? data : [])
      } catch (err) {
        const mockAnalysts = [
          { id: 1, nome: 'Samuel Pereira', senioridade: 'junior' },
          { id: 2, nome: 'Ana Costa', senioridade: 'pleno' },
          { id: 3, nome: 'Bruno Lima', senioridade: 'senior' },
          { id: 4, nome: 'Carla Souza', senioridade: 'pleno' },
          { id: 5, nome: 'Diego Santos', senioridade: 'junior' },
          { id: 6, nome: 'Elisa Rocha', senioridade: 'senior' },
        ]
        const periodos = ['manha', 'tarde', 'noite']
        const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
        const mock = mockAnalysts.map((a) => {
          const slots = []
          for (let i = 0; i < rand(2, 5); i++) {
            const periodo = periodos[rand(0, periodos.length - 1)]
            const inicioH = rand(startHour, Math.min(endHour - 1, startHour + 4))
            const dur = rand(1, 3)
            const fimH = Math.min(endHour, inicioH + dur)
            slots.push({ periodo, inicio: `${String(inicioH).padStart(2, '0')}:00`, fim: `${String(fimH).padStart(2, '0')}:00` })
          }
          return { ...a, slots }
        })
        setTeamData(mock)
      }
    }
    fetchData()
  }, [selectedDay, selectedWeek])

  const filteredTeam = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return teamData
    return teamData.filter((a) => a.nome.toLowerCase().includes(term))
  }, [teamData, searchTerm])

  const now = new Date()
  const isSelectedToday = dias.find((d) => d.id === selectedDay)?.label
    ? dias.find((d) => d.id === selectedDay)?.label
    : ''

  const currentHour = now.getHours()
  const showNow = currentHour >= startHour && currentHour <= endHour && selectedWeek === 'atual'

  return (
    <div className="min-h-screen rd-dark-body">
      {/* Header sticky */}
      <header className="rd-header">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center justify-between h-14">
          <div className="flex items-center gap-3 rd-enter-left">
            <CalendarIcon className="w-5 h-5 text-[var(--accent)]" />
            <span className="text-[var(--text-light)] font-medium">Disponibilidades</span>
          </div>
          <nav className="flex items-center gap-6 rd-enter-top">
            <button
              className={`rd-header-link ${activeTab === 'individual' ? 'rd-header-link-active' : ''}`}
              onClick={() => setActiveTab('individual')}
            >
              Gestão Individual
            </button>
            <button
              className={`rd-header-link ${activeTab === 'equipe' ? 'rd-header-link-active' : ''}`}
              onClick={() => setActiveTab('equipe')}
            >
              Visualização Equipe
            </button>
          </nav>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside className="rd-sidebar hidden md:flex flex-col items-center py-4">
            <a href="#" aria-current="true" className="p-3" title="Disponibilidades">
              <CalendarIcon className="w-6 h-6" />
            </a>
            <a href="#" className="p-3" title="Usuários">
              <UserCircleIcon className="w-6 h-6" />
            </a>
          </aside>
        )}
        <div className="flex-1">
          {/* Filtros topo */}
          <div className="px-4 sm:px-6 lg:px-8 py-4">
            <div className="rd-card p-4 rd-enter-top">
              <div className="flex flex-col lg:flex-row gap-3 items-stretch">
                <select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value)}
                  className="rd-input px-3 py-2"
                >
                  {dias.map((d) => (
                    <option key={d.id} value={d.id}>{d.label}</option>
                  ))}
                </select>
                <select
                  value={selectedWeek}
                  onChange={(e) => setSelectedWeek(e.target.value)}
                  className="rd-input px-3 py-2"
                >
                  {semanas.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text)]" />
                  <input
                    className="rd-input pl-10 pr-3 py-2 w-full"
                    placeholder="Buscar analista"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button
                  className="rd-btn rd-btn-primary px-4 py-2"
                  onClick={() => setSidebarOpen((v) => !v)}
                >
                  {sidebarOpen ? 'Ocultar Sidebar' : 'Mostrar Sidebar'}
                </button>
              </div>
            </div>
          </div>

          {/* Conteúdo por aba */}
          {activeTab === 'equipe' ? (
            <TeamView
              hours={hours}
              team={filteredTeam}
              showNow={showNow}
              currentHour={currentHour}
              onClickAnalyst={setModalAnalyst}
            />
          ) : (
            <IndividualView />
          )}
        </div>
      </div>

      {/* Modal Analista */}
      {modalAnalyst && (
        <div className="modal-overlay" onClick={() => setModalAnalyst(null)}>
          <div className="modal-content rd-card" onClick={(e) => e.stopPropagation()}>
            <div className="p-4 border-b border-[color:rgba(155,156,167,0.25)]">
              <h2 className="text-[var(--text-light)] font-medium">{modalAnalyst.nome}</h2>
              <p className="text-[var(--text)]">{modalAnalyst.senioridade}</p>
            </div>
            <div className="p-4">
              <p className="text-[var(--text)]">Disponibilidades:</p>
              <ul className="mt-2 space-y-1 text-[var(--text-light)]">
                {(modalAnalyst.slots || []).map((s, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="inline-block w-2 h-2 rounded-full" style={{ background: `var(--${s.periodo})` }} />
                    <span>{s.periodo} • {s.inicio}-{s.fim}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function TeamView({ hours, team, showNow, currentHour, onClickAnalyst }) {
  const rowHeight = 56 // px

  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="rd-card p-4 rd-enter-left">
        <div className="rd-hour-grid" style={{ '--start-hour': 8, '--end-hour': 23 }}>
          {/* linha da hora atual */}
          {showNow && (
            <div
              className="rd-now-line"
              style={{ top: `${(currentHour - 8) * rowHeight}px` }}
            />
          )}

          {/* Grid de horas */}
          <div className="flex flex-col">
            {hours.map((h) => (
              <div key={h} className="rd-hour-row">
                <div className="rd-hour-label px-2">
                  {String(h).padStart(2, '0')}:00
                </div>
                <div className="flex items-center gap-3 py-2">
                  {team.map((a) => {
                    const slot = (a.slots || []).find((s) => {
                      const inicio = parseInt(s.inicio.split(':')[0], 10)
                      const fim = parseInt(s.fim.split(':')[0], 10)
                      return h >= inicio && h < fim
                    })
                    if (!slot) return null
                    return (
                      <button
                        key={`${a.id}-${h}`}
                        className="relative inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs rd-enter-top"
                        style={{ background: `var(--${slot.periodo})`, color: 'var(--text-light)' }}
                        onClick={() => onClickAnalyst(a)}
                        title={`${a.nome} [${a.senioridade}]`}
                      >
                        <UserCircleIcon className="w-4 h-4" />
                        <span className="whitespace-nowrap">{a.nome.split(' ')[0]}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rodapé resumo */}
        <div className="mt-4 text-sm text-[var(--text)]">
          {hours.length > 0 && (
            <span>
              {team.length} analistas disponíveis em {hours[0].toString().padStart(2, '0')}:00–{hours[1]?.toString().padStart(2, '0') || hours[0]+1}:00
            </span>
          )}
        </div>
      </div>
    </section>
  )
}

function IndividualView() {
  return (
    <section className="px-4 sm:px-6 lg:px-8">
      <div className="rd-card p-6 rd-enter-left">
        <h3 className="text-[var(--text-light)] font-medium mb-2">Gestão Individual</h3>
        <p className="text-[var(--text)]">Em breve: editor de disponibilidades por dia com toggles.</p>
      </div>
    </section>
  )
}

