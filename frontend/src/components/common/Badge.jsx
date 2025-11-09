import React from 'react'

/**
 * Componente Badge - Badge colorido para status
 * 
 * @param {String} variant - Variante de cor (success, warning, error, info, gray)
 * @param {ReactNode} children - Conteúdo do badge
 * @param {String} size - Tamanho (sm, md, lg)
 */
const Badge = ({ variant = 'gray', children, size = 'md' }) => {
  const variants = {
    success: 'bg-green-100 text-green-800 border-green-200',
    warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    error: 'bg-red-100 text-red-800 border-red-200',
    info: 'bg-blue-100 text-blue-800 border-blue-200',
    gray: 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base'
  }

  return (
    <span 
      className={`inline-flex items-center font-medium rounded-full border ${variants[variant]} ${sizes[size]}`}
    >
      {children}
    </span>
  )
}

export default Badge