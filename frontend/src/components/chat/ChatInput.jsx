import { useState, useRef, useEffect } from 'react'
import { Send, Paperclip } from 'lucide-react'
import { Button } from '../ui/Button'

export default function ChatInput({ onSendMessage, disabled, placeholder = 'Digite sua mensagem...' }) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }
  }, [message])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!message.trim() || disabled) return

    onSendMessage(message.trim())
    setMessage('')

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  const handleKeyDown = (e) => {
    // Enter sem Shift envia a mensagem
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
    // Shift + Enter adiciona nova linha (comportamento padrão)
  }

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <div className="flex items-end space-x-3">
        {/* Botão de anexo (futuro) */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-10 w-10 p-0 flex-shrink-0"
          disabled={disabled}
          title="Anexar arquivo"
        >
          <Paperclip className="w-5 h-5" />
        </Button>

        {/* Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            rows={1}
            className="
              w-full resize-none rounded-lg border border-slate-300 dark:border-slate-600
              bg-white dark:bg-slate-700 text-slate-900 dark:text-white
              px-4 py-3 pr-12
              focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent
              disabled:opacity-50 disabled:cursor-not-allowed
              placeholder:text-slate-400 dark:placeholder:text-slate-500
              min-h-[44px] max-h-[200px] overflow-y-auto
            "
            style={{ lineHeight: '1.5' }}
          />

          {/* Contador de caracteres (opcional) */}
          {message.length > 0 && (
            <div className="absolute bottom-2 right-2 text-xs text-slate-400">
              {message.length}
            </div>
          )}
        </div>

        {/* Botão enviar */}
        <Button
          type="submit"
          size="sm"
          className="h-10 w-10 p-0 flex-shrink-0"
          disabled={!message.trim() || disabled}
          title="Enviar (Enter)"
        >
          <Send className="w-5 h-5" />
        </Button>
      </div>

      {/* Dica de uso */}
      <div className="mt-2 text-xs text-slate-400 dark:text-slate-500 text-center">
        <kbd className="px-1.5 py-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">
          Enter
        </kbd>{' '}
        para enviar •{' '}
        <kbd className="px-1.5 py-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded">
          Shift + Enter
        </kbd>{' '}
        para nova linha
      </div>
    </form>
  )
}
