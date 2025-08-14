import React from 'react';
import { X } from 'lucide-react';

const CloseButton = ({ 
  onClose, 
  size = 'medium',
  className = '',
  ...props 
}) => {
  const sizes = {
    small: 'w-8 h-8 p-1.5',
    medium: 'w-10 h-10 p-2',
    large: 'w-12 h-12 p-2.5'
  };

  const iconSizes = {
    small: 16,
    medium: 20,
    large: 24
  };

  return (
    <button
      onClick={onClose}
      className={`
        ${sizes[size]} 
        rounded-2xl 
        text-gray-400 
        hover:text-gray-600 
        hover:bg-gray-100/80 
        transition-all 
        duration-200 
        focus:outline-none 
        focus:ring-2 
        focus:ring-gray-300
        hover:scale-105
        active:scale-95
        backdrop-blur-sm
        ${className}
      `}
      aria-label="Close"
      {...props}
    >
      <X size={iconSizes[size]} />
    </button>
  );
};

export default CloseButton;