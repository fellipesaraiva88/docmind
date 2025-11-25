import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bot, MessageSquare, FolderKanban, TrendingUp, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useAgentStore } from '../stores/agentStore'
import { useChatStore } from '../stores/chatStore'
import { useWorkspaceStore } from '../stores/workspaceStore'

export default function Dashboard() {
  const { agents, fetchAgents } = useAgentStore()
  const { conversations, fetchConversations } = useChatStore()
  const { workspaces, fetchWorkspaces } = useWorkspaceStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetchAgents({ limit: 5 }),
      fetchConversations({ limit: 5 }),
      fetchWorkspaces({ limit: 5 }),
    ]).then(() => setIsLoading(false))
  }, [fetchAgents, fetchConversations, fetchWorkspaces])

  const stats = [
    {
      name: 'Agentes',
      value: agents.length,
      icon: Bot,
      color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
      href: '/agents',
    },
    {
      name: 'Conversas',
      value: conversations.length,
      icon: MessageSquare,
      color: 'text-green-500 bg-green-50 dark:bg-green-900/20',
      href: '/chat',
    },
    {
      name: 'Workspaces',
      value: workspaces.length,
      icon: FolderKanban,
      color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/20',
      href: '/workspaces',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Bem-vindo à sua plataforma de agentes de IA
          </p>
        </div>
        <Link to="/agents/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Novo Agente
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <Link key={stat.name} to={stat.href}>
            <Card className="hover:border-primary-300 dark:hover:border-primary-700 transition-colors">
              <CardContent className="flex items-center p-6">
                <div className={`p-3 rounded-lg ${stat.color}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent agents */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Agentes Recentes</CardTitle>
          <Link to="/agents" className="text-sm text-primary-500 hover:text-primary-600">
            Ver todos
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : agents.length === 0 ? (
            <div className="text-center py-8">
              <Bot className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">
                Nenhum agente criado ainda
              </p>
              <Link to="/agents/new">
                <Button variant="outline" className="mt-4">
                  Criar primeiro agente
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {agents.slice(0, 5).map((agent) => (
                <Link
                  key={agent.id}
                  to={`/agents/${agent.id}`}
                  className="flex items-center p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
                    <span className="text-lg">{agent.icon || '🤖'}</span>
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {agent.title}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {agent.category || 'Sem categoria'}
                    </p>
                  </div>
                  <div className="text-sm text-slate-400">
                    {agent.usage_count || 0} usos
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent conversations */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Conversas Recentes</CardTitle>
          <Link to="/chat" className="text-sm text-primary-500 hover:text-primary-600">
            Ver todas
          </Link>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-slate-100 dark:bg-slate-700 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">
                Nenhuma conversa ainda
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {conversations.slice(0, 5).map((conv) => (
                <Link
                  key={conv.id}
                  to={`/chat/${conv.id}`}
                  className="flex items-center p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-green-500" />
                  </div>
                  <div className="ml-3 flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {conv.title || 'Conversa sem título'}
                    </p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">
                      {conv.last_message || 'Sem mensagens'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
