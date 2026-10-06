'use client'

import { HTMLAttributes } from 'react'

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  height?: string
  width?: string
  rounded?: string
  lines?: number   // for text skeleton
}

/** Single skeleton block */
function Skeleton({
  height    = 'h-4',
  width     = 'w-full',
  rounded   = 'rounded-lg',
  className = '',
  ...props
}: SkeletonProps) {
  return (
    <div
      className={`skeleton ${height} ${width} ${rounded} ${className}`}
      aria-hidden="true"
      {...props}
    />
  )
}

/** Multi-line text skeleton */
function SkeletonText({
  lines   = 3,
  className = '',
}: { lines?: number; className?: string }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          width={i === lines - 1 ? 'w-4/5' : 'w-full'}
        />
      ))}
    </div>
  )
}

/** Card-shaped skeleton */
function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-gray-100 overflow-hidden ${className}`} aria-hidden="true">
      <Skeleton height="h-48" rounded="rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton width="w-2/3" />
        <SkeletonText lines={2} />
        <div className="flex gap-2">
          <Skeleton width="w-16" height="h-6" rounded="rounded-full" />
          <Skeleton width="w-16" height="h-6" rounded="rounded-full" />
        </div>
      </div>
    </div>
  )
}

/** Image gallery skeleton */
function SkeletonGallery({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton key={i} height="h-40" rounded="rounded-xl" />
      ))}
    </div>
  )
}

/** Hero/banner skeleton */
function SkeletonHero({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl overflow-hidden ${className}`} aria-hidden="true">
      <Skeleton height="h-64 md:h-96" rounded="rounded-none" />
    </div>
  )
}

export { Skeleton, SkeletonText, SkeletonCard, SkeletonGallery, SkeletonHero }
