import { useState } from 'react'
import { User, Shield, Bell, Palette, Building2 } from 'lucide-react'
import { useAuthStore } from '../../stores/authStore'
import ProfileSettings from './ProfileSettings'
import SecuritySettings from './SecuritySettings'
import NotificationSettings from './NotificationSettings'
import AppearanceSettings from './AppearanceSettings'
import WhitelabelConfig from './WhitelabelConfig'

const tabs = [
  { id: 'profile', label: 'Perfil', icon: User, component: ProfileSettings },
  { id: 'security', label: 'Segurança', icon: Shield, component: SecuritySettings },
  { id: 'notifications', label: 'Notificações', icon: Bell, component: NotificationSettings },
  { id: 'appearance', label: 'Aparência', icon: Palette, component: AppearanceSettings },
]

const adminTabs = [
  { id: 'whitelabel', label: 'Whitelabel', icon: Building2, component: WhitelabelConfig },
]

export default function Settings() {
  const { user } = useAuthStore()
  const [activeTab, setActiveTab] = useState('profile')

  const isAdmin = user?.roles?.includes('admin')
  const allTabs = isAdmin ? [...tabs, ...adminTabs] : tabs

  const ActiveComponent = allTabs.find((tab) => tab.id === activeTab)?.component

  return (
    <div className="h-full flex flex-col">
      <div className="flex-none border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configurações</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Gerencie suas preferências e configurações da conta
          </p>
        </div>

        {/* Tabs */}
        <div className="px-6">
          <nav className="flex space-x-8 -mb-px">
            {allTabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm
                    ${
                      isActive
                        ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                    }
                  `}
                >
                  <Icon className="mr-2 h-5 w-5" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-900">
        <div className="max-w-4xl mx-auto p-6">
          {ActiveComponent && <ActiveComponent />}
        </div>
      </div>
    </div>
  )
}
