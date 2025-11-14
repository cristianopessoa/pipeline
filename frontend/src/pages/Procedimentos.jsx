import React, { useState } from 'react'
import { ListOrdered, Save, Plus, Trash2 } from 'lucide-react'

const Procedimentos = () => {
  const [tipo, setTipo] = useState('')
  const [etapas, setEtapas] = useState([
    { nome: 'Preparação', obrigatoria: true },
    { nome: 'Checklist', obrigatoria: true },
    { nome: 'Migração', obrigatoria: true },
    { nome: 'Rollback', obrigatoria: false }
  ])

  const addEtapa = () => setEtapas(prev => ([...prev, { nome: '', obrigatoria: false }]))
  const removeEtapa = (idx) => setEtapas(prev => prev.filter((_, i) => i !== idx))
  const updateEtapa = (idx, patch) => setEtapas(prev => prev.map((e, i) => i === idx ? { ...e, ...patch } : e))

  const handleSubmit = (e) => {
    e.preventDefault()
    alert('Procedimento salvo (mock). Integração com backend pendente.')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex items-center space-x-3 mb-6">
          <ListOrdered className="w-6 h-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Procedimentos</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tipo de Procedimento</label>
            <input className="w-full border rounded px-3 py-2" value={tipo} onChange={e => setTipo(e.target.value)} placeholder="Ex: Upgrade Huawei, Migração LAN" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">Hierarquia e Sequência</label>
              <button type="button" onClick={addEtapa} className="inline-flex items-center px-3 py-1 bg-gray-100 rounded hover:bg-gray-200 text-gray-700">
                <Plus className="w-4 h-4 mr-1" /> Adicionar Etapa
              </button>
            </div>
            <div className="space-y-2">
              {etapas.map((etapa, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input className="flex-1 border rounded px-3 py-2" value={etapa.nome} onChange={e => updateEtapa(idx, { nome: e.target.value })} />
                  <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" checked={etapa.obrigatoria} onChange={e => updateEtapa(idx, { obrigatoria: e.target.checked })} /> Obrigatória
                  </label>
                  <button type="button" onClick={() => removeEtapa(idx)} className="px-3 py-2 text-gray-600 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-2">Padrão sugerido: Preparação → Checklist → Migração, e Rollback opcional.</p>
          </div>
          <button type="submit" className="inline-flex items-center px-5 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">
            <Save className="w-4 h-4 mr-2" /> Salvar (Mock)
          </button>
        </form>
      </div>
    </div>
  )
}

export default Procedimentos

