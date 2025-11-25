import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Edit,
  Trash2,
  MessageSquare,
  BookOpen,
  Settings,
  BarChart,
} from 'lucide-react'
import { useAgentStore } from '../../stores/agentStore'
import { useChatStore } from '../../stores/chatStore'
import { Button } from '../../components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card'
import { PageLoader } from '../../components/ui/Loader'
import { Modal, ModalContent } from '../../components/ui/Modal'
import { toast } from '../../components/ui/Toast'

export default function AgentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { currentAgent, knowledge, isLoading, fetchAgent, fetchKnowledge, deleteAgent } = useAgentStore()
  const { createConversation } = useChatStore()
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    fetchAgent(id)
    fetchKnowledge(id)
  }, [id, fetchAgent, fetchKnowledge])

  const handleStartChat = async () => {
    try {
      const conversation = await createConversation(id)
      navigate(`/chat/${conversation.id}`)
    } catch (error) {
      toast.error('Erro ao iniciar conversa')
    }
  }

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await deleteAgent(id)
      toast.success('Agente deletado com sucesso')
      navigate('/agents')
    } catch (error) {
      toast.error('Erro ao deletar agente')
    }
    setIsDeleting(false)
  }

  if (isLoading || !currentAgent) {
    return <PageLoader />
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link to="/agents">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/20 flex items-center justify-center">
              <span className="text-2xl">{currentAgent.icon || '🤖'}</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {currentAgent.title}
              </h1>
              <p className="text-slate-500 dark:text-slate-400">
                {currentAgent.category || 'Sem categoria'}
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={handleStartChat}>
            <MessageSquare className="w-4 h-4 mr-2" />
            Iniciar Chat
          </Button>
          <Link to={`/agents/${id}/edit`}>
            <Button variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>
          </Link>
          <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sobre o Agente</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 dark:text-slate-300">
                {currentAgent.description || 'Sem descrição'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>System Prompt</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900 p-4 rounded-lg">
                {currentAgent.system_prompt || 'Nenhum system prompt definido'}
              </pre>
            </CardContent>
          </Card>

          {/* Knowledge Base */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center">
                <BookOpen className="w-5 h-5 mr-2" />
                Base de Conhecimento
              </CardTitle>
              <span className="text-sm text-slate-500">
                {knowledge.length} fonte(s)
              </span>
            </CardHeader>
            <CardContent>
              {knowledge.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-center py-4">
                  Nenhuma fonte de conhecimento adicionada
                </p>
              ) : (
                <div className="space-y-2">
                  {knowledge.map((source) => (
                    <div
                      key={source.id}
                      className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900 rounded-lg"
                    >
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {source.source_name}
                        </p>
                        <p className="text-sm text-slate-500">
                          {source.source_type} • {source.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="w-5 h-5 mr-2" />
                Configurações
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Modelo</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {currentAgent.model}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Temperatura</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {currentAgent.temperature}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Max Tokens</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {currentAgent.max_tokens}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Público</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {currentAgent.is_public ? 'Sim' : 'Não'}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart className="w-5 h-5 mr-2" />
                Métricas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Total de Usos</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {currentAgent.usage_count || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mensagens</span>
                <span className="font-medium text-slate-900 dark:text-white">
                  {currentAgent.message_count || 0}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Modal */}
      <Modal open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <ModalContent title="Deletar Agente">
          <p className="text-slate-600 dark:text-slate-300 mb-6">
            Tem certeza que deseja deletar este agente? Esta ação não pode ser desfeita.
          </p>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowDeleteModal(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDelete} loading={isDeleting}>
              Deletar
            </Button>
          </div>
        </ModalContent>
      </Modal>
    </div>
  )
}
