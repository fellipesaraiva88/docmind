import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Bot } from 'lucide-react'
import { useAgentStore } from '../../stores/agentStore'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardContent } from '../../components/ui/Card'
import { PageLoader } from '../../components/ui/Loader'

export default function AgentsList() {
  const { agents, isLoading, fetchAgents } = useAgentStore()
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchAgents()
  }, [fetchAgents])

  const filteredAgents = agents.filter(
    (agent) =>
      agent.title.toLowerCase().includes(search.toLowerCase()) ||
      agent.description?.toLowerCase().includes(search.toLowerCase())
  )

  if (isLoading) {
    return <PageLoader />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Agentes
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            Gerencie seus agentes de IA
          </p>
        </div>
        <Link to="/agents/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Novo Agente
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <Input
          type="text"
          placeholder="Buscar agentes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Agents grid */}
      {filteredAgents.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bot className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              {search ? 'Nenhum agente encontrado' : 'Nenhum agente criado'}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-4">
              {search
                ? 'Tente buscar com outros termos'
                : 'Crie seu primeiro agente de IA para começar'}
            </p>
            {!search && (
              <Link to="/agents/new">
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Criar Agente
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <Link key={agent.id} to={`/agents/${agent.id}`}>
              <Card className="h-full hover:border-primary-300 dark:hover:border-primary-700 transition-colors">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
                      <span className="text-2xl">{agent.icon || '🤖'}</span>
                    </div>
                    {agent.is_public && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full">
                        Público
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
                    {agent.title}
                  </h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">
                    {agent.description || 'Sem descrição'}
                  </p>
                  <div className="flex items-center justify-between text-sm text-slate-400">
                    <span>{agent.category || 'Sem categoria'}</span>
                    <span>{agent.usage_count || 0} usos</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
