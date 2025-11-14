import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, Users as UsersIcon, Building2, Network, CalendarClock, CheckSquare, GitBranch } from 'lucide-react'

const Card = ({ to, icon: Icon, title, description, color }) => (
  <Link to={to} className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5 h-full">
    <div className="flex items-start">
      <div className={`mr-4 p-3 rounded-lg ${color} text-primary-600`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1">
        <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">{title}</div>
        <div className="text-sm text-gray-600 mb-3">{description}</div>
      </div>
    </div>
  </Link>
)

const CardMenu = ({ icon: Icon, title, description, color, items = [] }) => {
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button type="button" onClick={() => setOpen(v => !v)} className="block w-full text-left">
        <div className="group rounded-xl border border-gray-200 bg-white hover:shadow-md transition-shadow p-5 h-full">
          <div className="flex items-start">
            <div className={`mr-4 p-3 rounded-lg ${color} text-primary-600 group-hover:scale-105 transition-transform`}>
              <Icon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="text-lg font-semibold text-gray-900 group-hover:text-primary-700">{title}</div>
              <div className="text-sm text-gray-600 mb-3">{description}</div>
            </div>
          </div>
        </div>
      </button>
      {open && (
        <div className="mt-2 rounded-lg border border-gray-200 bg-white shadow-sm">
          <ul className="py-1">
            {items.map((it, idx) => (
              <li key={idx}>
                <Link to={it.to} className="block px-3 py-2 text-gray-700 hover:bg-gray-50">
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

const Dashboard = () => {
  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto">
        <div className="page-header">
          <div className="page-header-title">
            <Activity className="page-header-icon" />
            <h1 className="page-header-text">Dashboard</h1>
          </div>
          <p className="page-header-description">Tela principal com atalhos rápidos do Pipeline</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card
            to="/status"
            icon={Activity}
            title="Status"
            description="Saúde do sistema e serviços"
            color="from-primary-50 to-primary-100"
          />
          <Card
            to="/users"
            icon={UsersIcon}
            title="Usuários"
            description="Gerenciar perfis, login e senha"
            color="from-primary-50 to-primary-100"
          />
          <Card
            to="/sites"
            icon={Building2}
            title="Sites"
            description="Cadastro e detalhes dos sites"
            color="from-primary-50 to-primary-100"
          />
          <Card
            to="/devices"
            icon={Network}
            title="Dispositivos"
            description="Modelos e inventário de equipamentos"
            color="from-primary-50 to-primary-100"
          />
          <CardMenu
            icon={CalendarClock}
            title="Planejamento"
            description="Agenda e janelas de trabalho"
            color="bg-primary-50"
            items={[
              { label: 'Visualizar Disponibilidades', to: '/disponibilidades' },
              { label: 'Planejar Disponibilidades', to: '/planejar' },
              { label: 'Agenda Semanal', to: '/semanal' },
            ]}
          />
          <Card
            to="/tarefas"
            icon={CheckSquare}
            title="Tarefas"
            description="Checklist e atividades do projeto"
            color="bg-primary-50"
          />
          <Card
            to="/workflow"
            icon={GitBranch}
            title="Migração"
            description="Fluxo de migração por site"
            color="bg-primary-50"
          />
        </div>
      </div>
    </div>
  )
}

export default Dashboard
