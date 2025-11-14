import React, { useState } from 'react'
import { Building2, Save } from 'lucide-react'

const Projeto = () => {
  const [form, setForm] = useState({
    empresa_contratante: '',
    cliente_final: '',
    logo_url: '',
    endereco: '',
    contato_nome: '',
    contato_email: '',
    contato_telefone: ''
  })
  const onChange = (k, v) => setForm(prev => ({ ...prev, [k]: v }))
  const handleSubmit = (e) => {
    e.preventDefault()
    alert('Projeto salvo (mock). Integração com backend pendente.')
  }
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex items-center space-x-3 mb-6">
          <Building2 className="w-6 h-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Cadastro de Projeto</h1>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Empresa Contratante</label>
              <input className="w-full border rounded px-3 py-2" value={form.empresa_contratante} onChange={e => onChange('empresa_contratante', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cliente Final</label>
              <input className="w-full border rounded px-3 py-2" value={form.cliente_final} onChange={e => onChange('cliente_final', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Logo do Cliente/Projeto (URL)</label>
              <input className="w-full border rounded px-3 py-2" placeholder="https://..." value={form.logo_url} onChange={e => onChange('logo_url', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
              <textarea className="w-full border rounded px-3 py-2" rows={3} value={form.endereco} onChange={e => onChange('endereco', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contato (Nome)</label>
              <input className="w-full border rounded px-3 py-2" value={form.contato_nome} onChange={e => onChange('contato_nome', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contato (Email)</label>
              <input type="email" className="w-full border rounded px-3 py-2" value={form.contato_email} onChange={e => onChange('contato_email', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contato (Telefone)</label>
              <input className="w-full border rounded px-3 py-2" value={form.contato_telefone} onChange={e => onChange('contato_telefone', e.target.value)} />
            </div>
          </div>
          <button type="submit" className="inline-flex items-center px-5 py-2 bg-primary-600 text-white rounded hover:bg-primary-700">
            <Save className="w-4 h-4 mr-2" /> Salvar (Mock)
          </button>
        </form>
      </div>
    </div>
  )
}

export default Projeto

