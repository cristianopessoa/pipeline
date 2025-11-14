import React from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, GitBranch, ExternalLink, FileText } from 'lucide-react'

const Card = ({ to, external, icon: Icon, title, description }) => {
  const Content = (
    <div className="group bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5">
      <div className="flex items-center">
        <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600">
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">{title}</div>
          <div className="text-sm text-gray-600">{description}</div>
        </div>
      </div>
    </div>
  )
  if (external) {
    return (
      <a href={to} target="_blank" rel="noreferrer" className="block">
        {Content}
      </a>
    )
  }
  return <Link to={to} className="block">{Content}</Link>
}

const AnalistaHome = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Área do Analista/Técnico</h1>
          <p className="text-gray-600">Selecione uma opção para iniciar seu fluxo.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card
            to="/sites"
            icon={ClipboardList}
            title="Preparar Site"
            description="Cadastro, conferência e preparação do site"
          />
          <Card
            to="/workflow"
            icon={GitBranch}
            title="Migrar Site"
            description="Fluxo de migração e acompanhamento de etapas"
          />
          <Card
            to="/template"
            icon={ExternalLink}
            title="Template Generator"
            description="Geração de templates de configuração (abre integrado)"
          />
          <Card
            to="/documentacao"
            icon={FileText}
            title="Documentação"
            description="Checklist e documentação pós-migração"
          />
        </div>
      </div>
    </div>
  )
}

export default AnalistaHome

