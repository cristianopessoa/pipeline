import React, { useState, useMemo } from 'react'
import { Edit2, Trash2, Search, ChevronLeft, ChevronRight, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react'

/**
 * Componente DataTable - Tabela reutilizável com paginação, busca e ações
 * 
 * @param {Array} data - Array de objetos com os dados
 * @param {Array} columns - Array de colunas com { key, label, render (opcional) }
 * @param {Function} onEdit - Callback ao clicar em editar
 * @param {Function} onDelete - Callback ao clicar em deletar
 * @param {Boolean} loading - Estado de carregamento
 * @param {Number} itemsPerPage - Itens por página (padrão: 10)
 * @param {Array} pageSizeOptions - Opções de itens por página (padrão: [10,25,50,100,'Todos'])
 * @param {Boolean} compact - Usa linhas compactas (padrão: true)
 * @param {Boolean} striped - Alterna cor de fundo das linhas (padrão: true)
 * @param {String} stripeColor - Cor das listras ('blue'|'gray', padrão: 'blue')
 * @param {Boolean} searchEnabled - Exibe campo de busca (padrão: true, compacto)
 * @param {String} searchPosition - Posição do campo de busca ('right'|'below'|'none', padrão: 'right')
 * @param {React.ReactNode} searchActions - Ações compactas na barra de busca (ex.: Novo/Importar)
 */
const DataTable = ({ 
  data = [], 
  columns = [], 
  rowActions,
  loading = false,
  itemsPerPage = 10,
  pageSizeOptions = [10, 25, 50, 100, 'Todos'],
  compact = true,
  striped = true,
  stripeColor = 'blue',
  searchEnabled = true,
  searchPosition = 'right',
  searchActions = null,
  emptyMessage = null
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(itemsPerPage)
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState('asc') // 'asc' | 'desc'

  // Filtrar dados baseado na busca
  const filteredData = useMemo(() => data.filter(item => {
    const searchString = searchTerm.toLowerCase()
    return columns.some(col => {
      const value = item[col.key]
      return value && String(value).toLowerCase().includes(searchString)
    })
  }), [data, columns, searchTerm])

  // Sorting
  const getSortValue = (col, item) => {
    if (col?.sortAccessor && typeof col.sortAccessor === 'function') {
      return col.sortAccessor(item)
    }
    return item[col.key]
  }

  const isDateLike = (val) => {
    if (typeof val !== 'string') return false
    // Try parse ISO or dd/mm/yyyy or ddmmaa or dd-mm-aa
    if (/^\d{6}$/.test(val)) {
      // ddmmaa -> convert to Date (assume 20xx for aa)
      const d = parseInt(val.slice(0,2), 10)
      const m = parseInt(val.slice(2,4), 10)
      const a = parseInt(val.slice(4,6), 10)
      const year = a < 70 ? 2000 + a : 1900 + a
      const date = new Date(year, m - 1, d)
      return !isNaN(date.getTime())
    }
    if (/^\d{2}-\d{2}-\d{2}$/.test(val)) {
      // dd-mm-aa
      const [dStr, mStr, aStr] = val.split('-')
      const d = parseInt(dStr, 10)
      const m = parseInt(mStr, 10)
      const a = parseInt(aStr, 10)
      const year = a < 70 ? 2000 + a : 1900 + a
      const date = new Date(year, m - 1, d)
      return !isNaN(date.getTime())
    }
    const t = Date.parse(val)
    return !isNaN(t)
  }

  const toComparable = (val) => {
    if (val == null) return ''
    if (typeof val === 'number') return val
    if (typeof val === 'boolean') return val ? 1 : 0
    if (typeof val === 'string') {
      if (isDateLike(val)) {
        if (/^\d{6}$/.test(val)) {
          const d = parseInt(val.slice(0,2), 10)
          const m = parseInt(val.slice(2,4), 10)
          const a = parseInt(val.slice(4,6), 10)
          const year = a < 70 ? 2000 + a : 1900 + a
          return new Date(year, m - 1, d).getTime()
        }
        if (/^\d{2}-\d{2}-\d{2}$/.test(val)) {
          const [dStr, mStr, aStr] = val.split('-')
          const d = parseInt(dStr, 10)
          const m = parseInt(mStr, 10)
          const a = parseInt(aStr, 10)
          const year = a < 70 ? 2000 + a : 1900 + a
          return new Date(year, m - 1, d).getTime()
        }
        return Date.parse(val)
      }
      return val.toLowerCase()
    }
    // objects/arrays fallback
    try { return JSON.stringify(val) } catch { return String(val) }
  }

  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData
    const col = columns.find(c => c.key === sortKey)
    if (!col) return filteredData
    const arr = [...filteredData]
    arr.sort((a, b) => {
      const va = toComparable(getSortValue(col, a))
      const vb = toComparable(getSortValue(col, b))
      if (va < vb) return sortDir === 'asc' ? -1 : 1
      if (va > vb) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return arr
  }, [filteredData, columns, sortKey, sortDir])

  // Paginação
  const totalPages = pageSize === 'all' ? 1 : Math.ceil(sortedData.length / pageSize)
  const startIndex = pageSize === 'all' ? 0 : (currentPage - 1) * pageSize
  const endIndex = pageSize === 'all' ? sortedData.length : startIndex + pageSize
  const paginatedData = sortedData.slice(startIndex, endIndex)

  // Resetar página ao buscar
  const handleSearch = (value) => {
    setSearchTerm(value)
    setCurrentPage(1)
  }

  const handleSort = (key, col) => {
    if (col?.sortable === false) return
    if (sortKey === key) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
    setCurrentPage(1)
  }

  const handlePageSizeChange = (e) => {
    const val = e.target.value
    const newSize = val === 'all' ? 'all' : parseInt(val, 10)
    setPageSize(newSize)
    setCurrentPage(1)
  }

  return (
    <div className="card relative overflow-x-auto">
      {/* Busca compacta */}
      {searchEnabled && searchPosition !== 'none' && (
        searchPosition === 'right' ? (
          <div className="p-2 border-b border-gray-200 flex items-center justify-between gap-2">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="input pl-9 py-1 text-sm"
              />
            </div>
            {searchActions && (
              <div className="flex items-center gap-2">
                {searchActions}
              </div>
            )}
          </div>
        ) : (
          <div className="px-4 py-2 border-b border-gray-100 flex items-center justify-between gap-2">
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Buscar..."
                value={searchTerm}
                onChange={(e) => handleSearch(e.target.value)}
                className="input pl-9 py-1 text-sm"
              />
            </div>
            {searchActions && (
              <div className="flex items-center gap-2">
                {searchActions}
              </div>
            )}
          </div>
        )
      )}

      {/* Tabela */}
      <div className="overflow-x-auto">
        <table className="table">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              {columns.map((col) => {
                const isActive = sortKey === col.key
                return (
                  <th
                    key={col.key}
                    className={`px-6 py-3 ${col?.sortable === false ? '' : 'cursor-pointer select-none'}`}
                    onClick={() => handleSort(col.key, col)}
                    title={col?.sortable === false ? undefined : 'Clique para ordenar'}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {col?.sortable === false ? null : (
                        isActive ? (
                          sortDir === 'asc' ? <ChevronUp className="w-3 h-3 text-gray-600" /> : <ChevronDown className="w-3 h-3 text-gray-600" />
                        ) : (
                          <ArrowUpDown className="w-3 h-3 text-gray-400" />
                        )
                      )}
                    </span>
                  </th>
                )
              })}
              {rowActions && (
                <th className="px-6 py-3 text-right">
                  Ações
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-6 py-8 text-center">
                  <div className="flex items-center justify-center space-x-2">
                    <div className="spinner"></div>
                    <span className="text-gray-500">Carregando...</span>
                  </div>
                </td>
              </tr>
            ) : paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="px-6 py-8 text-center text-gray-500">
                  {emptyMessage || (searchTerm ? 'Nenhum resultado encontrado' : 'Nenhum registro encontrado')}
                </td>
              </tr>
            ) : (
              paginatedData.map((item, index) => (
                <tr
                  key={item.id || index}
                  className={`${striped ? (index % 2 === 0 ? 'bg-white' : (stripeColor === 'blue' ? 'bg-blue-50' : 'bg-gray-50')) : 'bg-white'} hover:bg-gray-100`}
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`${compact ? 'px-4 py-2' : 'px-6 py-4'} whitespace-nowrap text-gray-900`}>
                      {col.render ? col.render(item[col.key], item) : item[col.key]}
                    </td>
                  ))}
                  {rowActions && (
                    <td className={`${compact ? 'px-4 py-2' : 'px-6 py-4'} whitespace-nowrap text-right font-medium`}>
                      <div className="flex items-center justify-end space-x-2">
                        {rowActions(item)}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer com paginação */}
            {!loading && sortedData.length > 0 && (
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-700">
              Mostrando <span className="font-medium">{startIndex + 1}</span> a{' '}
              <span className="font-medium">{Math.min(endIndex, sortedData.length)}</span> de{' '}
              <span className="font-medium">{sortedData.length}</span> resultados
            </div>
            <div className="flex items-center gap-2">
              <label className="text-sm text-gray-600">Itens por página</label>
              <select
                value={pageSize === 'all' ? 'all' : pageSize}
                onChange={handlePageSizeChange}
                className="input text-sm px-2 py-1"
              >
                {pageSizeOptions.map(opt => (
                  typeof opt === 'number' 
                    ? <option key={opt} value={opt}>{opt}</option>
                    : <option key="all" value="all">Todos</option>
                ))}
              </select>
            </div>
          </div>
          
          {totalPages > 1 && (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`btn ${currentPage === page ? 'btn-primary' : 'btn-secondary'}`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="btn btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default DataTable
