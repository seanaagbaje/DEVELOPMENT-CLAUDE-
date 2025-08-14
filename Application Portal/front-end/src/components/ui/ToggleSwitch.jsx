import React from 'react';

const ToggleSwitch = ({ 
  checked, 
  onChange, 
  disabled = false,
  size = 'medium',
  className = '',
  label,
  ...props 
}) => {
  const sizes = {
    small: {
      switch: 'w-10 h-6',
      thumb: 'w-4 h-4',
      translate: 'translate-x-4'
    },
    medium: {
      switch: 'w-12 h-7',
      thumb: 'w-5 h-5',
      translate: 'translate-x-5'
    },
    large: {
      switch: 'w-16 h-8',
      thumb: 'w-6 h-6',
      translate: 'translate-x-8'
    }
  };

  const currentSize = sizes[size];

  return (
    <div className={`flex items-center ${className}`}>
      {label && (
        <label className="mr-3 text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={`
          ${currentSize.switch}
          relative inline-flex items-center rounded-full transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 shadow-inner hover:scale-105
          ${checked 
            ? 'bg-gradient-to-r from-blue-500 to-blue-600 shadow-blue-200' 
            : 'bg-gray-200 hover:bg-gray-300'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed hover:scale-100' : 'cursor-pointer'}
        `}
        {...props}
      >
        <span
          className={`
            ${currentSize.thumb}
            inline-block rounded-full bg-white shadow-lg transform ring-0 transition-all duration-300 ease-in-out
            ${checked ? currentSize.translate + ' shadow-blue-300' : 'translate-x-1 shadow-gray-300'}
          `}
        />
      </button>
    </div>
  );
};

export default ToggleSwitch;