import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function Card({ children, className, ...props }) {
  return (
    <div
      className={twMerge(
        clsx(
          'bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className, ...props }) {
  return (
    <div
      className={twMerge(
        clsx('px-6 py-4 border-b border-slate-200 dark:border-slate-700', className)
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardTitle({ children, className, ...props }) {
  return (
    <h3
      className={twMerge(
        clsx('text-lg font-semibold text-slate-900 dark:text-slate-100', className)
      )}
      {...props}
    >
      {children}
    </h3>
  )
}

export function CardContent({ children, className, ...props }) {
  return (
    <div className={twMerge(clsx('px-6 py-4', className))} {...props}>
      {children}
    </div>
  )
}

export function CardFooter({ children, className, ...props }) {
  return (
    <div
      className={twMerge(
        clsx(
          'px-6 py-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-b-xl',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  )
}
