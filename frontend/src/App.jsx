import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './stores/authStore'
import { useThemeStore } from './stores/themeStore'
import { useEffect } from 'react'

// Layout
import MainLayout from './components/layout/MainLayout'

// Auth Pages
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import ForgotPassword from './pages/auth/ForgotPassword'
import AuthCallback from './pages/auth/AuthCallback'

// Main Pages
import Dashboard from './pages/Dashboard'
import AgentsList from './pages/agents/AgentsList'
import AgentDetail from './pages/agents/AgentDetail'
import AgentCreate from './pages/agents/AgentCreate'
import AgentEdit from './pages/agents/AgentEdit'
import ChatPage from './pages/chat/ChatPage'
import WorkspacesList from './pages/workspaces/WorkspacesList'
import WorkspaceDetail from './pages/workspaces/WorkspaceDetail'
import WorkspaceCreate from './pages/workspaces/WorkspaceCreate'
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import TenantManagement from './pages/admin/TenantManagement'
import SystemLogs from './pages/admin/SystemLogs'
import Settings from './pages/settings/Settings'
import WhitelabelConfig from './pages/settings/WhitelabelConfig'

// Protected Route wrapper
function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return children
}

// Admin Route wrapper
function AdminRoute({ children }) {
  const { user } = useAuthStore()

  if (!user?.roles?.includes('admin')) {
    return <Navigate to="/" replace />
  }

  return children
}

function App() {
  const { isDark } = useThemeStore()
  const { checkAuth } = useAuthStore()

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [isDark])

  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/auth/callback" element={<AuthCallback />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="agents" element={<AgentsList />} />
          <Route path="agents/new" element={<AgentCreate />} />
          <Route path="agents/:id" element={<AgentDetail />} />
          <Route path="agents/:id/edit" element={<AgentEdit />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="chat/:conversationId" element={<ChatPage />} />
          <Route path="workspaces" element={<WorkspacesList />} />
          <Route path="workspaces/new" element={<WorkspaceCreate />} />
          <Route path="workspaces/:id" element={<WorkspaceDetail />} />
          <Route path="settings" element={<Settings />} />
          <Route path="settings/whitelabel" element={<WhitelabelConfig />} />

          {/* Admin routes */}
          <Route
            path="admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="admin/users"
            element={
              <AdminRoute>
                <UserManagement />
              </AdminRoute>
            }
          />
          <Route
            path="admin/tenants"
            element={
              <AdminRoute>
                <TenantManagement />
              </AdminRoute>
            }
          />
          <Route
            path="admin/logs"
            element={
              <AdminRoute>
                <SystemLogs />
              </AdminRoute>
            }
          />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
