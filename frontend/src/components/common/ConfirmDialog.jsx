import React from 'react'
import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react'

/**
 * Componente ConfirmDialog - Diálogo de confirmação
 * 
 * @param {Boolean} isOpen - Estado de abertura
 * @param {Function} onClose - Callback ao fechar
 * @param {Function} onConfirm - Callback ao confirmar
 * @param {String} title - Título do diálogo
 * @param {String} message - Mensagem do diálogo
 * @param {String} type - Tipo (warning, danger, info, success)
 * @param {String} confirmText - Texto do botão de confirmação
 * @param {String} cancelText - Texto do botão de cancelar
 */
const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar ação',
  message = 'Tem certeza que deseja continuar?',
  type = 'warning',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar'
}) => {
  if (!isOpen) return null

  const icons = {
    warning: <AlertTriangle className="w-6 h-6 text-yellow-600" />,
    danger: <XCircle className="w-6 h-6 text-red-600" />,
  info: <Info className="w-6 h-6 text-primary-600" />,
    success: <CheckCircle className="w-6 h-6 text-green-600" />
  }

  const buttonStyles = {
    warning: 'bg-yellow-600 hover:bg-yellow-700',
    danger: 'bg-red-600 hover:bg-red-700',
  info: 'bg-primary-600 hover:bg-primary-700',
    success: 'bg-green-600 hover:bg-green-700'
  }

  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 p-4 overflow-x-hidden overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div 
        className="relative bg-white rounded-lg shadow max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon & Title */}
        <div className="p-4 md:p-5">
          <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
              {icons[type]}
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {title}
              </h3>
              <p className="text-sm text-gray-600">
                {message}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 md:px-5 py-4 bg-gray-50 rounded-b-lg flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-100 focus:outline-none focus:ring-4 focus:ring-gray-200"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`px-5 py-2.5 text-sm font-medium text-white rounded-lg focus:outline-none focus:ring-4 ${buttonStyles[type]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmDialog
