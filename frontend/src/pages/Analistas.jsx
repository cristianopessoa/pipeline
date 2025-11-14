import React, { useState } from 'react'
import { UserPlus, Save } from 'lucide-react'

const Analistas = () => {
  const [form, setForm] = useState({
    nome: '',
    email: '',
    data_nascimento: '',
    foto_url: '',
    certificacoes: '',
    perfil: 'analista',
    tipo: 'hibrido',
    linkedin: ''
  })

  const onChange = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const perfis = [
    { value: 'admin', label: 'Admin' },
    { value: 'coordenador', label: 'Coordenador' },
    { value: 'analista', label: 'Analista' },
    { value: 'tecnico', label: 'Técnico' }
  ]
  const tipos = [
    { value: 'hibrido', label: 'Híbrido' },
    { value: 'presencial', label: 'Presencial' },
    { value: 'remoto', label: 'Remoto' }
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    alert('Cadastro de analista criado (mock). Integração com backend pendente.')
  }

  return (
    <div className="page-container">
      <div className="max-w-3xl mx-auto">
        <div className="page-header">
          <div className="page-header-title">
            <UserPlus className="page-header-icon" />
            <h1 className="page-header-text">Cadastro de Analistas</h1>
          </div>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="control-panel-grid">
              <div className="form-group">
                <label className="form-label">Nome</label>
                <input className="input" value={form.nome} onChange={e => onChange('nome', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input type="email" className="input" value={form.email} onChange={e => onChange('email', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Data de Nascimento</label>
                <input type="date" className="input" value={form.data_nascimento} onChange={e => onChange('data_nascimento', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Foto (URL)</label>
                <input className="input" placeholder="https://..." value={form.foto_url} onChange={e => onChange('foto_url', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Certificações</label>
                <textarea className="input" rows={3} placeholder="Ex: CCNA, CCNP" value={form.certificacoes} onChange={e => onChange('certificacoes', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Perfil</label>
                <select className="input" value={form.perfil} onChange={e => onChange('perfil', e.target.value)}>
                  {perfis.map(p => (<option key={p.value} value={p.value}>{p.label}</option>))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="input" value={form.tipo} onChange={e => onChange('tipo', e.target.value)}>
                  {tipos.map(t => (<option key={t.value} value={t.value}>{t.label}</option>))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Perfil LinkedIn</label>
                <input className="input" placeholder="https://www.linkedin.com/in/" value={form.linkedin} onChange={e => onChange('linkedin', e.target.value)} />
              </div>
            </div>
            <div className="action-buttons">
              <button type="submit" className="btn btn-primary btn-icon">
                <Save className="w-4 h-4" />
                <span>Salvar (Mock)</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Analistas

