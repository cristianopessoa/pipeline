import React, { useEffect, useState } from 'react'
import { CalendarRange, Save, Plus, Trash2, Users as UsersIcon, CalendarDays, Check, AlertTriangle } from 'lucide-react'
import axios from 'axios'
import toast from 'react-hot-toast'

const Alocacao = () => {
  const [blocos, setBlocos] = useState([
    { inicio: '08:00', fim: '12:00', tipo: 'planejamento', site: '', analistas: [] }
  ])
  const [dataInicio, setDataInicio] = useState(() => new Date().toISOString().split('T')[0])
  const [diasConsecutivos, setDiasConsecutivos] = useState(4)
  const [timezone] = useState('America/Sao_Paulo')
  const [users, setUsers] = useState([])
  const [previewJanelas, setPreviewJanelas] = useState([])
  const [saving, setSaving] = useState(false)
  const tipos = ['planejamento', 'checklist', 'migracao']

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const resp = await axios.get('/api/users')
        setUsers(resp.data?.data || [])
      } catch (error) {
        console.error('Erro ao carregar usuários:', error)
      }
    }
    fetchUsers()
  }, [])

  const addBloco = () => setBlocos(prev => ([...prev, { inicio: '', fim: '', tipo: 'planejamento', site: '', analistas: [] }]))
  const removeBloco = (idx) => setBlocos(prev => prev.filter((_, i) => i !== idx))
  const updateBloco = (idx, patch) => setBlocos(prev => prev.map((b, i) => i === idx ? { ...b, ...patch } : b))

  const toggleAnalistaInBloco = (idx, userId) => {
    setBlocos(prev => prev.map((b, i) => {
      if (i !== idx) return b
      const already = b.analistas.includes(userId)
      let next = already ? b.analistas.filter(id => id !== userId) : [...b.analistas, userId]
      if (next.length > 4) next = next.slice(0,4)
      return { ...b, analistas: next }
    }))
  }

  const gerarPreview = async () => {
    for (const b of blocos) {
      if (!b.inicio || !b.fim || !b.tipo || !b.site) {
        toast.error('Preencha início, fim, tipo e site em todos os blocos')
        return
      }
    }
    if (!dataInicio || !diasConsecutivos || diasConsecutivos < 1) {
      toast.error('Defina data de início e quantidade de dias')
      return
    }
    const baseDate = new Date(`${dataInicio}T00:00:00`)
    const janelas = []
    for (let d = 0; d < diasConsecutivos; d++) {
      const ref = new Date(baseDate)
      ref.setDate(ref.getDate() + d)
      const dateStr = ref.toISOString().split('T')[0]
      for (const b of blocos) {
        const inicio_at = `${dateStr} ${b.inicio}:00`
        const fim_at = `${dateStr} ${b.fim}:00`
        janelas.push({
          tipo: b.tipo,
          site_nome: b.site,
          inicio_at,
          fim_at,
          timezone,
          analistas: b.analistas,
          invalidAnalysts: [],
          descricao: `Janela ${b.tipo} • ${b.site} • ${dateStr} ${b.inicio}-${b.fim}`,
        })
      }
    }
    // valida disponibilidade dos analistas selecionados em cada janela
    const disponibilidadeCache = {}
    const diasSemana = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado']
    for (const j of janelas) {
      for (const userId of (j.analistas || [])) {
        if (!disponibilidadeCache[userId]) {
          try {
            const resp = await axios.get(`/api/disponibilidades/user/${userId}`)
            disponibilidadeCache[userId] = resp.data?.data || []
          } catch (error) {
            disponibilidadeCache[userId] = []
          }
        }
        const slots = disponibilidadeCache[userId]
        const dt = new Date(j.inicio_at)
        const dia = diasSemana[dt.getDay()].toLowerCase()
        const [hIni] = j.inicio_at.substring(11,16).split(':')
        const [hFim] = j.fim_at.substring(11,16).split(':')
        const disponivel = slots.some(s => {
          const diaOk = (s.dia_semana || '').toLowerCase() === dia
          const hi = parseInt((s.horario_inicio || '').substring(0,2) || '0', 10)
          const hf = parseInt((s.horario_fim || '').substring(0,2) || '0', 10)
          const jIni = parseInt(hIni, 10)
          const jFim = parseInt(hFim, 10)
          return diaOk && hi <= jIni && hf >= jFim
        })
        if (!disponivel) {
          j.invalidAnalysts.push(userId)
        }
      }
    }
    setPreviewJanelas(janelas)
    const totalInvalid = janelas.reduce((acc, j) => acc + (j.invalidAnalysts?.length || 0), 0)
    if (totalInvalid > 0) {
      toast.error(`Pré-visualização gerada com alertas: ${totalInvalid} indisponíveis encontrados`)
    } else {
      toast.success(`Geradas ${janelas.length} janelas para pré-visualização`)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (previewJanelas.length === 0) {
      toast.error('Gere a pré-visualização antes de salvar')
      return
    }
    setSaving(true)
    try {
      // bloqueia salvar se houver indisponíveis
      const invalidTotal = previewJanelas.reduce((acc, j) => acc + (j.invalidAnalysts?.length || 0), 0)
      if (invalidTotal > 0) {
        toast.error('Corrija analistas indisponíveis nas janelas antes de salvar')
        setSaving(false)
        return
      }
      const payload = { items: previewJanelas }
      const resp = await axios.post('/api/alocacoes/bulk', payload)
      if (resp.data?.success || Array.isArray(resp.data?.data)) {
        toast.success('Janelas de alocação criadas com sucesso!')
        setPreviewJanelas([])
      } else {
        toast.success('Solicitação enviada. Verifique logs do backend.')
      }
    } catch (error) {
      console.error('Erro ao salvar alocações:', error)
      const msg = error.response?.data?.error || 'Erro ao criar alocações'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto">
        <div className="page-header">
          <div className="page-header-title">
            <CalendarRange className="page-header-icon" />
            <h1 className="page-header-text">Planejar Alocação</h1>
          </div>
          <p className="page-header-description">Criar janelas por bloco de horas e tipo, associando sites e até 4 analistas.</p>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="control-panel-grid">
              <div className="form-group">
                <label className="form-label">
                  <CalendarDays className="form-label-icon" />
                  Data de Início
                </label>
                <input type="date" className="input" value={dataInicio} onChange={e => setDataInicio(e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Dias Consecutivos</label>
                <input type="number" min={1} max={30} className="input" value={diasConsecutivos} onChange={e => setDiasConsecutivos(parseInt(e.target.value || '1', 10))} />
              </div>
              <div className="form-group">
                <label className="form-label">Timezone</label>
                <input className="input" value={timezone} readOnly />
              </div>
              <div className="form-group flex items-end">
                <button type="button" onClick={addBloco} className="btn btn-secondary btn-icon">
                  <Plus className="w-4 h-4" />
                  <span>Adicionar Bloco</span>
                </button>
              </div>
            </div>
            {blocos.map((b, idx) => (
              <div key={idx} className="card space-y-3">
                <div className="control-panel-grid">
                  <div className="form-group">
                    <label className="form-label">Início</label>
                    <input className="input" placeholder="08:00" value={b.inicio} onChange={e => updateBloco(idx, { inicio: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fim</label>
                    <input className="input" placeholder="12:00" value={b.fim} onChange={e => updateBloco(idx, { fim: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tipo</label>
                    <select className="input" value={b.tipo} onChange={e => updateBloco(idx, { tipo: e.target.value })}>
                      {tipos.map(t => (<option key={t} value={t}>{t}</option>))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Site</label>
                    <input className="input" placeholder="Nome do site" value={b.site} onChange={e => updateBloco(idx, { site: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    <UsersIcon className="form-label-icon" />
                    Analistas (até 4)
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {users.map(u => (
                      <label key={u.id} className={`flex items-center gap-2 px-2 py-1 rounded border ${blocos[idx].analistas.includes(u.id) ? 'border-primary-300 bg-primary-50' : 'border-gray-200'}`}>
                        <input
                          type="checkbox"
                          checked={blocos[idx].analistas.includes(u.id)}
                          onChange={() => toggleAnalistaInBloco(idx, u.id)}
                        />
                        <span className="text-sm text-gray-700 truncate">{u.nome}</span>
                      </label>
                    ))}
                  </div>
                  {blocos[idx].analistas.length > 4 && (
                    <div className="mt-2 text-xs text-amber-700 inline-flex items-center"><AlertTriangle className="w-4 h-4 mr-1" /> Máximo de 4 analistas por janela</div>
                  )}
                </div>
                <div className="flex justify-end">
                  <button type="button" onClick={() => removeBloco(idx)} className="btn btn-danger btn-icon">
                    <Trash2 className="w-4 h-4" />
                    <span>Remover Bloco</span>
                  </button>
                </div>
              </div>
            ))}
            <div className="control-panel">
              <div className="flex items-center justify-between">
                <button type="button" onClick={gerarPreview} className="btn btn-secondary btn-icon">
                  <Check className="w-4 h-4" />
                  <span>Gerar Pré-visualização</span>
                </button>
                <div className="text-sm text-gray-600">{previewJanelas.length > 0 ? `${previewJanelas.length} janelas prontas para salvar` : 'Nenhuma pré-visualização gerada'}</div>
              </div>
            </div>
            {previewJanelas.length > 0 && (
              <div className="card">
                <div className="stats-panel">
                  <div className="text-sm font-semibold text-gray-700 mb-2">Pré-visualização</div>
                  <div className="space-y-2">
                    {previewJanelas.map((j, i) => (
                      <div key={i} className="text-sm bg-white rounded border border-gray-200 px-3 py-2">
                        <div className="flex items-center justify-between">
                          <div className="text-gray-800">{j.descricao}</div>
                          <div className="text-gray-600">Analistas: {j.analistas.length}</div>
                        </div>
                        {Array.isArray(j.invalidAnalysts) && j.invalidAnalysts.length > 0 && (
                          <div className="mt-2 text-amber-700">
                            Indisponíveis: {j.invalidAnalysts.map(id => (users.find(u => u.id === id)?.nome || id)).join(', ')}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div className="action-buttons">
              <button type="submit" className="btn btn-primary btn-icon" disabled={saving}>
                <Save className="w-4 h-4" />
                <span>{saving ? 'Salvando...' : 'Salvar Janelas'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Alocacao
