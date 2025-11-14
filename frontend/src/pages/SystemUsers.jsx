import React, { useState, useEffect } from 'react'
import axios from 'axios'
import toast from 'react-hot-toast'
import { UserPlus, Edit, Trash2, Loader } from 'lucide-react'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import ActionButton from '../components/common/ActionButton'

const SystemUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    login: '',
    senha: '',
    cargo: 'admin',
    status: true
  })

  const cargos = [
    { value: 'admin', label: 'Administrador' },
    { value: 'coordenador', label: 'Coordenador' }
  ]

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/users')
      const all = response.data?.data || []
      const system = all.filter(u => {
        const c = (u.cargo || '').toLowerCase()
        return c === 'admin' || c === 'coordenador'
      })
      setUsers(system)
    } catch (error) {
      console.error('Erro ao carregar system users:', error)
      toast.error('Erro ao carregar administradores e coordenadores')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [])

  const handleCreate = () => {
    setSelectedUser(null)
    setFormData({ nome: '', email: '', login: '', senha: '', cargo: 'admin', status: true })
    setIsModalOpen(true)
  }

  const handleEdit = (user) => {
    setSelectedUser(user)
    setFormData({
      nome: user.nome || '',
      email: user.email || '',
      login: user.login || '',
      senha: '',
      cargo: user.cargo || 'admin',
      status: !!user.status
    })
    setIsModalOpen(true)
  }

  const handleDelete = (user) => {
    setSelectedUser(user)
    setIsDeleteDialogOpen(true)
  }

  const saveUser = async () => {
    try {
      const payload = { ...formData }
      if (!selectedUser) {
        const resp = await axios.post('/api/users', payload)
        toast.success('Usuário do sistema criado')
        setIsModalOpen(false)
      } else {
        await axios.put(`/api/users/${selectedUser.id}`, payload)
        toast.success('Usuário do sistema atualizado')
        setIsModalOpen(false)
      }
      await fetchUsers()
    } catch (error) {
      console.error('Erro ao salvar usuário do sistema:', error)
      const msg = error.response?.data?.error || 'Erro ao salvar'
      toast.error(msg)
    }
  }

  const confirmDelete = async () => {
    if (!selectedUser) return
    try {
      await axios.delete(`/api/users/${selectedUser.id}`)
      toast.success('Usuário do sistema excluído')
      setIsDeleteDialogOpen(false)
      await fetchUsers()
    } catch (error) {
      console.error('Erro ao excluir usuário do sistema:', error)
      const msg = error.response?.data?.error || 'Erro ao excluir'
      toast.error(msg)
    }
  }

  const columns = [
    { key: 'nome', label: 'Nome' },
    { key: 'email', label: 'Email' },
    { key: 'cargo', label: 'Cargo' },
    { key: 'status', label: 'Status', render: (item) => item.status ? 'Ativo' : 'Inativo' }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Administradores & Coordenadores</h1>
            <p className="text-gray-600 mt-1">Gerenciar usuários do sistema</p>
          </div>
          <button
            onClick={handleCreate}
            className="btn btn-primary inline-flex items-center"
          >
            <UserPlus className="w-4 h-4 mr-2" /> Novo usuário do sistema
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 bg-white rounded-xl shadow">
            <Loader className="w-6 h-6 text-primary-600 animate-spin mr-2" />
            <span className="text-gray-600">Carregando...</span>
          </div>
        ) : (
          <DataTable
            data={users}
            columns={columns}
            loading={loading}
            rowActions={(user) => [
              <ActionButton
                key="edit"
                icon={<Edit size={14} />}
                onClick={() => handleEdit(user)}
                variant="secondary"
                title="Editar usuário do sistema"
              />,
              <ActionButton
                key="delete"
                icon={<Trash2 size={14} />}
                onClick={() => handleDelete(user)}
                variant="danger"
                title="Excluir usuário do sistema"
              />
            ]}
          />
        )}

        <Modal
          isOpen={isModalOpen}
          title={selectedUser ? 'Editar usuário do sistema' : 'Novo usuário do sistema'}
          onClose={() => setIsModalOpen(false)}
          onConfirm={saveUser}
          confirmText={selectedUser ? 'Salvar alterações' : 'Criar usuário'}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
              <input
                type="text"
                className="input"
                value={formData.nome}
                onChange={(e) => setFormData(prev => ({ ...prev, nome: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                className="input"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Login</label>
              <input
                type="text"
                className="input"
                value={formData.login}
                onChange={(e) => setFormData(prev => ({ ...prev, login: e.target.value }))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
              <input
                type="password"
                className="input"
                value={formData.senha}
                onChange={(e) => setFormData(prev => ({ ...prev, senha: e.target.value }))}
                placeholder={selectedUser ? 'Deixe em branco para manter' : ''}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cargo</label>
              <select
                className="input"
                value={formData.cargo}
                onChange={(e) => setFormData(prev => ({ ...prev, cargo: e.target.value }))}
              >
                {cargos.map(c => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                className="input"
                value={formData.status ? 'true' : 'false'}
                onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value === 'true' }))}
              >
                <option value="true">Ativo</option>
                <option value="false">Inativo</option>
              </select>
            </div>
          </div>
        </Modal>

        <ConfirmDialog
          isOpen={isDeleteDialogOpen}
          title="Confirmar exclusão"
          message={`Deseja excluir o usuário do sistema "${selectedUser?.nome}"?`}
          onCancel={() => setIsDeleteDialogOpen(false)}
          onConfirm={confirmDelete}
        />
      </div>
    </div>
  )
}

export default SystemUsers
