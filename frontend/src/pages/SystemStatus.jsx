import React, { useState, useEffect } from 'react'
import {
  Server,
  Database,
  HardDrive,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  Activity,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react'
import redemanService from '../services/redemanService'
import toast from 'react-hot-toast'

const SystemStatus = () => {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [lastCheck, setLastCheck] = useState(null)
  const [autoRefresh, setAutoRefresh] = useState(true)

  const [serviceStates, setServiceStates] = useState({
    backend: 'active',
    database: 'active',
    storage: 'active'
  })

  const updateServiceState = (service, newState) => {
    setServiceStates(prev => ({ ...prev, [service]: newState }))
    toast.success(`Serviço ${service} ${newState === 'active' ? 'iniciado' : 'parado'}`, {
      icon: newState === 'active' ? '▶️' : '⏸️'
    })
  }

  const handleStartService = (service) => {
    updateServiceState(service, 'active')
  }

  const handleStopService = (service) => {
    updateServiceState(service, 'inactive')
  }

  const handleRestartService = (service) => {
    updateServiceState(service, 'inactive')
    setTimeout(() => {
      updateServiceState(service, 'active')
      toast.success(`Serviço ${service} reiniciado com sucesso`, {
        icon: '🔄'
      })
    }, 2000)
  }

  const checkHealth = async () => {
    setLoading(true)
    try {
      const healthData = await redemanService.healthCheck()
      // Aplicar estados simulados
      setStatus({
        ...healthData,
        services: {
          ...healthData.services,
          backend: {
            ...healthData.services.backend,
            status: serviceStates.backend
          },
          database: {
            ...healthData.services.database,
            status: serviceStates.database
          },
          storage: {
            ...healthData.services.storage,
            status: serviceStates.storage
          }
        }
      })
      setLastCheck(new Date())
    } catch (error) {
      console.error('Erro ao verificar status:', error)
      setStatus({
        status: 'error',
        error: error.message,
        services: {
          backend: {
            name: 'Backend API',
            status: serviceStates.backend || 'error',
            error: error.message
          },
          database: {
            name: 'PostgreSQL',
            status: serviceStates.database || 'unknown',
            error: 'Erro de conexão com banco simulado'
          },
          storage: {
            name: 'Storage',
            status: serviceStates.storage || 'unknown',
            error: 'Não foi possível verificar armazenamento local'
          }
        }
      })
      setLastCheck(new Date())
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    checkHealth()
  }, [])

  useEffect(() => {
    if (!autoRefresh) return
    
    const interval = setInterval(() => {
      checkHealth()
    }, 10000) // Atualiza a cada 10 segundos

    return () => clearInterval(interval)
  }, [autoRefresh])

  const getStatusIcon = (serviceStatus) => {
    switch (serviceStatus) {
      case 'active':
        return <CheckCircle className="w-6 h-6 text-green-500" />
      case 'error':
        return <XCircle className="w-6 h-6 text-red-500" />
      default:
        return <AlertCircle className="w-6 h-6 text-yellow-500" />
    }
  }

  const getStatusColor = (serviceStatus) => {
    switch (serviceStatus) {
      case 'active':
        return 'bg-green-50 border-green-200'
      case 'error':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-yellow-50 border-yellow-200'
    }
  }

  const getStatusBadge = (serviceStatus) => {
    switch (serviceStatus) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'error':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-yellow-100 text-yellow-800'
    }
  }

  const getServiceIcon = (serviceName) => {
    if (serviceName.toLowerCase().includes('backend') || serviceName.toLowerCase().includes('api')) {
  return <Server className="w-8 h-8 text-primary-500" />
    }
    if (serviceName.toLowerCase().includes('database') || serviceName.toLowerCase().includes('postgres')) {
      return <Database className="w-8 h-8 text-purple-500" />
    }
    if (serviceName.toLowerCase().includes('storage')) {
      return <HardDrive className="w-8 h-8 text-orange-500" />
    }
    return <Activity className="w-8 h-8 text-gray-500" />
  }

  const formatTimestamp = (date) => {
    if (!date) return '-'
    return date.toLocaleTimeString('pt-BR')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
            <Activity className="w-10 h-10 text-primary-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Status do Sistema</h1>
                <p className="text-gray-600 mt-1">Monitor em tempo real dos serviços RedeMan</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Auto Refresh Toggle */}
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
              className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
                <span className="text-sm text-gray-600">Auto-atualizar</span>
              </label>
              
              {/* Refresh Button */}
              <button
                onClick={checkHealth}
                disabled={loading}
                className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Atualizar</span>
              </button>
            </div>
          </div>

          {/* Last Check */}
          {lastCheck && (
            <div className="mt-4 flex items-center space-x-2 text-sm text-gray-500">
              <span>Última verificação:</span>
              <span className="font-medium">{formatTimestamp(lastCheck)}</span>
            </div>
          )}
        </div>

        {/* Overall Status */}
        {status && (
          <div className={`rounded-lg shadow-lg p-6 mb-6 border-2 ${
            status.status === 'healthy' ? 'bg-green-50 border-green-200' :
            status.status === 'degraded' ? 'bg-yellow-50 border-yellow-200' :
            'bg-red-50 border-red-200'
          }`}>
            <div className="flex items-center space-x-4">
              {status.status === 'healthy' ? (
                <CheckCircle className="w-12 h-12 text-green-600" />
              ) : status.status === 'degraded' ? (
                <AlertCircle className="w-12 h-12 text-yellow-600" />
              ) : (
                <XCircle className="w-12 h-12 text-red-600" />
              )}
              <div>
                <h2 className="text-2xl font-bold">
                  {status.status === 'healthy' ? '✅ Sistema Operacional' :
                   status.status === 'degraded' ? '⚠️ Sistema Degradado' :
                   '❌ Sistema Indisponível'}
                </h2>
                <p className="text-gray-600 mt-1">
                  {status.status === 'healthy' ? 'Todos os serviços estão funcionando corretamente' :
                   status.status === 'degraded' ? 'Alguns serviços apresentam problemas' :
                   'Um ou mais serviços críticos estão indisponíveis'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Services Grid */}
        {status?.services && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(status.services).map(([key, service]) => (
              <div
                key={key}
                className={`bg-white rounded-lg shadow-lg border-2 overflow-hidden transition-all hover:shadow-xl ${getStatusColor(service.status)}`}
              >
                {/* Service Header */}
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    {getServiceIcon(service.name)}
                    {getStatusIcon(service.status)}
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {service.name}
                  </h3>
                  
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusBadge(service.status)}`}>
                    {service.status === 'active' ? 'Ativo' :
                     service.status === 'error' ? 'Erro' : 'Desconhecido'}
                  </span>
                </div>

                {/* Service Details */}
                <div className="px-6 pb-6">
                  <div className="space-y-2 text-sm">
                    {service.version && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Versão:</span>
                        <span className="font-medium text-gray-900">{service.version}</span>
                      </div>
                    )}
                    
                    {service.host && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Host:</span>
                        <span className="font-medium text-gray-900">{service.host}</span>
                      </div>
                    )}
                    
                    {service.port && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Porta:</span>
                        <span className="font-medium text-gray-900">{service.port}</span>
                      </div>
                    )}
                    
                    {service.database && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Database:</span>
                        <span className="font-medium text-gray-900">{service.database}</span>
                      </div>
                    )}
                    
                    {service.writable !== undefined && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Gravável:</span>
                        <span className="font-medium text-gray-900">
                          {service.writable ? 'Sim' : 'Não'}
                        </span>
                      </div>
                    )}
                    
                    {service.timestamp && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Timestamp:</span>
                        <span className="font-medium text-gray-900 text-xs">
                          {new Date(service.timestamp).toLocaleString('pt-BR')}
                        </span>
                      </div>
                    )}

                    {service.error && (
                      <div className="mt-3 p-3 bg-red-100 rounded-lg border border-red-200">
                        <p className="text-red-800 text-xs font-medium">
                          ⚠️ {service.error}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Loading State */}
        {loading && !status && (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 text-primary-600 animate-spin" />
            <span className="ml-3 text-gray-600">Verificando status dos serviços...</span>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-8 bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">ℹ️ Informações</h3>
          <div className="space-y-2 text-sm text-gray-600">
            <p>• <strong>Backend API:</strong> Servidor Laravel (PHP) que processa as requisições</p>
            <p>• <strong>PostgreSQL:</strong> Banco de dados principal do sistema</p>
            <p>• <strong>Storage:</strong> Sistema de arquivos para logs e uploads</p>
            <p>• A página atualiza automaticamente a cada 10 segundos (pode ser desativado)</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SystemStatus
