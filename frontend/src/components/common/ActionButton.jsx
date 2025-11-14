import React from 'react';

const ActionButton = ({ icon, label, onClick, className = '', variant = 'secondary', ...props }) => {
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    success: 'btn-success'
  }[variant] || 'btn-secondary'

  return (
    <button
      onClick={onClick}
      className={`btn ${variantClass} flex items-center gap-2 ${className}`}
      {...props}
    >
      {icon}
      {label && <span>{label}</span>}
    </button>
  );
};

export default ActionButton;
