'use client'

import { HTMLAttributes, forwardRef } from 'react'
import { motion, HTMLMotionProps } from 'framer-motion'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'elevated' | 'flat'
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const variantClasses = {
  default:  'bg-white border border-gray-100 shadow-card dark:bg-gray-900 dark:border-gray-800',
  glass:    'bg-white/12 backdrop-blur-xl border border-white/20 shadow-glass',
  elevated: 'bg-white border border-gray-100 shadow-xl dark:bg-gray-900 dark:border-gray-800',
  flat:     'bg-gray-50 border border-gray-100 dark:bg-gray-900 dark:border-gray-800',
}

const paddingClasses = {
  none: '',
  sm:   'p-4',
  md:   'p-6',
  lg:   'p-8',
}

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant  = 'default',
      hover    = false,
      padding  = 'md',
      className = '',
      children,
      ...props
    },
    ref,
  ) => {
    const base = `rounded-2xl overflow-hidden transition-all duration-300 ${
      hover ? 'hover:-translate-y-1 hover:shadow-xl cursor-pointer' : ''
    }`

    return (
      <div
        ref={ref}
        className={`${base} ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
        {...props}
      >
        {children}
      </div>
    )
  },
)

Card.displayName = 'Card'

/* ── MotionCard — animated entrance version ── */
interface MotionCardProps extends Omit<HTMLMotionProps<'div'>, 'ref'> {
  variant?: 'default' | 'glass' | 'elevated' | 'flat'
  hover?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right'
}

function MotionCard({
  variant   = 'default',
  hover     = false,
  padding   = 'md',
  delay     = 0,
  direction = 'up',
  className = '',
  children,
  ...props
}: MotionCardProps) {
  const directionMap = {
    up:    { y:  20, x: 0 },
    down:  { y: -20, x: 0 },
    left:  { y: 0,  x: -20 },
    right: { y: 0,  x:  20 },
  }

  const base = `rounded-2xl overflow-hidden transition-shadow duration-300 ${
    hover ? 'hover:shadow-xl cursor-pointer' : ''
  }`

  return (
    <motion.div
      initial={{ opacity: 0, ...directionMap[direction] }}
      animate={{ opacity: 1, y: 0, x: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.25, 1, 0.5, 1] }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`${base} ${variantClasses[variant]} ${paddingClasses[padding]} ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export { Card, MotionCard }
export type { CardProps, MotionCardProps }
