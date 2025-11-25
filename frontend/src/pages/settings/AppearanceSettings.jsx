import { useState, useEffect } from 'react'
import { Sun, Moon, Monitor, Palette, Type, Layout, CheckCircle, Loader2 } from 'lucide-react'
import { useThemeStore } from '../../stores/themeStore'
import { settingsService } from '../../services/settings.service'

export default function AppearanceSettings() {
  const { isDark, setTheme } = useThemeStore()
  const [preferences, setPreferences] = useState({
    theme: 'system',
    accentColor: 'blue',
    fontSize: 'medium',
    sidebarPosition: 'left',
    compactMode: false,
    animations: true,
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
      const data = await settingsService.getAppearancePreferences()
      if (data.preferences) {
        setPreferences(data.preferences)
      }
    } catch (err) {
      console.error('Failed to load preferences:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleThemeChange = (theme) => {
    setPreferences((prev) => ({ ...prev, theme }))
    if (theme === 'dark') {
      setTheme(true)
    } else if (theme === 'light') {
      setTheme(false)
    } else {
      // System theme
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setTheme(systemDark)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setError(null)
    setSuccess(false)

    try {
      await settingsService.updateAppearancePreferences(preferences)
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

  const themeOptions = [
    { value: 'light', label: 'Claro', icon: Sun },
    { value: 'dark', label: 'Escuro', icon: Moon },
    { value: 'system', label: 'Sistema', icon: Monitor },
  ]

  const accentColors = [
    { value: 'blue', label: 'Azul', color: 'bg-blue-600' },
    { value: 'purple', label: 'Roxo', color: 'bg-purple-600' },
    { value: 'green', label: 'Verde', color: 'bg-green-600' },
    { value: 'orange', label: 'Laranja', color: 'bg-orange-600' },
    { value: 'pink', label: 'Rosa', color: 'bg-pink-600' },
    { value: 'red', label: 'Vermelho', color: 'bg-red-600' },
  ]

  const fontSizes = [
    { value: 'small', label: 'Pequeno' },
    { value: 'medium', label: 'Médio' },
    { value: 'large', label: 'Grande' },
  ]

  const sidebarPositions = [
    { value: 'left', label: 'Esquerda' },
    { value: 'right', label: 'Direita' },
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

      {/* Theme Selection */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Palette className="h-5 w-5 mr-2" />
            Tema
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {themeOptions.map((option) => {
              const Icon = option.icon
              const isSelected = preferences.theme === option.value
              return (
                <button
                  key={option.value}
                  onClick={() => handleThemeChange(option.value)}
                  className={`
                    p-4 rounded-lg border-2 transition-all
                    ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }
                  `}
                >
                  <Icon
                    className={`h-8 w-8 mx-auto mb-2 ${
                      isSelected ? 'text-primary-600' : 'text-gray-400'
                    }`}
                  />
                  <p
                    className={`text-sm font-medium ${
                      isSelected ? 'text-primary-600' : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {option.label}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Accent Color */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Palette className="h-5 w-5 mr-2" />
            Cor de Destaque
          </h2>

          <div className="grid grid-cols-6 gap-3">
            {accentColors.map((color) => {
              const isSelected = preferences.accentColor === color.value
              return (
                <button
                  key={color.value}
                  onClick={() => setPreferences((prev) => ({ ...prev, accentColor: color.value }))}
                  className="flex flex-col items-center"
                >
                  <div
                    className={`
                      w-12 h-12 rounded-full ${color.color} mb-2 relative
                      ${isSelected ? 'ring-4 ring-offset-2 ring-primary-600' : ''}
                    `}
                  >
                    {isSelected && (
                      <CheckCircle className="absolute inset-0 m-auto h-6 w-6 text-white" />
                    )}
                  </div>
                  <span className="text-xs text-gray-600 dark:text-gray-400">{color.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Font Size */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Type className="h-5 w-5 mr-2" />
            Tamanho da Fonte
          </h2>

          <div className="grid grid-cols-3 gap-4">
            {fontSizes.map((size) => {
              const isSelected = preferences.fontSize === size.value
              return (
                <button
                  key={size.value}
                  onClick={() => setPreferences((prev) => ({ ...prev, fontSize: size.value }))}
                  className={`
                    p-4 rounded-lg border-2 transition-all
                    ${
                      isSelected
                        ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }
                  `}
                >
                  <p
                    className={`font-medium ${
                      isSelected ? 'text-primary-600' : 'text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {size.label}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Layout Options */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
            <Layout className="h-5 w-5 mr-2" />
            Layout
          </h2>

          <div className="space-y-4">
            {/* Sidebar Position */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Posição da Barra Lateral
              </label>
              <div className="grid grid-cols-2 gap-4">
                {sidebarPositions.map((position) => {
                  const isSelected = preferences.sidebarPosition === position.value
                  return (
                    <button
                      key={position.value}
                      onClick={() =>
                        setPreferences((prev) => ({ ...prev, sidebarPosition: position.value }))
                      }
                      className={`
                        p-3 rounded-lg border-2 transition-all
                        ${
                          isSelected
                            ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }
                      `}
                    >
                      <p
                        className={`text-sm font-medium ${
                          isSelected ? 'text-primary-600' : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {position.label}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Compact Mode */}
            <div className="flex items-center justify-between py-3 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Modo Compacto</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Reduz o espaçamento entre elementos
                </p>
              </div>
              <button
                onClick={() =>
                  setPreferences((prev) => ({ ...prev, compactMode: !prev.compactMode }))
                }
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  ${
                    preferences.compactMode
                      ? 'bg-primary-600'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${preferences.compactMode ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>

            {/* Animations */}
            <div className="flex items-center justify-between py-3 border-t border-gray-200 dark:border-gray-700">
              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Animações</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Habilita transições e animações na interface
                </p>
              </div>
              <button
                onClick={() =>
                  setPreferences((prev) => ({ ...prev, animations: !prev.animations }))
                }
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  ${
                    preferences.animations
                      ? 'bg-primary-600'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${preferences.animations ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>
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
