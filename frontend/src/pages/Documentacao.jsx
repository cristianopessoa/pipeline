import React from 'react'
import { FileText } from 'lucide-react'

const Documentacao = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-5xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex items-center space-x-3 mb-6">
          <FileText className="w-6 h-6 text-primary-600" />
          <h1 className="text-2xl font-bold text-gray-900">Documentação</h1>
        </div>
        <p className="text-gray-700 mb-4">
          Área para anexos, checklist pós-migração e evidências. Integração com backend pendente.
        </p>
        <ul className="list-disc pl-6 text-gray-700">
          <li>Checklist de validação pós-migração</li>
          <li>Upload de evidências e relatórios</li>
          <li>Registro de responsáveis e datas</li>
        </ul>
      </div>
    </div>
  )
}

export default Documentacao

