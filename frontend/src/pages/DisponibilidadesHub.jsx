import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CalendarRange, CalendarCheck2, Sunrise, Sunset, Moon, Loader } from 'lucide-react'
import api from '../services/api'

const Card = ({ to, icon: Icon, title, description, children }) => (
  <Link to={to} className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5">
    <div className="flex items-start">
      <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600">
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">{title}</div>
        <div className="text-sm text-gray-600 mb-3">{description}</div>
        {children}
      </div>
    </div>
  </Link>
)

const DisponibilidadesHub = () => {
  const [loading, setLoading] = useState(false)
  const [resumo, setResumo] = useState({ morning: 0, afternoon: 0, night: 0 })

  useEffect(() => {
    const fetchResumo = async () => {
      setLoading(true)
      try {
        const resp = await api.get('/disponibilidades')
        const rows = resp.data?.data || []
        const uniqMorning = new Set()
        const uniqAfternoon = new Set()
        const uniqNight = new Set()

        const toHour = (t) => parseInt(String(t).substring(0,2) || '0', 10)
        const overlaps = (startH, endH, blkStart, blkEnd) => (startH < blkEnd && endH > blkStart)

        rows.forEach(r => {
          const hi = toHour(r.horario_inicio)
          const hf = toHour(r.horario_fim)
          // Considera somente dias úteis para resumo
          const dia = String(r.dia_semana || '').toLowerCase()
          const isWeekday = ['segunda','terca','terça','quarta','quinta','sexta'].includes(dia)
          if (!isWeekday) return
          if (overlaps(hi, hf, 8, 12)) uniqMorning.add(r.user_id)
          if (overlaps(hi, hf, 13, 18)) uniqAfternoon.add(r.user_id)
          if (overlaps(hi, hf, 18, 23)) uniqNight.add(r.user_id)
        })
        setResumo({ morning: uniqMorning.size, afternoon: uniqAfternoon.size, night: uniqNight.size })
      } catch (error) {
        console.error('Erro ao carregar resumo de disponibilidades:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchResumo()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Disponibilidades</h1>
          <p className="text-gray-600">Escolha uma opção para visualizar, planejar ou consultar a agenda semanal.</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <ul className="space-y-4">
            <li>
              <Link to="/disponibilidades" className="group flex items-center p-4 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600 group-hover:bg-primary-100">
                  <CalendarClock className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">Visualizar Disponibilidades</div>
                  <div className="text-sm text-gray-600">Ver e editar horários por analista</div>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Sunrise className="w-4 h-4 mr-1" />
                      <span className="text-xs">Manhã</span>
                      <span className="ml-2 text-xs font-semibold">{loading ? <Loader className="w-3 h-3 animate-spin" /> : resumo.morning}</span>
                    </div>
                    <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                      <Sunset className="w-4 h-4 mr-1" />
                      <span className="text-xs">Tarde</span>
                      <span className="ml-2 text-xs font-semibold">{loading ? <Loader className="w-3 h-3 animate-spin" /> : resumo.afternoon}</span>
                    </div>
                    <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                      <Moon className="w-4 h-4 mr-1" />
                      <span className="text-xs">Noite</span>
                      <span className="ml-2 text-xs font-semibold">{loading ? <Loader className="w-3 h-3 animate-spin" /> : resumo.night}</span>
                    </div>
                  </div>
                </div>
              </Link>
            </li>
            <li>
              <Link to="/disponibilidades?livre=1" className="group flex items-center p-4 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600 group-hover:bg-primary-100">
                  <CalendarRange className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">Planejar Disponibilidades</div>
                  <div className="text-sm text-gray-600">Ajuste disponibilidades livremente escolhendo o analista</div>
                </div>
              </Link>
            </li>
            <li>
              <Link to="/agenda-semanal" className="group flex items-center p-4 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600 group-hover:bg-primary-100">
                  <CalendarCheck2 className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">Agenda Semanal</div>
                  <div className="text-sm text-gray-600">Consultar janelas cadastradas e validar disponibilidade</div>
                </div>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default DisponibilidadesHub
