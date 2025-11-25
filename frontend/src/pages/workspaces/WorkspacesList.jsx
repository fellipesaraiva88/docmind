import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Search, Loader2 } from 'lucide-react'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { Button } from '../../components/ui/Button'
import { WorkspaceCard } from '../../components/workspace/WorkspaceCard'

export default function WorkspacesList() {
  const navigate = useNavigate()
  const { workspaces, isLoading, fetchWorkspaces } = useWorkspaceStore()
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    fetchWorkspaces()
  }, [fetchWorkspaces])

  const filteredWorkspaces = workspaces.filter((workspace) =>
    workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workspace.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Workspaces
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Gerencie seus espaços de trabalho e colabore com sua equipe
          </p>
        </div>

        {/* Search and Create */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar workspaces..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <Button
            onClick={() => navigate('/workspaces/create')}
            className="w-full sm:w-auto"
          >
            <Plus className="h-5 w-5 mr-2" />
            Criar Workspace
          </Button>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
          </div>
        )}

        {/* Empty State */}
        {!isLoading && workspaces.length === 0 && (
          <div className="text-center py-12">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 mb-4">
              <Plus className="h-8 w-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Nenhum workspace encontrado
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Comece criando seu primeiro workspace
            </p>
            <Button onClick={() => navigate('/workspaces/create')}>
              <Plus className="h-5 w-5 mr-2" />
              Criar Workspace
            </Button>
          </div>
        )}

        {/* Workspaces Grid */}
        {!isLoading && filteredWorkspaces.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredWorkspaces.map((workspace) => (
              <WorkspaceCard
                key={workspace.id}
                workspace={workspace}
                onClick={() => navigate(`/workspaces/${workspace.id}`)}
              />
            ))}
          </div>
        )}

        {/* No Search Results */}
        {!isLoading && workspaces.length > 0 && filteredWorkspaces.length === 0 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 dark:text-white mb-2">
              Nenhum resultado encontrado
            </h3>
            <p className="text-slate-600 dark:text-slate-400">
              Tente buscar com outros termos
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
