import React from 'react'
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom'
import ImportExportExample from './pages/ImportExportExample'
import SystemStatus from './pages/SystemStatus'
import Users from './pages/Users'
import Switches from './pages/Switches'
import Disponibilidades from './pages/Disponibilidades'
import Tarefas from './pages/Tarefas'
import Sites from './pages/Sites'
import Workflow from './pages/Workflow'
import SiteWorkflow from './pages/SiteWorkflow'
import { Activity, Database, Users as UsersIcon, Building2, Network, GitBranch, CalendarClock, CheckSquare } from 'lucide-react'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation Menu */}
        <nav className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center space-x-1">
                <Link
                  to="/status"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <Activity className="w-4 h-4 mr-2" />
                  Status
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <Database className="w-4 h-4 mr-2" />
                  Import/Export
                </Link>
                <Link
                  to="/users"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <UsersIcon className="w-4 h-4 mr-2" />
                  Usuários
                </Link>
                <Link
                  to="/sites"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <Building2 className="w-4 h-4 mr-2" />
                  Sites
                </Link>
                <Link
                  to="/switches"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <Network className="w-4 h-4 mr-2" />
                  Switches
                </Link>
                <Link
                  to="/template"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <GitBranch className="w-4 h-4 mr-2" />
                  Template Generator
                </Link>
                <Link
                  to="/disponibilidades"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <CalendarClock className="w-4 h-4 mr-2" />
                  Disponibilidades
                </Link>
                <Link
                  to="/tarefas"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <CheckSquare className="w-4 h-4 mr-2" />
                  Tarefas
                </Link>
                <Link
                  to="/workflow"
                  className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                >
                  <GitBranch className="w-4 h-4 mr-2" />
                  Migração
                </Link>
                {/** Módulo Projetos removido */}
              </div>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/" element={<ImportExportExample />} />
          <Route path="/users" element={<Users />} />
          <Route path="/sites" element={<Sites />} />
          <Route path="/switches" element={<Switches />} />
          <Route 
            path="/template" 
            element={
              <div className="p-0 md:p-4 h-[calc(100vh-4rem)]">
                <div className="px-4 pt-4">
                  <div className="text-lg font-semibold text-gray-900">Template Generator</div>
                  <p className="text-gray-700">Embutido dentro do projeto (sem nova janela).</p>
                </div>
                <div className="h-full w-full">
                  <iframe
                    title="Huawei Template Generator"
                    src="http://160.238.217.14:3001/interface.html"
                    className="w-full h-full border-0"
                  />
                </div>
              </div>
            } 
          />
          <Route path="/disponibilidades" element={<Disponibilidades />} />
          <Route path="/tarefas" element={<Tarefas />} />
          <Route path="/workflow" element={<Workflow />} />
          <Route path="/workflow/:siteId" element={<SiteWorkflow />} />
          {/** Rota de Projetos removida */}
          <Route path="/status" element={<SystemStatus />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App