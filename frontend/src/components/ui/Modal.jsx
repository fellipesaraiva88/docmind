import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { clsx } from 'clsx'

export function Modal({ open, onOpenChange, children }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {children}
    </Dialog.Root>
  )
}

export function ModalTrigger({ children, asChild }) {
  return <Dialog.Trigger asChild={asChild}>{children}</Dialog.Trigger>
}

export function ModalContent({ children, className, title, description }) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
      <Dialog.Content
        className={clsx(
          'fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 p-6',
          className
        )}
      >
        {title && (
          <Dialog.Title className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
            {title}
          </Dialog.Title>
        )}
        {description && (
          <Dialog.Description className="text-sm text-slate-500 dark:text-slate-400 mb-4">
            {description}
          </Dialog.Description>
        )}
        {children}
        <Dialog.Close asChild>
          <button
            className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  )
}

export function ModalClose({ children, asChild }) {
  return <Dialog.Close asChild={asChild}>{children}</Dialog.Close>
}
