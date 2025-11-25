import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Loader2 } from 'lucide-react'
import { useAgentStore } from '../../stores/agentStore'
import { useWorkspaceStore } from '../../stores/workspaceStore'
import { Button } from '../../components/ui/Button'
import { Input, Textarea } from '../../components/ui/Input'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { toast } from '../../components/ui/Toast'
import { PageLoader } from '../../components/ui/Loader'

const categories = [
  'Marketing',
  'Vendas',
  'Suporte',
  'Técnico',
  'Criativo',
  'Educação',
  'Finanças',
  'RH',
  'Outro',
]

const models = [
  { value: 'gpt-4', label: 'GPT-4' },
  { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo' },
]

export default function AgentEdit() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentAgent, isLoading, fetchAgent, updateAgent } = useAgentStore()
  const { workspaces, fetchWorkspaces } = useWorkspaceStore()
  const [isSaving, setIsSaving] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: '🤖',
    category: '',
    workspaceId: '',
    systemPrompt: '',
    model: 'gpt-4',
    temperature: 0.7,
    maxTokens: 2048,
    isPublic: false,
  })

  useEffect(() => {
    fetchAgent(id)
    fetchWorkspaces()
  }, [id, fetchAgent, fetchWorkspaces])

  useEffect(() => {
    if (currentAgent) {
      setFormData({
        title: currentAgent.title || '',
        description: currentAgent.description || '',
        icon: currentAgent.icon || '🤖',
        category: currentAgent.category || '',
        workspaceId: currentAgent.workspace_id || '',
        systemPrompt: currentAgent.system_prompt || '',
        model: currentAgent.model || 'gpt-4',
        temperature: currentAgent.temperature || 0.7,
        maxTokens: currentAgent.max_tokens || 2048,
        isPublic: currentAgent.is_public || false,
      })
    }
  }, [currentAgent])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      await updateAgent(id, formData)
      toast.success('Agente atualizado com sucesso!')
      navigate(`/agents/${id}`)
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Erro ao atualizar agente')
    }

    setIsSaving(false)
  }

  if (isLoading || !currentAgent) {
    return <PageLoader />
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center space-x-4">
        <Link to={`/agents/${id}`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Editar Agente</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Nome do Agente"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Ex: Assistente de Marketing"
                required
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Workspace
                </label>
                <select
                  name="workspaceId"
                  value={formData.workspaceId}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  required
                >
                  <option value="">Selecione um workspace</option>
                  {workspaces.map((ws) => (
                    <option key={ws.id} value={ws.id}>
                      {ws.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Textarea
              label="Descrição"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Descreva o que este agente faz..."
              rows={3}
            />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Categoria
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  <option value="">Selecione uma categoria</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <Input
                label="Ícone (emoji)"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                placeholder="🤖"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Personalidade</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              label="System Prompt"
              name="systemPrompt"
              value={formData.systemPrompt}
              onChange={handleChange}
              placeholder="Defina a personalidade e comportamento do agente..."
              rows={6}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configurações do Modelo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Modelo
                </label>
                <select
                  name="model"
                  value={formData.model}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                >
                  {models.map((model) => (
                    <option key={model.value} value={model.value}>
                      {model.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Temperatura ({formData.temperature})
                </label>
                <input
                  type="range"
                  name="temperature"
                  min="0"
                  max="2"
                  step="0.1"
                  value={formData.temperature}
                  onChange={handleChange}
                  className="w-full"
                />
              </div>
              <Input
                label="Max Tokens"
                name="maxTokens"
                type="number"
                value={formData.maxTokens}
                onChange={handleChange}
                min="100"
                max="4096"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isPublic"
                name="isPublic"
                checked={formData.isPublic}
                onChange={handleChange}
                className="h-4 w-4 text-primary-600 rounded border-slate-300"
              />
              <label htmlFor="isPublic" className="ml-2 text-sm text-slate-700 dark:text-slate-300">
                Tornar agente público (visível para todos)
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end space-x-4">
          <Link to={`/agents/${id}`}>
            <Button variant="outline">Cancelar</Button>
          </Link>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Salvando...
              </>
            ) : (
              'Salvar Alterações'
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
