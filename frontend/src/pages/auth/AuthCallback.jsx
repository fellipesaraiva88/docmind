import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { Spinner } from '../../components/ui/Loader'

export default function AuthCallback() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { setTokens, checkAuth } = useAuthStore()

  useEffect(() => {
    const token = searchParams.get('token')
    const refreshToken = searchParams.get('refreshToken')

    if (token && refreshToken) {
      setTokens(token, refreshToken)
      checkAuth().then(() => {
        navigate('/')
      })
    } else {
      navigate('/login')
    }
  }, [searchParams, setTokens, checkAuth, navigate])

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
      <div className="text-center">
        <Spinner size="lg" />
        <p className="mt-4 text-slate-500 dark:text-slate-400">
          Autenticando...
        </p>
      </div>
    </div>
  )
}
