import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { UserPlus, Loader, FileJson, FileSpreadsheet } from 'lucide-react'
import toast from 'react-hot-toast'
import axios from 'axios'
import DataTable from '../components/common/DataTable'
import Modal from '../components/common/Modal'
import Badge from '../components/common/Badge'
import ConfirmDialog from '../components/common/ConfirmDialog'

const Users = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    cargo: 'analista',
    nivel: '',
    certificacao: '',
    modalidade: '',
    foto: '',
    status: true
  })
  const [fotoMode, setFotoMode] = useState('url') // 'url' | 'upload'
  const [fotoFile, setFotoFile] = useState(null)
  const [userDisponibilidades, setUserDisponibilidades] = useState([])
  const [loadingDisponibilidade, setLoadingDisponibilidade] = useState(false)
  const [isImportJsonOpen, setIsImportJsonOpen] = useState(false)
  const [isImportCsvOpen, setIsImportCsvOpen] = useState(false)
  const [importJsonText, setImportJsonText] = useState('')
  const [importCsvText, setImportCsvText] = useState('')
  const [importing, setImporting] = useState(false)

  const cargos = [
    { value: 'admin', label: 'Administrador' },
    { value: 'coordenador', label: 'Coordenador' },
    { value: 'analista', label: 'Analista' },
    { value: 'visualizador', label: 'Visualizador' }
  ]

  const niveis = [
    { value: 'junior', label: 'Júnior' },
    { value: 'pleno', label: 'Pleno' },
    { value: 'senior', label: 'Sênior' }
  ]

  const modalidades = [
    { value: 'remoto', label: 'Remoto' },
    { value: 'presencial', label: 'Presencial' },
    { value: 'hibrido', label: 'Híbrido' }
  ]

  // Carregar usuários
  const fetchUsers = async () => {
    setLoading(true)
    try {
      const response = await axios.get('/api/users')
      setUsers(response.data.data || [])
    } catch (error) {
      console.error('Erro ao carregar usuários:', error)
      toast.error('Erro ao carregar usuários')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // Abrir modal para criar
  const handleCreate = () => {
    setSelectedUser(null)
    setFormData({
      nome: '',
      email: '',
      cargo: 'analista',
      nivel: '',
      certificacao: '',
      modalidade: '',
      foto: '',
      status: true
    })
    setFotoMode('url')
    setFotoFile(null)
    setUserDisponibilidades([])
    setIsModalOpen(true)
  }

  // Abrir modal para editar
  const handleEdit = (user) => {
    setSelectedUser(user)
    setFormData({
      nome: user.nome || '',
      email: user.email || '',
      cargo: user.cargo || 'analista',
      nivel: user.nivel || '',
      certificacao: user.certificacao || '',
      modalidade: user.modalidade || '',
      foto: user.foto || '',
      status: user.status ?? true
    })
    setFotoMode(user.foto ? 'url' : 'url')
    setFotoFile(null)
    setIsModalOpen(true)
  }

  // Carregar disponibilidades do usuário ao abrir modal de edição
  useEffect(() => {
    const loadDisponibilidades = async (userId) => {
      setLoadingDisponibilidade(true)
      try {
        const resp = await axios.get(`/api/disponibilidades/user/${userId}`)
        setUserDisponibilidades(resp.data.data || [])
      } catch (error) {
        console.error('Erro ao carregar disponibilidades:', error)
        toast.error('Erro ao carregar disponibilidades do usuário')
      } finally {
        setLoadingDisponibilidade(false)
      }
    }
    if (isModalOpen && selectedUser?.id) {
      loadDisponibilidades(selectedUser.id)
    } else {
      setUserDisponibilidades([])
    }
  }, [isModalOpen, selectedUser])

  // Helpers de normalização e parsing
  const normalizeCargo = (value) => {
    if (!value) return ''
    const v = value.toString().trim().toLowerCase()
    const map = {
      'administrador': 'admin',
      'admin': 'admin',
      'coordenador': 'coordenador',
      'analista': 'analista',
      'visualizador': 'visualizador'
    }
    return map[v] || v
  }

  const normalizeNivel = (value) => {
    if (!value) return ''
    const v = value.toString().trim().toLowerCase()
    const map = { 'júnior': 'junior', 'junior': 'junior', 'pleno': 'pleno', 'sênior': 'senior', 'senior': 'senior' }
    return map[v] || v
  }

  const normalizeModalidade = (value) => {
    if (!value) return ''
    const v = value.toString().trim().toLowerCase()
    const map = { 'remoto': 'remoto', 'presencial': 'presencial', 'híbrido': 'hibrido', 'hibrido': 'hibrido' }
    return map[v] || v
  }

  const parseBool = (value) => {
    if (typeof value === 'boolean') return value
    const v = String(value || '').trim().toLowerCase()
    return v === 'true' || v === '1' || v === 'sim'
  }

  const emptyToNullFront = (v) => {
    const s = (v ?? '').toString().trim()
    return s ? s : null
  }

  const sanitizeUrlLike = (value) => {
    return String(value || '').replace(/[`\s]+/g, '').trim()
  }

  // CSV helpers (texto colado)
  const csvSplit = (line) => {
    const result = []
    let current = ''
    let inQuotes = false
    let quoteChar = null
    for (let i = 0; i < line.length; i++) {
      const ch = line[i]
      if (!inQuotes && (ch === '"' || ch === '`')) { inQuotes = true; quoteChar = ch; continue }
      if (inQuotes && ch === quoteChar) { inQuotes = false; quoteChar = null; continue }
      if (!inQuotes && ch === ',') { result.push(current.trim()); current = ''; continue }
      current += ch
    }
    result.push(current.trim())
    return result
  }

  const parseCsvText = (text) => {
    const lines = text.split(/\r?\n/).filter(l => l.trim())
    if (lines.length < 2) return []
    const header = lines[0].split(',').map(h => h.trim())
    const rows = []
    for (let i = 1; i < lines.length; i++) {
      const row = csvSplit(lines[i])
      if (row.length !== header.length) continue
      const obj = {}
      header.forEach((h, idx) => { obj[h] = row[idx] })
      rows.push(obj)
    }
    return rows
  }

  const handleImportJsonSubmit = async () => {
    let records
    try {
      const text = importJsonText.trim()
      if (!text) { toast.error('Cole um JSON válido.'); return }
      const parsed = JSON.parse(text)
      records = Array.isArray(parsed) ? parsed : [parsed]
    } catch (e) {
      toast.error('JSON inválido.')
      return
    }
    if (!records.length) { toast.error('Nenhum registro no JSON.'); return }

    setImporting(true)
    let ok = 0, fail = 0
    for (const r of records) {
      const payload = {
        nome: r.nome_completo || r.nome || '',
        email: r.email || '',
        cargo: normalizeCargo(r.cargo),
        nivel: emptyToNullFront(normalizeNivel(r.nivel)),
        certificacao: emptyToNullFront(r.certificacao),
        modalidade: emptyToNullFront(normalizeModalidade(r.modalidade)),
        foto: emptyToNullFront(sanitizeUrlLike(r.foto_url)),
        status: parseBool(r.ativo)
      }
      try {
        await axios.post('/api/users', payload)
        ok++
      } catch (err) {
        console.error('Falha ao importar usuário JSON:', err)
        fail++
      }
    }
    setImporting(false)
    toast.success(`Importação JSON concluída: ${ok} ok, ${fail} falhas.`)
    setIsImportJsonOpen(false)
    setImportJsonText('')
    fetchUsers()
  }

  const handleImportCsvSubmit = async () => {
    const text = importCsvText.trim()
    if (!text) { toast.error('Cole um CSV válido.'); return }
    const rows = parseCsvText(text)
    if (!rows.length) { toast.error('Nenhum registro no CSV.'); return }

    setImporting(true)
    let ok = 0, fail = 0
    for (const r of rows) {
      const payload = {
        nome: r.nome_completo || '',
        email: r.email || '',
        cargo: normalizeCargo(r.cargo),
        nivel: emptyToNullFront(normalizeNivel(r.nivel)),
        certificacao: emptyToNullFront(r.certificacao),
        modalidade: emptyToNullFront(normalizeModalidade(r.modalidade)),
        foto: emptyToNullFront(sanitizeUrlLike(r.foto_url)),
        status: parseBool(r.ativo)
      }
      try {
        await axios.post('/api/users', payload)
        ok++
      } catch (err) {
        console.error('Falha ao importar usuário CSV:', err)
        fail++
      }
    }
    setImporting(false)
    toast.success(`Importação CSV concluída: ${ok} ok, ${fail} falhas.`)
    setIsImportCsvOpen(false)
    setImportCsvText('')
    fetchUsers()
  }

  // Abrir diálogo de confirmação de exclusão
  const handleDelete = (user) => {
    setSelectedUser(user)
    setIsDeleteDialogOpen(true)
  }

  // Confirmar exclusão
  const confirmDelete = async () => {
    try {
      await axios.delete(`/api/users/${selectedUser.id}`)
      toast.success('Usuário excluído com sucesso!')
      fetchUsers()
    } catch (error) {
      console.error('Erro ao excluir usuário:', error)
      toast.error('Erro ao excluir usuário')
    }
  }

  // Salvar (criar ou atualizar)
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validações
    if (!formData.nome.trim()) {
      toast.error('Nome é obrigatório')
      return
    }
    if (!formData.email.trim()) {
      toast.error('Email é obrigatório')
      return
    }

    try {
      if (selectedUser) {
        // Atualizar
        const payload = { ...formData }
        if (fotoMode === 'upload') {
          delete payload.foto
        }
        await axios.put(`/api/users/${selectedUser.id}`, payload)
        if (fotoMode === 'upload' && fotoFile) {
          const fd = new FormData()
          fd.append('file', fotoFile)
          await axios.post(`/api/users/${selectedUser.id}/foto`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        }
        toast.success('Usuário atualizado com sucesso!')
      } else {
        // Criar
        const payload = { ...formData }
        if (fotoMode === 'upload') {
          delete payload.foto
        }
        const resp = await axios.post('/api/users', payload)
        const created = resp.data?.data
        if (fotoMode === 'upload' && fotoFile && created?.id) {
          const fd = new FormData()
          fd.append('file', fotoFile)
          await axios.post(`/api/users/${created.id}/foto`, fd, {
            headers: { 'Content-Type': 'multipart/form-data' }
          })
        }
        toast.success('Usuário criado com sucesso!')
      }
      
      setIsModalOpen(false)
      fetchUsers()
    } catch (error) {
      console.error('Erro ao salvar usuário:', error)
      const message = error.response?.data?.error || 'Erro ao salvar usuário'
      toast.error(message)
    }
  }

  // Colunas da tabela
  const columns = [
    {
      key: 'nome',
      label: 'Nome'
    },
    {
      key: 'email',
      label: 'Email'
    },
    {
      key: 'cargo',
      label: 'Cargo',
      render: (value) => {
        const cargoObj = cargos.find(c => c.value === value)
        return <Badge variant="info">{cargoObj?.label || value}</Badge>
      }
    },
    {
      key: 'nivel',
      label: 'Nível',
      render: (value) => {
        if (!value) return <span className="text-gray-400">-</span>
        const nivelObj = niveis.find(n => n.value === value)
        return <Badge variant="gray">{nivelObj?.label || value}</Badge>
      }
    },
    {
      key: 'modalidade',
      label: 'Modalidade',
      render: (value) => {
        if (!value) return <span className="text-gray-400">-</span>
        const modalidadeObj = modalidades.find(m => m.value === value)
        return modalidadeObj?.label || value
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <Badge variant={value ? 'success' : 'error'}>
          {value ? 'Ativo' : 'Inativo'}
        </Badge>
      )
    },
    {
      key: 'disponibilidade_link',
      label: 'Disponibilidade',
      render: (_value, item) => (
        <Link
          to={`/disponibilidades?userId=${item.id}`}
          className="text-blue-600 hover:text-blue-800 underline"
          title="Ver disponibilidade semanal"
        >
          Ver disponibilidade
        </Link>
      )
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Usuários</h1>
            <p className="text-gray-600 mt-1">Gerenciar analistas do projeto</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCreate}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <UserPlus className="w-5 h-5" />
              <span>Novo Usuário</span>
            </button>
            <button
              onClick={() => setIsImportJsonOpen(true)}
              className="flex items-center space-x-2 px-3 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
              title="Importar JSON"
            >
              <FileJson className="w-5 h-5" />
              <span>Importar JSON</span>
            </button>
            <button
              onClick={() => setIsImportCsvOpen(true)}
              className="flex items-center space-x-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              title="Importar CSV"
            >
              <FileSpreadsheet className="w-5 h-5" />
              <span>Importar CSV</span>
            </button>
          </div>
        </div>

        {/* Tabela */}
        <DataTable
          data={users}
          columns={columns}
          onEdit={handleEdit}
          onDelete={handleDelete}
          loading={loading}
        />

        {/* Modal: Importar JSON */}
        <Modal
          isOpen={isImportJsonOpen}
          onClose={() => setIsImportJsonOpen(false)}
          title="Importar Usuários via JSON"
          size="lg"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Cole o JSON no campo abaixo. Aceita 1 objeto ou uma lista de objetos.
            </p>
            <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
{`{
  "nome_completo": "João Silva",
  "email": "joao.silva@empresa.com",
  "cargo": "Analista",
  "nivel": "Sênior",
  "certificacao": "CCNA, CCNP",
  "modalidade": "Remoto",
  "foto_url": "https://exemplo.com/foto-perfil.jpg",
  "ativo": true
}`}
            </pre>
            <textarea
              value={importJsonText}
              onChange={(e) => setImportJsonText(e.target.value)}
              placeholder="Cole aqui o conteúdo JSON..."
              className="w-full h-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsImportJsonOpen(false)}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportJsonSubmit}
                disabled={importing}
                className="px-4 py-2 rounded bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {importing ? 'Importando...' : 'Importar JSON'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Modal: Importar CSV */}
        <Modal
          isOpen={isImportCsvOpen}
          onClose={() => setIsImportCsvOpen(false)}
          title="Importar Usuários via CSV"
          size="lg"
        >
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              Cole o CSV com cabeçalho e linhas. Campos entre aspas são suportados.
            </p>
            <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
{`nome_completo,email,cargo,nivel,certificacao,modalidade,foto_url,ativo
João Silva,joao.silva@empresa.com,Analista,Sênior,"CCNA, CCNP",Remoto,https://exemplo.com/foto-perfil.jpg,true
Maria Souza,maria.souza@empresa.com,Coordenador,Pleno,"AWS, Azure",Híbrido,/uploads/maria.jpg,false`}
            </pre>
            <textarea
              value={importCsvText}
              onChange={(e) => setImportCsvText(e.target.value)}
              placeholder="Cole aqui o conteúdo CSV..."
              className="w-full h-40 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsImportCsvOpen(false)}
                className="px-4 py-2 rounded border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Cancelar
              </button>
              <button
                onClick={handleImportCsvSubmit}
                disabled={importing}
                className="px-4 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {importing ? 'Importando...' : 'Importar CSV'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Modal de Formulário */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={selectedUser ? 'Editar Usuário' : 'Novo Usuário'}
          size="lg"
        >
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              {/* Nome */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Email */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              {/* Cargo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cargo *
                </label>
                <select
                  value={formData.cargo}
                  onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {cargos.map(cargo => (
                    <option key={cargo.value} value={cargo.value}>
                      {cargo.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nível */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nível
                </label>
                <select
                  value={formData.nivel}
                  onChange={(e) => setFormData({ ...formData, nivel: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione...</option>
                  {niveis.map(nivel => (
                    <option key={nivel.value} value={nivel.value}>
                      {nivel.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Certificação */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Certificação
                </label>
                <input
                  type="text"
                  value={formData.certificacao}
                  onChange={(e) => setFormData({ ...formData, certificacao: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: CCNA, CCNP"
                />
              </div>

              {/* Modalidade */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modalidade
                </label>
                <select
                  value={formData.modalidade}
                  onChange={(e) => setFormData({ ...formData, modalidade: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione...</option>
                  {modalidades.map(mod => (
                    <option key={mod.value} value={mod.value}>
                      {mod.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Disponibilidade (somente leitura, a partir do cadastro) */}
              {selectedUser && (
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Disponibilidade (do cadastro)
                  </label>
                  <div className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                    {loadingDisponibilidade ? (
                      <div className="flex items-center text-gray-500 text-sm">
                        <Loader className="w-4 h-4 mr-2 animate-spin" />
                        Carregando...
                      </div>
                    ) : userDisponibilidades.length ? (
                      <ul className="space-y-2 text-sm text-gray-700">
                        {userDisponibilidades.map((d) => (
                          <li key={d.id} className="flex justify-between">
                            <span className="font-medium">{d.dia_semana}</span>
                            <span>
                              {d.horario_inicio} - {d.horario_fim}
                              {d.data_inicio ? ` | Início: ${d.data_inicio}` : ''}
                              {d.data_fim ? ` | Fim: ${d.data_fim}` : ''}
                              {d.observacoes ? ` | ${d.observacoes}` : ''}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-gray-400 text-sm">Nenhuma disponibilidade cadastrada.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Foto: URL ou Upload */}
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto
                </label>
                <div className="flex items-center space-x-4 mb-2">
                  <label className="flex items-center space-x-2 text-sm">
                    <input
                      type="radio"
                      name="fotoMode"
                      checked={fotoMode === 'url'}
                      onChange={() => setFotoMode('url')}
                    />
                    <span>Usar URL</span>
                  </label>
                  <label className="flex items-center space-x-2 text-sm">
                    <input
                      type="radio"
                      name="fotoMode"
                      checked={fotoMode === 'upload'}
                      onChange={() => setFotoMode('upload')}
                    />
                    <span>Carregar arquivo</span>
                  </label>
                </div>

                {fotoMode === 'url' ? (
                  <div>
                    <input
                      type="url"
                      value={formData.foto || ''}
                      onChange={(e) => setFormData({ ...formData, foto: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="https://exemplo.com/foto-perfil.jpg"
                    />
                    <p className="text-xs text-gray-500 mt-1">Informe uma URL de imagem pública.</p>
                  </div>
                ) : (
                  <div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFotoFile(e.target.files?.[0] || null)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-white"
                    />
                    <p className="text-xs text-gray-500 mt-1">Aceita JPG, PNG, GIF. Será enviado ao salvar.</p>
                  </div>
                )}
              </div>

              {/* Status */}
              <div className="col-span-2">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Usuário ativo</span>
                </label>
              </div>
            </div>

            {/* Botões */}
            <div className="mt-6 flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
              >
                {selectedUser ? 'Atualizar' : 'Criar'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Diálogo de Confirmação de Exclusão */}
        <ConfirmDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={confirmDelete}
          title="Excluir Usuário"
          message={`Tem certeza que deseja excluir o usuário "${selectedUser?.nome}"? Esta ação não pode ser desfeita.`}
          type="danger"
          confirmText="Excluir"
        />
      </div>
    </div>
  )
}

export default Users