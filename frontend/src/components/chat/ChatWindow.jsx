import { useEffect, useRef } from 'react'
import { useChatStore } from '../../stores/chatStore'
import MessageBubble from './MessageBubble'
import ChatInput from './ChatInput'
import { Spinner } from '../ui/Loader'
import { Bot, Share2, Download, MoreVertical } from 'lucide-react'
import { Button } from '../ui/Button'

export default function ChatWindow() {
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const { currentConversation, messages, sendMessage, isSending, isLoading } = useChatStore()

  // Auto-scroll para última mensagem
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (content) => {
    await sendMessage(content)
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (!currentConversation) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <Bot className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 dark:text-slate-400">
            Selecione uma conversa para começar
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 dark:bg-slate-900">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
            <span className="text-xl">
              {currentConversation.agent?.icon || '🤖'}
            </span>
          </div>
          <div>
            <h2 className="font-semibold text-slate-900 dark:text-white">
              {currentConversation.title || 'Nova conversa'}
            </h2>
            {currentConversation.agent?.title && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {currentConversation.agent.title}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" title="Compartilhar">
            <Share2 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" title="Exportar">
            <Download className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" title="Mais opções">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-6"
      >
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center mb-4">
              <span className="text-3xl">
                {currentConversation.agent?.icon || '🤖'}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Comece uma conversa
            </h3>
            <p className="text-slate-500 dark:text-slate-400 max-w-md">
              {currentConversation.agent?.description ||
                'Digite uma mensagem abaixo para começar a conversar com o agente.'}
            </p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble
                key={message.id || `temp-${index}`}
                message={message}
                isLast={index === messages.length - 1}
              />
            ))}

            {isSending && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-5 h-5 text-primary-500" />
                </div>
                <div className="flex-1 bg-white dark:bg-slate-800 rounded-lg p-4 shadow-sm">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <ChatInput
          onSendMessage={handleSendMessage}
          disabled={isSending}
          placeholder={
            messages.length === 0
              ? `Envie uma mensagem para ${currentConversation.agent?.title || 'o agente'}...`
              : 'Digite sua mensagem...'
          }
        />
      </div>
    </div>
  )
}
