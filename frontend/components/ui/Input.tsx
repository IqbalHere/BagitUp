'use client'

import { forwardRef, InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
  variant?: 'light' | 'glass'
  icon?: React.ReactNode
  iconPosition?: 'left' | 'right'
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      variant = 'light',
      icon,
      iconPosition = 'left',
      className = '',
      id,
      ...props
    },
    ref,
  ) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined)

    const base =
      'w-full rounded-xl font-medium text-sm ' +
      'transition-all duration-200 ' +
      'focus:outline-none focus:ring-2 focus:ring-offset-1 ' +
      'disabled:opacity-50 disabled:cursor-not-allowed'

    const variantClass =
      variant === 'glass'
        ? 'px-4 py-2.5 bg-white/20 backdrop-blur-md border border-white/25 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/30 focus:bg-white/25'
        : 'px-4 py-2.5 bg-white border border-gray-200 text-gray-900 placeholder:text-gray-400 focus:border-tealgreen focus:ring-tealgreen/20 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-100'

    const iconPadding = icon ? (iconPosition === 'left' ? 'pl-11' : 'pr-11') : ''
    const errorClass  = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''

    return (
      <div className="space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className={`block text-sm font-semibold ${
              variant === 'glass' ? 'text-white drop-shadow' : 'text-gray-700 dark:text-gray-300'
            }`}
          >
            {label}
            {props.required && (
              <span className="text-red-500 ml-1" aria-hidden="true">*</span>
            )}
          </label>
        )}

        <div className="relative">
          {icon && (
            <div
              className={`absolute top-1/2 -translate-y-1/2 pointer-events-none ${
                iconPosition === 'left' ? 'left-3.5' : 'right-3.5'
              } ${variant === 'glass' ? 'text-white/70' : 'text-gray-400'}`}
            >
              {icon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            className={`${base} ${variantClass} ${iconPadding} ${errorClass} ${className}`}
            aria-describedby={
              error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
            }
            aria-invalid={!!error}
            {...props}
          />
        </div>

        {error && (
          <p id={`${inputId}-error`} className="text-xs text-red-500 flex items-center gap-1" role="alert">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
            </svg>
            {error}
          </p>
        )}

        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-gray-500 dark:text-gray-400">
            {hint}
          </p>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'
export { Input }
export type { InputProps }
