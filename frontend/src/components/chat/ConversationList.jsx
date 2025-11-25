import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useChatStore } from '../../stores/chatStore'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Search, MessageSquare, Plus, Trash2, MoreVertical } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

export default function ConversationList() {
  const { conversationId } = useParams()
  const { conversations, deleteConversation, isLoading } = useChatStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [showMenu, setShowMenu] = useState(null)

  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      conv.title?.toLowerCase().includes(query) ||
      conv.last_message?.toLowerCase().includes(query)
    )
  })

  const handleDeleteConversation = async (e, convId) => {
    e.preventDefault()
    e.stopPropagation()
    if (confirm('Deseja realmente excluir esta conversa?')) {
      await deleteConversation(convId)
      setShowMenu(null)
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
    <div className="flex flex-col h-full bg-white dark:bg-slate-800">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Conversas
          </h2>
          <Link to="/chat">
            <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
              <Plus className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Busca */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            type="text"
            placeholder="Buscar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
        </div>
      </div>

      {/* Lista de conversas */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 space-y-2">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-16 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">
              {searchQuery ? 'Nenhuma conversa encontrada' : 'Nenhuma conversa ainda'}
            </p>
            {!searchQuery && (
              <Link to="/chat">
                <Button variant="outline" size="sm" className="mt-3">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova conversa
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {filteredConversations.map((conv) => (
              <Link
                key={conv.id}
                to={`/chat/${conv.id}`}
                className={`
                  group relative flex items-start p-3 rounded-lg transition-colors
                  hover:bg-slate-50 dark:hover:bg-slate-700/50
                  ${
                    conversationId === conv.id
                      ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
                      : ''
                  }
                `}
                onMouseEnter={() => setShowMenu(conv.id)}
                onMouseLeave={() => setShowMenu(null)}
              >
                <div className="w-8 h-8 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MessageSquare className="w-4 h-4 text-primary-500" />
                </div>

                <div className="ml-3 flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-1">
                    <h3 className="font-medium text-slate-900 dark:text-white text-sm truncate pr-2">
                      {conv.title || 'Nova conversa'}
                    </h3>
                    {conv.updated_at && (
                      <span className="text-xs text-slate-400 flex-shrink-0">
                        {formatTime(conv.updated_at)}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {conv.last_message || 'Sem mensagens'}
                  </p>
                </div>

                {/* Menu de ações */}
                {showMenu === conv.id && (
                  <button
                    onClick={(e) => handleDeleteConversation(e, conv.id)}
                    className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    title="Excluir conversa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
