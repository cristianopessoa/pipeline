import React, { useState, useMemo } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom'
import ImportExportExample from './pages/ImportExportExample'
import Dashboard from './pages/Dashboard'
import SystemStatus from './pages/SystemStatus'
import Users from './pages/Users'
import SystemUsers from './pages/SystemUsers'
import Devices from './pages/Devices'
import Disponibilidades from './pages/Disponibilidades'
import DisponibilidadesHub from './pages/DisponibilidadesHub'
import Alocacao from './pages/Alocacao'
import AgendaSemanal from './pages/AgendaSemanal'
import Procedimentos from './pages/Procedimentos'
import Projeto from './pages/Projeto'
import AnalistaHome from './pages/AnalistaHome'
import Documentacao from './pages/Documentacao'
import Tarefas from './pages/Tarefas'
import Sites from './pages/Sites'
import Workflow from './pages/Workflow'
import SiteWorkflow from './pages/SiteWorkflow'
import { Activity, Database, Users as UsersIcon, Building2, Network, GitBranch, CalendarClock, CheckSquare, LayoutDashboard, ListTree } from 'lucide-react'
import Cadastros from './pages/Cadastros'
import TeamAvailabilityPanel from './pages/TeamAvailabilityPanel'

function App() {
  // Perfil atual lido do localStorage. Aceita 'perfil' ou 'cargo'.
  const [currentProfile] = useState(() => (
    localStorage.getItem('perfil') || localStorage.getItem('cargo') || 'analista'
  ))
  const [showCadastros, setShowCadastros] = useState(false)
  const [showDisponibilidades, setShowDisponibilidades] = useState(false)
  const isManager = useMemo(() => {
    const p = (currentProfile || '').toLowerCase().trim()
    // normaliza espaços e underscores
    const norm = p.replace(/\s+/g, '_')
    return [
      'admin',
      'coordenador',
      'gestor_projetos',
      'gerente_projetos',
      'gestor_de_projetos',
      'gerente_de_projetos'
    ].includes(norm)
  }, [currentProfile])

  // Componente interno para observar mudanças de rota dentro do Router
  const LocationWatcher = () => {
    const location = useLocation()
    React.useEffect(() => {
      setShowCadastros(false)
      setShowDisponibilidades(false)
    }, [location.pathname])
    return null
  }

  return (
    <Router>
      <LocationWatcher />
      <div className="min-h-screen bg-gray-50">
        {/* Navigation Menu - Flowbite styled */}
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
            <Link to="/dashboard" className="self-center text-xl font-semibold whitespace-nowrap text-gray-900">Pipeline</Link>
            <div className="w-full md:block md:w-auto" id="navbar-default">
              <ul className="font-medium flex flex-col md:flex-row md:space-x-4 p-2 md:p-0 mt-2 md:mt-0">
                <li>
                  <Link to="/dashboard" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard</span>
                  </Link>
                </li>
                {isManager && (
                  <li>
                    <Link to="/status" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                      <span className="inline-flex items-center"><Activity className="w-4 h-4 mr-2" /> Status</span>
                    </Link>
                  </li>
                )}
                {isManager && (
                  <li className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCadastros(v => !v)}
                      className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700"
                    >
                      <span className="inline-flex items-center"><UsersIcon className="w-4 h-4 mr-2" /> Cadastros</span>
                    </button>
                    {showCadastros && (
                      <div className="absolute z-10 mt-2 w-56 bg-white rounded-lg border border-gray-200 shadow-md">
                        <ul className="py-2">
                          <li>
                            <Link to="/cadastros" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><ListTree className="w-4 h-4 mr-2" /> Cadastros Gerenciais</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/users" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><UsersIcon className="w-4 h-4 mr-2" /> Usuários</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/analistas" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><UsersIcon className="w-4 h-4 mr-2" /> Analistas</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/systemusers" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><UsersIcon className="w-4 h-4 mr-2" /> Admin & Coordenadores</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/projeto" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><Building2 className="w-4 h-4 mr-2" /> Projeto</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/import-export" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><Database className="w-4 h-4 mr-2" /> Import/Export</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/devices" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><Network className="w-4 h-4 mr-2" /> Dispositivos</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/disponibilidades-hub" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><CalendarClock className="w-4 h-4 mr-2" /> Disponibilidades</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/disponibilidades-equipe" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><CalendarClock className="w-4 h-4 mr-2" /> Visualizar Disponibilidades da Equipe</span>
                            </Link>
                          </li>
                          <li>
                            <Link to="/procedimentos" onClick={() => setShowCadastros(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                              <span className="inline-flex items-center"><ListTree className="w-4 h-4 mr-2" /> Procedimentos</span>
                            </Link>
                          </li>
                        </ul>
                      </div>
                    )}
                  </li>
                )}
                <li>
                  <Link to="/sites" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><Building2 className="w-4 h-4 mr-2" /> Sites</span>
                  </Link>
                </li>
                <li>
                  <Link to="/template" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><GitBranch className="w-4 h-4 mr-2" /> Template Generator</span>
                  </Link>
                </li>
                {/* Importações visível para todos os perfis */}
                <li>
                  <Link to="/import-export" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><Database className="w-4 h-4 mr-2" /> Importações</span>
                  </Link>
                </li>
                {/* Disponibilidades acessível para todos como dropdown */}
                <li className="relative">
                  <button
                    type="button"
                    onClick={() => setShowDisponibilidades(v => !v)}
                    className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700"
                  >
                    <span className="inline-flex items-center"><CalendarClock className="w-4 h-4 mr-2" /> Disponibilidades</span>
                  </button>
                  {showDisponibilidades && (
                    <div className="absolute z-10 mt-2 w-64 bg-white rounded-lg border border-gray-200 shadow-md">
                      <ul className="py-2">
                        <li>
                          <Link to="/disponibilidades" onClick={() => setShowDisponibilidades(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                            Visualizar Disponibilidades
                          </Link>
                        </li>
                        <li>
                          <Link to="/planejar" onClick={() => setShowDisponibilidades(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                            Planejar Disponibilidades
                          </Link>
                        </li>
                        <li>
                          <Link to="/semanal" onClick={() => setShowDisponibilidades(false)} className="block py-2 px-3 text-gray-700 hover:bg-gray-50">
                            Agenda Semanal
                          </Link>
                        </li>
                      </ul>
                    </div>
                  )}
                </li>
                <li>
                  <Link to="/disponibilidades-equipe" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><CalendarClock className="w-4 h-4 mr-2" /> Equipe</span>
                  </Link>
                </li>
                <li>
                  <Link to="/tarefas" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><CheckSquare className="w-4 h-4 mr-2" /> Tarefas</span>
                  </Link>
                </li>
                <li>
                  <Link to="/workflow" className="block py-2 px-3 text-gray-700 rounded hover:bg-gray-100 md:hover:bg-transparent md:hover:text-primary-700">
                    <span className="inline-flex items-center"><GitBranch className="w-4 h-4 mr-2" /> Migração</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </nav>

        {/* Routes */}
        <Routes>
          <Route path="/" element={isManager ? <Dashboard /> : <AnalistaHome />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/cadastros" element={<Cadastros />} />
          <Route path="/users" element={<Users />} />
          <Route path="/analistas" element={<Users />} />
          <Route path="/systemusers" element={<SystemUsers />} />
          <Route path="/projeto" element={<Projeto />} />
          <Route path="/sites" element={<Sites />} />
          <Route path="/devices" element={<Devices />} />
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
          <Route path="/disponibilidades-hub" element={<DisponibilidadesHub />} />
          <Route path="/disponibilidades" element={<Disponibilidades />} />
          <Route path="/planejar" element={<Navigate to="/disponibilidades?livre=1" replace />} />
          <Route path="/semanal" element={<AgendaSemanal />} />
          <Route path="/disponibilidades-equipe" element={<TeamAvailabilityPanel />} />
          <Route path="/alocacao" element={<Alocacao />} />
          <Route path="/agenda-semanal" element={<AgendaSemanal />} />
          <Route path="/procedimentos" element={<Procedimentos />} />
          <Route path="/documentacao" element={<Documentacao />} />
          <Route path="/tarefas" element={<Tarefas />} />
          <Route path="/workflow" element={<Workflow />} />
          <Route path="/workflow/:siteId" element={<SiteWorkflow />} />
          {/** Rota de Projetos removida */}
          <Route path="/status" element={<SystemStatus />} />
          <Route path="/import-export" element={<ImportExportExample />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
