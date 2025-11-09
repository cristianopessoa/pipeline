import React, { useState, useEffect } from 'react'
import { Network, Plus, Loader } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import Badge from '../components/common/Badge'
import ConfirmDialog from '../components/common/ConfirmDialog'

const Switches = () => {
  const [switches, setSwitches] = useState([])
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedSwitch, setSelectedSwitch] = useState(null)
  const [activeTab, setActiveTab] = useState('basico')
  
  const [formData, setFormData] = useState({
    // Básico
    numero_serie: '',
    modelo: 'S5732-H48UM4Y2CZ-V2',
    role: 'access',
    status: 'estoque',
    
    // Identificação
    hostname: '',
    agencia_id: '',
    
    // Rede
    ip_gerenciamento: '',
    vlan_gerenciamento: '',
    gateway: '',
    
    // Versões
    vrp_version: 'V600R024C00SPC500',
    pat_version: 'V600R024SPH120',
    python_scripts: [],
    
    // Stack
    stack_configurado: false,
    stack_id: '',
    stack_role: '',
    stack_priority: 100,
    
    // Documentação
    foto_url: '',
    manual_url: '',
    datasheet_url: '',
    
    // Complementares
    nce_campus_id: '',
    observacoes: ''
  })

  // Modelos Huawei POP 2025
  const modelos = [
    { value: 'S5732-H48UM4Y2CZ-V2', label: 'S5732-H48UM4Y2CZ-V2 (Principal - POP 25.1)' },
    { value: 'S5732-H48S6Q-V2', label: 'S5732-H48S6Q-V2 (Variação)' },
    { value: 'S5732-H24UM4Y2CZ-V2', label: 'S5732-H24UM4Y2CZ-V2 (24 portas)' },
    { value: 'S5732-H48UM2CZ-V2', label: 'S5732-H48UM2CZ-V2 (Sem portas 100G)' }
  ]

  const roles = [
    { value: 'access', label: 'Access (Acesso)' },
    { value: 'distribution', label: 'Distribution (Distribuição)' },
    { value: 'core', label: 'Core (Núcleo)' }
  ]

  const statusList = [
    { value: 'estoque', label: '📦 Em Estoque' },
    { value: 'preparado', label: '⚙️ Preparado' },
    { value: 'instalado', label: '🔧 Instalado' },
    { value: 'producao', label: '✅ Em Produção' },
    { value: 'rollback', label: '↩️ Rollback' },
    { value: 'manutencao', label: '🔨 Manutenção' }
  ]

  const pythonScriptsList = [
    { value: 'IntraBBAPTipo1V1.py', label: 'IntraBBAPTipo1V1.py (Para APs)' },
    { value: 'IntraBBothersTipo1V1.py', label: 'IntraBBothersTipo1V1.py (Outros devices)' }
  ]

  const stackRoles = [
    { value: 'master', label: 'Master' },
    { value: 'backup', label: 'Backup' },
    { value: 'slave', label: 'Slave' }
  ]

  // Carregar dados
  const fetchSwitches = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/switches')
      setSwitches(response.data.data || [])
    } catch (error) {
      console.error('Erro ao carregar switches:', error)
      toast.error('Erro ao carregar switches')
    } finally {
      setLoading(false)
    }
  }

  const fetchSites = async () => {
    try {
      const response = await axios.get('/sites')
      setSites(response.data.data || [])
    } catch (error) {
      console.error('Erro ao carregar sites:', error)
    }
  }

  useEffect(() => {
    fetchSwitches()
    fetchSites()
  }, [])

  // Handlers
  const handleCreate = () => {
    setSelectedSwitch(null)
    setFormData({
      numero_serie: '',
      modelo: 'S5732-H48UM4Y2CZ-V2',
      role: 'access',
      status: 'estoque',
      hostname: '',
      agencia_id: '',
      ip_gerenciamento: '',
      vlan_gerenciamento: '',
      gateway: '',
      vrp_version: 'V600R024C00SPC500',
      pat_version: 'V600R024SPH120',
      python_scripts: [],
      stack_configurado: false,
      stack_id: '',
      stack_role: '',
      stack_priority: 100,
      foto_url: '',
      manual_url: '',
      datasheet_url: '',
      nce_campus_id: '',
      observacoes: ''
    })
    setActiveTab('basico')
    setIsModalOpen(true)
  }

  const handleEdit = (switchData) => {
    setSelectedSwitch(switchData)
    setFormData({
      numero_serie: switchData.numero_serie || '',
      modelo: switchData.modelo || 'S5732-H48UM4Y2CZ-V2',
      role: switchData.role || 'access',
      status: switchData.status || 'estoque',
      hostname: switchData.hostname || '',
      agencia_id: switchData.agencia_id || '',
      ip_gerenciamento: switchData.ip_gerenciamento || '',
      vlan_gerenciamento: switchData.vlan_gerenciamento || '',
      gateway: switchData.gateway || '',
      vrp_version: switchData.vrp_version || 'V600R024C00SPC500',
      pat_version: switchData.pat_version || 'V600R024SPH120',
      python_scripts: switchData.python_scripts || [],
      stack_configurado: switchData.stack_configurado || false,
      stack_id: switchData.stack_id || '',
      stack_role: switchData.stack_role || '',
      stack_priority: switchData.stack_priority || 100,
      foto_url: switchData.foto_url || '',
      manual_url: switchData.manual_url || '',
      datasheet_url: switchData.datasheet_url || '',
      nce_campus_id: switchData.nce_campus_id || '',
      observacoes: switchData.observacoes || ''
    })
    setActiveTab('basico')
    setIsModalOpen(true)
  }

  const handleDelete = (switchData) => {
    setSelectedSwitch(switchData)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    try {
      await axios.delete(`/api/switches/${selectedSwitch.id}`)
      toast.success('Switch excluído com sucesso!')
      fetchSwitches()
    } catch (error) {
      console.error('Erro ao excluir switch:', error)
      toast.error('Erro ao excluir switch')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validações
    if (!formData.numero_serie.trim()) {
      toast.error('Número de série é obrigatório')
      setActiveTab('basico')
      return
    }
    
    if (formData.numero_serie.length !== 18) {
      toast.error('Número de série deve ter 18 caracteres')
      setActiveTab('basico')
      return
    }

    // Campo patrimônio removido

    try {
      const payload = { ...formData }
      
      // Converte agencia_id para número
      if (payload.agencia_id) {
        payload.agencia_id = parseInt(payload.agencia_id)
      }
      
      if (selectedSwitch) {
        await axios.put(`/api/switches/${selectedSwitch.id}`, payload)
        toast.success('Switch atualizado com sucesso!')
      } else {
        await axios.post('/api/switches', payload)
        toast.success('Switch criado com sucesso!')
      }
      
      setIsModalOpen(false)
      fetchSwitches()
    } catch (error) {
      console.error('Erro ao salvar switch:', error)
      const message = error.response?.data?.error || 'Erro ao salvar switch'
      toast.error(message)
    }
  }

  // Gerar hostname automático
  const gerarHostname = () => {
    if (formData.agencia_id) {
      const site = sites.find(a => a.id === parseInt(formData.agencia_id))
      if (site) {
        const numero = switches.filter(s => s.agencia_id === site.id).length + 1
        setFormData({
          ...formData,
          hostname: `BB-${site.codigo}-SW${numero.toString().padStart(2, '0')}`
        })
      }
    }
  }

  // Toggle python script
  const togglePythonScript = (script) => {
    const currentScripts = formData.python_scripts || []
    if (currentScripts.includes(script)) {
      setFormData({
        ...formData,
        python_scripts: currentScripts.filter(s => s !== script)
      })
    } else {
      setFormData({
        ...formData,
        python_scripts: [...currentScripts, script]
      })
    }
  }

  // Colunas da tabela
  const columns = [
    {
      key: 'numero_serie',
      label: 'Número de Série',
      render: (value) => <span className="font-mono text-xs">{value}</span>
    },
    {
      key: 'modelo',
      label: 'Modelo',
      render: (value) => <span className="text-xs">{value}</span>
    },
    {
      key: 'hostname',
      label: 'Hostname',
      render: (value) => value || <span className="text-gray-400">-</span>
    },
    {
      key: 'agencia_codigo',
      label: 'Site',
      render: (value, item) => value ? (
        <span>{value} - {item.agencia_nome}</span>
      ) : <span className="text-gray-400">-</span>
    },
    {
      key: 'role',
      label: 'Role',
      render: (value) => {
        const variants = { access: 'info', distribution: 'warning', core: 'error' }
        return <Badge variant={variants[value]}>{value}</Badge>
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => {
        const variants = {
          estoque: 'gray',
          preparado: 'info',
          instalado: 'warning',
          producao: 'success',
          rollback: 'error',
          manutencao: 'warning'
        }
        return <Badge variant={variants[value]}>{value}</Badge>
      }
    }
  ]

  const tabs = [
    { id: 'basico', label: '📋 Básico' },
    { id: 'identificacao', label: '🏷️ Identificação' },
    { id: 'rede', label: '🌐 Rede' },
    { id: 'software', label: '💿 Software' },
    { id: 'stack', label: '📚 Stack' },
    { id: 'documentacao', label: '📄 Documentação' },
    { id: 'complementares', label: '➕ Complementares' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Switches</h1>
            <p className="text-gray-600 mt-1">Gerenciar switches Huawei do POP 2025</p>
          </div>
          <button
            onClick={handleCreate}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Novo Switch</span>
          </button>
        </div>

        {/* Tabela */}
        <DataTable
          data={switches}
          columns={columns}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />

        {/* Modal de Formulário com Tabs */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedSwitch ? 'Editar Switch' : 'Novo Switch'}
          size="xl"
        >
          {/* Tabs */}
          <div className="flex space-x-2 border-b border-gray-200 mb-6">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            {/* Tab: Básico */}
            {activeTab === 'basico' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Básicas</h3>
                
                {/* Número de Série */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número de Série * <span className="text-xs text-gray-500">(18 caracteres)</span>
                  </label>
                  <input
                    type="text"
                    value={formData.numero_serie}
                    onChange={(e) => setFormData({ ...formData, numero_serie: e.target.value.toUpperCase() })}
                    maxLength={18}
                    placeholder="2102351234ABCD1234"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.numero_serie.length}/18 caracteres</p>
                </div>

                {/* Modelo */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Modelo Huawei *
                  </label>
                  <select
                    value={formData.modelo}
                    onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    {modelos.map(m => (
                      <option key={m.value} value={m.value}>{m.label}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Role */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Role *
                    </label>
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      {roles.map(r => (
                        <option key={r.value} value={r.value}>{r.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status *
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      {statusList.map(s => (
                        <option key={s.value} value={s.value}>{s.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Identificação */}
            {activeTab === 'identificacao' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Identificação e Localização</h3>
                
                {/* Site */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Site
                  </label>
                  <select
                    value={formData.agencia_id}
                    onChange={(e) => setFormData({ ...formData, agencia_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione um site...</option>
                    {sites.map(a => (
                      <option key={a.id} value={a.id}>
                        {a.codigo} - {a.nome}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Hostname */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Hostname
                  </label>
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={formData.hostname}
                      onChange={(e) => setFormData({ ...formData, hostname: e.target.value.toUpperCase() })}
                      placeholder="BB-1227-0-SW01"
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    />
                    <button
                      type="button"
                      onClick={gerarHostname}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                    >
                      Gerar Auto
                    </button>
                  </div>
                </div>

                {/* Campo patrimônio removido */}
              </div>
            )}

            {/* Tab: Rede */}
            {activeTab === 'rede' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuração de Rede</h3>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                  <p className="text-sm text-yellow-800">
                    ℹ️ Preencha durante ou após a migração
                  </p>
                </div>

                {/* IP de Gerenciamento */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    IP de Gerenciamento
                  </label>
                  <input
                    type="text"
                    value={formData.ip_gerenciamento}
                    onChange={(e) => setFormData({ ...formData, ip_gerenciamento: e.target.value })}
                    placeholder="10.x.x.x/24"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* VLAN */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      VLAN de Gerenciamento
                    </label>
                    <input
                      type="number"
                      value={formData.vlan_gerenciamento}
                      onChange={(e) => setFormData({ ...formData, vlan_gerenciamento: e.target.value })}
                      placeholder="100"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {/* Gateway */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Gateway
                    </label>
                    <input
                      type="text"
                      value={formData.gateway}
                      onChange={(e) => setFormData({ ...formData, gateway: e.target.value })}
                      placeholder="10.x.x.1"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Software */}
            {activeTab === 'software' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Versões de Software</h3>
                
                {/* VRP Version */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    VRP Version
                  </label>
                  <input
                    type="text"
                    value={formData.vrp_version}
                    onChange={(e) => setFormData({ ...formData, vrp_version: e.target.value })}
                    placeholder="V600R024C00SPC500"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">Exemplo do POP: S5732-H-V2V600R024C00SPC500.cc</p>
                </div>

                {/* PAT Version */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PAT Version
                  </label>
                  <input
                    type="text"
                    value={formData.pat_version}
                    onChange={(e) => setFormData({ ...formData, pat_version: e.target.value })}
                    placeholder="V600R024SPH120"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  />
                  <p className="text-xs text-gray-500 mt-1">Exemplo do POP: S5732-H-V2V600R024SPH120.PAT</p>
                </div>

                {/* Python Scripts */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Python Scripts Aplicados
                  </label>
                  <div className="space-y-2">
                    {pythonScriptsList.map(script => (
                      <label key={script.value} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={(formData.python_scripts || []).includes(script.value)}
                          onChange={() => togglePythonScript(script.value)}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 font-mono">{script.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Stack */}
            {activeTab === 'stack' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuração de Stack</h3>
                
                {/* Stack Configurado */}
                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.stack_configurado}
                      onChange={(e) => setFormData({ 
                        ...formData, 
                        stack_configurado: e.target.checked,
                        stack_id: e.target.checked ? formData.stack_id : '',
                        stack_role: e.target.checked ? formData.stack_role : '',
                        stack_priority: e.target.checked ? formData.stack_priority : 100
                      })}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Switch em Stack</span>
                  </label>
                </div>

                {formData.stack_configurado && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                      {/* Stack ID */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Stack ID *
                        </label>
                        <select
                          value={formData.stack_id}
                          onChange={(e) => setFormData({ ...formData, stack_id: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required={formData.stack_configurado}
                        >
                          <option value="">Selecione...</option>
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                        </select>
                      </div>

                      {/* Stack Role */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Stack Role *
                        </label>
                        <select
                          value={formData.stack_role}
                          onChange={(e) => {
                            const priority = e.target.value === 'master' ? 200 : 100
                            setFormData({ ...formData, stack_role: e.target.value, stack_priority: priority })
                          }}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required={formData.stack_configurado}
                        >
                          <option value="">Selecione...</option>
                          {stackRoles.map(r => (
                            <option key={r.value} value={r.value}>{r.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Stack Priority */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Prioridade
                        </label>
                        <input
                          type="number"
                          value={formData.stack_priority}
                          onChange={(e) => setFormData({ ...formData, stack_priority: parseInt(e.target.value) || 100 })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Documentação */}
            {activeTab === 'documentacao' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Recursos Visuais e Documentação</h3>
                
                {/* Foto */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Foto do Equipamento (URL)
                  </label>
                  <input
                    type="url"
                    value={formData.foto_url}
                    onChange={(e) => setFormData({ ...formData, foto_url: e.target.value })}
                    placeholder="https://exemplo.com/foto-switch.jpg"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Manual */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Link Manual PDF
                  </label>
                  <input
                    type="url"
                    value={formData.manual_url}
                    onChange={(e) => setFormData({ ...formData, manual_url: e.target.value })}
                    placeholder="https://support.huawei.com/S5732-manual.pdf"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Datasheet */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Link Datasheet
                  </label>
                  <input
                    type="url"
                    value={formData.datasheet_url}
                    onChange={(e) => setFormData({ ...formData, datasheet_url: e.target.value })}
                    placeholder="https://support.huawei.com/S5732-datasheet.pdf"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}

            {/* Tab: Complementares */}
            {activeTab === 'complementares' && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações Complementares</h3>
                
                {/* NCE Campus ID */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    NCE Campus ID
                  </label>
                  <input
                    type="text"
                    value={formData.nce_campus_id}
                    onChange={(e) => setFormData({ ...formData, nce_campus_id: e.target.value })}
                    placeholder="ID na ferramenta Huawei NCE Campus"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
                  />
                </div>

                {/* Observações */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Observações
                  </label>
                  <textarea
                    value={formData.observacoes}
                    onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                    rows={6}
                    placeholder="Logs, incidentes, notas importantes..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            )}

            {/* Botões */}
            <div className="mt-6 flex items-center justify-between">
              <div className="text-sm text-gray-500">
                {activeTab !== 'basico' && (
                  <button
                    type="button"
                    onClick={() => {
                      const currentIndex = tabs.findIndex(t => t.id === activeTab)
                      if (currentIndex > 0) {
                        setActiveTab(tabs[currentIndex - 1].id)
                      }
                    }}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    ← Anterior
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                
                {activeTab !== tabs[tabs.length - 1].id ? (
                  <button
                    type="button"
                    onClick={() => {
                      const currentIndex = tabs.findIndex(t => t.id === activeTab)
                      if (currentIndex < tabs.length - 1) {
                        setActiveTab(tabs[currentIndex + 1].id)
                      }
                    }}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Próximo →
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    {selectedSwitch ? 'Atualizar' : 'Criar'} Switch
                  </button>
                )}
              </div>
            </div>
          </form>
        </Modal>

        {/* Diálogo de Confirmação de Exclusão */}
        <ConfirmDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={confirmDelete}
          title="Excluir Switch"
          message={`Tem certeza que deseja excluir o switch "${selectedSwitch?.numero_serie}"? Esta ação não pode ser desfeita.`}
          type="danger"
          confirmText="Excluir"
        />
      </div>
    </div>
  )
}

export default Switches