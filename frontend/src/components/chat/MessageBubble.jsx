import { useState } from 'react'
import { User, Bot, Copy, RefreshCw, Check, ThumbsUp, ThumbsDown } from 'lucide-react'
import { Button } from '../ui/Button'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function MessageBubble({ message, isLast }) {
  const [copied, setCopied] = useState(false)
  const isUser = message.role === 'user'

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Erro ao copiar:', error)
    }
  }

  const formatTime = (dateString) => {
    try {
      return formatDistanceToNow(new Date(dateString), {
        addSuffix: true,
        locale: ptBR,
      })
    } catch {
      return ''
    }
  }

  return (
    <div className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`
          w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
          ${
            isUser
              ? 'bg-blue-100 dark:bg-blue-900/20'
              : 'bg-primary-100 dark:bg-primary-900/20'
          }
        `}
      >
        {isUser ? (
          <User className="w-5 h-5 text-blue-500" />
        ) : (
          <Bot className="w-5 h-5 text-primary-500" />
        )}
      </div>

      {/* Mensagem */}
      <div className={`flex-1 group ${isUser ? 'flex flex-col items-end' : ''}`}>
        <div
          className={`
            rounded-lg p-4 shadow-sm max-w-3xl
            ${
              isUser
                ? 'bg-blue-500 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white'
            }
          `}
        >
          {/* Conteúdo da mensagem */}
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <div className="whitespace-pre-wrap break-words">{message.content}</div>
          </div>

          {/* Metadata */}
          {message.created_at && (
            <div
              className={`
                text-xs mt-2 pt-2 border-t
                ${
                  isUser
                    ? 'border-blue-400/30 text-blue-100'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400'
                }
              `}
            >
              {formatTime(message.created_at)}
            </div>
          )}
        </div>

        {/* Ações (apenas para mensagens do assistente) */}
        {!isUser && (
          <div className="flex items-center space-x-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              className="h-7 px-2 text-xs"
              title="Copiar"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 mr-1" />
                  Copiado
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 mr-1" />
                  Copiar
                </>
              )}
            </Button>

            {isLast && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs"
                title="Regenerar"
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                Regenerar
              </Button>
            )}

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              title="Útil"
            >
              <ThumbsUp className="w-3 h-3" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0"
              title="Não útil"
            >
              <ThumbsDown className="w-3 h-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
