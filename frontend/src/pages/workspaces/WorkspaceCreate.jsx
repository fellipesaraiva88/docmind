import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { Button } from '../../components/ui/Button'

export default function WorkspaceCreate() {
  const navigate = useNavigate()
  const { createWorkspace } = useWorkspaceStore()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const workspace = await createWorkspace(formData)
      navigate(`/workspaces/${workspace.id}`)
    } catch (error) {
      alert('Erro ao criar workspace. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/workspaces')}
            className="inline-flex items-center text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Voltar para workspaces
          </button>

          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Criar Novo Workspace
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Crie um espaço de trabalho para organizar seus projetos e colaborar com sua equipe
          </p>
        </div>

        {/* Form */}
        <div className="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
              >
                Nome do Workspace <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Equipe de Marketing"
              />
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Um nome descritivo para identificar seu workspace
              </p>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2"
              >
                Descrição
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Descreva o propósito deste workspace..."
              />
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Opcional: Adicione uma descrição para ajudar os membros a entender o propósito
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
              <Button type="submit" loading={isLoading} disabled={isLoading}>
                Criar Workspace
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/workspaces')}
                disabled={isLoading}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </div>

        {/* Tips */}
        <div className="mt-6 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
          <h3 className="text-sm font-medium text-primary-900 dark:text-primary-100 mb-2">
            Dicas para criar um workspace
          </h3>
          <ul className="space-y-1 text-sm text-primary-800 dark:text-primary-200">
            <li>• Use nomes claros e descritivos para facilitar a identificação</li>
            <li>• Organize projetos relacionados no mesmo workspace</li>
            <li>• Convide membros da equipe após criar o workspace</li>
            <li>• Configure permissões adequadas para cada membro</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
