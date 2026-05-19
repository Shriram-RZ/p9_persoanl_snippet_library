import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthGuard } from '@/components/auth/AuthGuard'
import { ToastProvider } from '@/components/ui/toast'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { authApi } from '@/api/auth'

import Login from '@/pages/Login'
import Register from '@/pages/Register'
import Dashboard from '@/pages/Dashboard'
import Snippets from '@/pages/Snippets'
import SnippetDetail from '@/pages/SnippetDetail'
import NewSnippet from '@/pages/NewSnippet'
import Folders from '@/pages/Folders'
import Tags from '@/pages/Tags'
import Export from '@/pages/Export'
import Settings from '@/pages/Settings'

function AppInner() {
  const { token, setUser } = useAuthStore()
  const { theme } = useUIStore()

  useEffect(() => {
    document.documentElement.className = theme
  }, [theme])

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: authApi.me,
    enabled: !!token,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (user) setUser(user)
  }, [user, setUser])

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/*"
        element={
          <AuthGuard>
            <AppLayout>
              <Routes>
                <Route index element={<Dashboard />} />
                <Route path="snippets" element={<Snippets />} />
                <Route path="snippets/new" element={<NewSnippet />} />
                <Route path="snippets/:id" element={<SnippetDetail />} />
                <Route path="folders" element={<Folders />} />
                <Route path="tags" element={<Tags />} />
                <Route path="export" element={<Export />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </AppLayout>
          </AuthGuard>
        }
      />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppInner />
      </ToastProvider>
    </BrowserRouter>
  )
}
