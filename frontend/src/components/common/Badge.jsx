import React from 'react'

const Badge = ({ variant = 'gray', children, size = 'md' }) => {
  const variantClass = {
    success: 'badge-success',
    warning: 'badge-warning',
    error: 'badge-error',
    info: 'badge-info',
    primary: 'badge-primary',
    gray: 'badge-gray',
    secondary: 'badge-gray',
    default: 'badge-gray'
  }[variant] || 'badge-gray'

  const sizeClass = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-2.5 py-0.5',
    lg: 'text-base px-3 py-1'
  }[size] || 'text-sm px-2.5 py-0.5'

  return (
    <span className={`badge ${variantClass} ${sizeClass}`}>
      {children}
    </span>
  )
}

export default Badge
