import * as ToastPrimitive from '@radix-ui/react-toast'
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react'
import { clsx } from 'clsx'
import { create } from 'zustand'

// Toast store
export const useToastStore = create((set) => ({
  toasts: [],
  addToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { id: Date.now(), ...toast }],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}))

// Helper function
export const toast = {
  success: (message) =>
    useToastStore.getState().addToast({ type: 'success', message }),
  error: (message) =>
    useToastStore.getState().addToast({ type: 'error', message }),
  info: (message) =>
    useToastStore.getState().addToast({ type: 'info', message }),
}

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  info: Info,
}

const styles = {
  success: 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-800 dark:text-green-200',
  error: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-800 dark:text-red-200',
  info: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-200',
}

export function ToastProvider({ children }) {
  const { toasts, removeToast } = useToastStore()

  return (
    <ToastPrimitive.Provider swipeDirection="right">
      {children}
      {toasts.map((t) => {
        const Icon = icons[t.type] || Info

        return (
          <ToastPrimitive.Root
            key={t.id}
            open={true}
            onOpenChange={() => removeToast(t.id)}
            duration={5000}
            className={clsx(
              'fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg',
              styles[t.type]
            )}
          >
            <Icon className="w-5 h-5" />
            <ToastPrimitive.Description className="text-sm font-medium">
              {t.message}
            </ToastPrimitive.Description>
            <ToastPrimitive.Close asChild>
              <button className="ml-2 p-1 rounded hover:bg-black/5 dark:hover:bg-white/5">
                <X className="w-4 h-4" />
              </button>
            </ToastPrimitive.Close>
          </ToastPrimitive.Root>
        )
      })}
      <ToastPrimitive.Viewport />
    </ToastPrimitive.Provider>
  )
}
