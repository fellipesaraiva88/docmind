import { useState, useEffect } from 'react'
import { Bell, Mail, MessageSquare, Shield, CheckCircle, Loader2 } from 'lucide-react'
import { settingsService } from '../../services/settings.service'

export default function NotificationSettings() {
  const [preferences, setPreferences] = useState({
    email: {
      agentUpdates: true,
      chatMessages: true,
      securityAlerts: true,
      weeklyDigest: false,
      marketing: false,
    },
    push: {
      agentUpdates: true,
      chatMessages: true,
      securityAlerts: true,
    },
    inApp: {
      agentUpdates: true,
      chatMessages: true,
      securityAlerts: true,
      workspaceInvites: true,
    },
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    try {
      const data = await settingsService.getNotificationPreferences()
      if (data.preferences) {
        setPreferences(data.preferences)
      }
    } catch (err) {
      console.error('Failed to load preferences:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = (category, key) => {
    setPreferences((prev) => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: !prev[category][key],
      },
    }))
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      await settingsService.updateNotificationPreferences(preferences)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Erro ao salvar preferências')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    )
  }

  const notificationGroups = [
    {
      title: 'Notificações por Email',
      icon: Mail,
      category: 'email',
      items: [
        { key: 'agentUpdates', label: 'Atualizações de Agentes', description: 'Novidades e mudanças nos seus agentes' },
        { key: 'chatMessages', label: 'Mensagens de Chat', description: 'Novas mensagens em conversas' },
        { key: 'securityAlerts', label: 'Alertas de Segurança', description: 'Atividades suspeitas na conta' },
        { key: 'weeklyDigest', label: 'Resumo Semanal', description: 'Relatório de atividades da semana' },
        { key: 'marketing', label: 'Marketing e Novidades', description: 'Novos recursos e atualizações' },
      ],
    },
    {
      title: 'Notificações Push',
      icon: Bell,
      category: 'push',
      items: [
        { key: 'agentUpdates', label: 'Atualizações de Agentes', description: 'Novidades e mudanças nos seus agentes' },
        { key: 'chatMessages', label: 'Mensagens de Chat', description: 'Novas mensagens em conversas' },
        { key: 'securityAlerts', label: 'Alertas de Segurança', description: 'Atividades suspeitas na conta' },
      ],
    },
    {
      title: 'Notificações no App',
      icon: MessageSquare,
      category: 'inApp',
      items: [
        { key: 'agentUpdates', label: 'Atualizações de Agentes', description: 'Novidades e mudanças nos seus agentes' },
        { key: 'chatMessages', label: 'Mensagens de Chat', description: 'Novas mensagens em conversas' },
        { key: 'securityAlerts', label: 'Alertas de Segurança', description: 'Atividades suspeitas na conta' },
        { key: 'workspaceInvites', label: 'Convites de Workspace', description: 'Convites para colaborar em workspaces' },
      ],
    },
  ]

  return (
    <div className="space-y-6">
      {/* Success Message */}
      {success && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 px-4 py-3 rounded-lg flex items-center">
          <CheckCircle className="h-5 w-5 mr-2" />
          Preferências salvas com sucesso!
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Notification Groups */}
      {notificationGroups.map((group) => {
        const Icon = group.icon
        return (
          <div
            key={group.category}
            className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
                <Icon className="h-5 w-5 mr-2" />
                {group.title}
              </h2>

              <div className="space-y-4">
                {group.items.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between py-3 border-b border-gray-200 dark:border-gray-700 last:border-0"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {item.label}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {item.description}
                      </p>
                    </div>
                    <button
                      onClick={() => handleToggle(group.category, item.key)}
                      className={`
                        relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                        ${
                          preferences[group.category][item.key]
                            ? 'bg-primary-600'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }
                      `}
                    >
                      <span
                        className={`
                          inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                          ${preferences[group.category][item.key] ? 'translate-x-6' : 'translate-x-1'}
                        `}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      })}

      {/* Security Notice */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
          <div className="text-sm text-blue-600 dark:text-blue-400">
            <p className="font-medium mb-1">Nota sobre Segurança</p>
            <p>
              Recomendamos manter os alertas de segurança sempre ativos para proteger sua conta
              contra atividades suspeitas.
            </p>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
              Salvando...
            </>
          ) : (
            <>
              <CheckCircle className="h-5 w-5 mr-2" />
              Salvar Preferências
            </>
          )}
        </button>
      </div>
    </div>
  )
}
