import React from 'react'
import { Link } from 'react-router-dom'
import { Users as UsersIcon, Building2, Network, CalendarClock, Database } from 'lucide-react'

const Card = ({ to, icon: Icon, title, description }) => (
  <Link to={to} className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5">
    <div className="flex items-center">
      <div className="mr-4 p-3 rounded-lg bg-primary-50 text-primary-600">
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">{title}</div>
        <div className="text-sm text-gray-600">{description}</div>
      </div>
    </div>
  </Link>
)

const Cadastros = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Cadastros Gerenciais</h1>
          <p className="text-gray-600">Agrupamento central dos módulos de cadastro e gestão.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Card
            to="/users"
            icon={UsersIcon}
            title="Usuários"
            description="Cadastro, edição e permissões de usuários"
          />
          <Card
            to="/sites"
            icon={Building2}
            title="Sites/Agências"
            description="Cadastro e gerenciamento de sites e agências"
          />
          <Card
            to="/devices"
            icon={Network}
            title="Dispositivos"
            description="Cadastro de switches e dispositivos de rede"
          />
          <Card
            to="/disponibilidades"
            icon={CalendarClock}
            title="Disponibilidades"
            description="Gestão de horários disponíveis por analista"
          />
          <Card
            to="/import-export"
            icon={Database}
            title="Importações"
            description="Importar e exportar dados (CSV/JSON)"
          />
        </div>
      </div>
    </div>
  )
}

export default Cadastros

