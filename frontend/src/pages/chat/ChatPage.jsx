import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useChatStore } from '../../stores/chatStore'
import { useAgentStore } from '../../stores/agentStore'
import ConversationList from '../../components/chat/ConversationList'
import ChatWindow from '../../components/chat/ChatWindow'
import { Button } from '../../components/ui/Button'
import { Card, CardContent } from '../../components/ui/Card'
import { Bot, Sparkles } from 'lucide-react'

export default function ChatPage() {
  const { conversationId } = useParams()
  const navigate = useNavigate()
  const [selectedAgent, setSelectedAgent] = useState(null)

  const {
    currentConversation,
    messages,
    fetchConversation,
    fetchConversations,
    createConversation,
    clearCurrentConversation,
  } = useChatStore()

  const { agents, fetchAgents } = useAgentStore()

  useEffect(() => {
    fetchConversations()
    fetchAgents({ limit: 50 })
  }, [fetchConversations, fetchAgents])

  useEffect(() => {
    if (conversationId) {
      fetchConversation(conversationId)
    } else {
      clearCurrentConversation()
    }
  }, [conversationId, fetchConversation, clearCurrentConversation])

  const handleCreateConversation = async (agentId) => {
    try {
      const conversation = await createConversation(agentId)
      navigate(`/chat/${conversation.id}`)
    } catch (error) {
      console.error('Erro ao criar conversa:', error)
    }
  }

  const handleSelectAgent = (agent) => {
    setSelectedAgent(agent)
    handleCreateConversation(agent.id)
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Sidebar - Lista de conversas */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-700 flex-shrink-0 overflow-hidden">
        <ConversationList />
      </div>

      {/* Área principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {conversationId && currentConversation ? (
          <ChatWindow />
        ) : (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="max-w-2xl w-full space-y-6">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/20 mb-4">
                  <Sparkles className="w-8 h-8 text-primary-500" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                  Selecione um agente para começar
                </h2>
                <p className="text-slate-500 dark:text-slate-400">
                  Escolha um agente abaixo ou selecione uma conversa existente na barra lateral
                </p>
              </div>

              {/* Grid de agentes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {agents.length === 0 ? (
                  <Card className="col-span-2">
                    <CardContent className="text-center py-12">
                      <Bot className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                      <p className="text-slate-500 dark:text-slate-400 mb-4">
                        Nenhum agente disponível
                      </p>
                      <Button onClick={() => navigate('/agents/new')}>
                        Criar primeiro agente
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  agents.slice(0, 6).map((agent) => (
                    <Card
                      key={agent.id}
                      className="cursor-pointer hover:border-primary-300 dark:hover:border-primary-700 transition-all hover:shadow-md"
                      onClick={() => handleSelectAgent(agent)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start space-x-3">
                          <div className="w-12 h-12 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                            <span className="text-2xl">{agent.icon || '🤖'}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">
                              {agent.title}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">
                              {agent.description || 'Sem descrição'}
                            </p>
                            {agent.category && (
                              <span className="inline-block mt-2 px-2 py-1 text-xs rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                {agent.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              {agents.length > 6 && (
                <div className="text-center">
                  <Button
                    variant="outline"
                    onClick={() => navigate('/agents')}
                  >
                    Ver todos os agentes
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
