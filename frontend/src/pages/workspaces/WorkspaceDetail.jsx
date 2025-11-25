import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Settings,
  Users,
  Bot,
  LayoutDashboard,
  MoreVertical,
  Trash2,
  Edit,
  Loader2,
} from 'lucide-react'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { Button } from '../../components/ui/Button'
import { MembersList } from '../../components/workspace/MembersList'

const TABS = [
  { id: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
  { id: 'members', label: 'Membros', icon: Users },
  { id: 'agents', label: 'Agentes', icon: Bot },
  { id: 'settings', label: 'Configurações', icon: Settings },
]

export default function WorkspaceDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentWorkspace, isLoading, fetchWorkspace, deleteWorkspace, updateWorkspace } =
    useWorkspaceStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [showMenu, setShowMenu] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', description: '' })

  useEffect(() => {
    fetchWorkspace(id)
  }, [id, fetchWorkspace])

  useEffect(() => {
    if (currentWorkspace) {
      setEditForm({
        name: currentWorkspace.name,
        description: currentWorkspace.description || '',
      })
    }
  }, [currentWorkspace])

  const handleDelete = async () => {
    if (window.confirm('Tem certeza que deseja excluir este workspace?')) {
      try {
        await deleteWorkspace(id)
        navigate('/workspaces')
      } catch (error) {
        alert('Erro ao excluir workspace')
      }
    }
  }

  const handleUpdate = async (e) => {
    e.preventDefault()
    try {
      await updateWorkspace(id, editForm)
      setIsEditing(false)
    } catch (error) {
      alert('Erro ao atualizar workspace')
    }
  }

  if (isLoading || !currentWorkspace) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/workspaces')}
            className="inline-flex items-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Voltar para workspaces
          </button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              {isEditing ? (
                <form onSubmit={handleUpdate} className="space-y-4 max-w-2xl">
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="w-full px-4 py-2 text-2xl font-bold border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    required
                  />
                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    rows={3}
                    placeholder="Descrição do workspace..."
                  />
                  <div className="flex gap-2">
                    <Button type="submit">Salvar</Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
                    {currentWorkspace.name}
                  </h1>
                  {currentWorkspace.description && (
                    <p className="text-slate-600 dark:text-slate-400">
                      {currentWorkspace.description}
                    </p>
                  )}
                </>
              )}
            </div>

            {!isEditing && (
              <div className="relative">
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <MoreVertical className="h-5 w-5" />
                </button>

                {showMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 py-1 z-10">
                    <button
                      onClick={() => {
                        setIsEditing(true)
                        setShowMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Editar
                    </button>
                    <button
                      onClick={() => {
                        handleDelete()
                        setShowMenu(false)
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Excluir
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-700 mb-8">
          <div className="flex space-x-8">
            {TABS.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex items-center px-1 py-4 border-b-2 font-medium text-sm transition-colors
                    ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                    }
                  `}
                >
                  <Icon className="h-5 w-5 mr-2" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                  Informações Gerais
                </h2>
                <dl className="space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Criado em
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900 dark:text-white">
                      {new Date(currentWorkspace.createdAt).toLocaleDateString('pt-BR')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-slate-500 dark:text-slate-400">
                      Proprietário
                    </dt>
                    <dd className="mt-1 text-sm text-slate-900 dark:text-white">
                      {currentWorkspace.owner?.name || 'N/A'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'members' && <MembersList workspaceId={id} />}

          {activeTab === 'agents' && (
            <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Agentes
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Gerenciamento de agentes em desenvolvimento...
              </p>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Configurações
              </h2>
              <p className="text-slate-600 dark:text-slate-400">
                Configurações do workspace em desenvolvimento...
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
