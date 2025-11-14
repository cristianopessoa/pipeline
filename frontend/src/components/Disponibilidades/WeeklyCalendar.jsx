import React from 'react'
import { Clock } from 'lucide-react'

/**
 * Componente WeeklyCalendar - Calendário semanal arrojado
 * 
 * @param {Array} slots - Horários selecionados [{hora_inicio, hora_fim, dia_semana}]
 * @param {Function} onToggleSlot - Callback ao selecionar/desselecionar horário
 * @param {Boolean} readOnly - Modo somente leitura
 */
const WeeklyCalendar = ({ slots = [], onToggleSlot, readOnly = false, dayFilter = '', timeRange = null }) => {
  const diasDaSemana = [
    { key: 'segunda', label: 'Segunda' },
    { key: 'terca', label: 'Terça' },
    { key: 'quarta', label: 'Quarta' },
    { key: 'quinta', label: 'Quinta' },
    { key: 'sexta', label: 'Sexta' },
    { key: 'sabado', label: 'Sábado' }
  ]

  // Gera horários de 08h às 23h (seg-sex, fim às 23:00) e 08h às 14h (sab, fim às 14:00)
  const gerarHorarios = (dia) => {
    const horarios = []
    const maxStart = dia === 'sabado' ? 13 : 22
    
    for (let hora = 8; hora <= maxStart; hora++) {
      const inicio = `${hora.toString().padStart(2, '0')}:00`
      const fimHora = (hora + 1).toString().padStart(2, '0')
      const fim = `${fimHora}:00`
      // aplica filtro por faixa de horário, se fornecido
      const dentroFaixa = !timeRange || !timeRange.inicio || !timeRange.fim
        ? true
        : (inicio >= timeRange.inicio && fim <= timeRange.fim)
      if (!dentroFaixa) continue
      horarios.push({
        inicio,
        fim,
        label: `${hora.toString().padStart(2, '0')}:00`
      })
    }
    
    return horarios
  }

  // Verifica se um horário está selecionado
  const isSlotSelected = (dia, horarioInicio) => {
    return slots.some(slot => 
      slot.dia_semana === dia && slot.horario_inicio === horarioInicio
    )
  }

  // Toggle de seleção de horário
  const handleToggleSlot = (dia, horarioInicio, horarioFim) => {
    if (readOnly) return
    
    const slotIndex = slots.findIndex(slot => 
      slot.dia_semana === dia && slot.horario_inicio === horarioInicio
    )
    
    if (slotIndex >= 0) {
      // Remove
      onToggleSlot(slots.filter((_, index) => index !== slotIndex))
    } else {
      // Adiciona
      onToggleSlot([...slots, { dia_semana: dia, horario_inicio: horarioInicio, horario_fim: horarioFim }])
    }
  }

  // Determina o período do dia
  const getPeriodo = (hora) => {
    const h = parseInt(hora.split(':')[0])
    if (h >= 8 && h < 13) return 'morning'
    if (h >= 13 && h < 18) return 'afternoon'
    if (h >= 18) return 'night'
    return null
  }

  // Agrupa horários por período
  const agruparPorPeriodo = (horarios, dia) => {
    const periodos = {
      morning: [],
      afternoon: [],
      night: []
    }
    
    horarios.forEach(h => {
      const periodo = getPeriodo(h.inicio)
      if (periodo) {
        periodos[periodo].push(h)
      }
    })
    
    return periodos
  }

  const periodosConfig = {
    morning: {
      label: 'Manhã',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-300',
      selectedBg: 'bg-blue-500',
      hoverBg: 'hover:bg-blue-100'
    },
    afternoon: {
      label: 'Tarde',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-300',
      selectedBg: 'bg-orange-500',
      hoverBg: 'hover:bg-orange-100'
    },
    night: {
      label: 'Noite',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-300',
      selectedBg: 'bg-purple-500',
      hoverBg: 'hover:bg-purple-100'
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {diasDaSemana
        .filter(d => (dayFilter ? d.key === dayFilter : true))
        .map(dia => {
        const horarios = gerarHorarios(dia.key)
        const periodos = agruparPorPeriodo(horarios, dia.key)
        
        return (
          <div key={dia.key} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-shadow">
            {/* Header do Dia */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-4">
              <h3 className="text-white font-bold text-lg flex items-center">
                <Clock className="w-5 h-5 mr-2" />
                {dia.label}
              </h3>
            </div>
            
            <div className="p-4 space-y-4">
              {/* Blocos de Períodos */}
              {Object.entries(periodos).map(([periodoKey, horariosPeriodo]) => {
                if (horariosPeriodo.length === 0) return null
                
                const config = periodosConfig[periodoKey]
                
                return (
                  <div key={periodoKey}>
                    <h4 className="text-sm font-semibold text-gray-600 mb-2 uppercase tracking-wide">
                      {config.label}
                    </h4>
                    <div className={`${config.bgColor} ${config.borderColor} border-l-4 rounded-lg p-3`}>
                      <div className="flex flex-wrap gap-2">
                        {horariosPeriodo.map(h => {
                          const selected = isSlotSelected(dia.key, h.inicio)
                          
                          return (
                            <button
                              key={h.inicio}
                              onClick={() => handleToggleSlot(dia.key, h.inicio, h.fim)}
                              disabled={readOnly}
                              className={`
                                px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                                ${selected 
                                  ? `${config.selectedBg} text-white shadow-md transform scale-105` 
                                  : `bg-white text-gray-700 border border-gray-300 ${!readOnly && config.hoverBg}`
                                }
                                ${readOnly ? 'cursor-default' : 'cursor-pointer hover:shadow-md'}
                              `}
                            >
                              {h.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )
              })}
              
              {/* Mensagem se não houver períodos */}
              {Object.values(periodos).every(p => p.length === 0) && (
                <div className="text-center py-4 text-gray-400 italic">
                  Sem horários disponíveis
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default WeeklyCalendar
