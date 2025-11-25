import { clsx } from 'clsx'

export function Spinner({ size = 'md', className }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  }

  return (
    <div
      className={clsx(
        'animate-spin rounded-full border-2 border-current border-t-transparent text-primary-500',
        sizes[size],
        className
      )}
    />
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Spinner size="lg" />
    </div>
  )
}

export function TypingIndicator() {
  return (
    <div className="flex items-center space-x-1 px-4 py-2">
      <div className="typing-dot w-2 h-2 bg-slate-400 rounded-full" />
      <div className="typing-dot w-2 h-2 bg-slate-400 rounded-full" />
      <div className="typing-dot w-2 h-2 bg-slate-400 rounded-full" />
    </div>
  )
}

export function Skeleton({ className }) {
  return (
    <div
      className={clsx(
        'animate-pulse bg-slate-200 dark:bg-slate-700 rounded',
        className
      )}
    />
  )
}
