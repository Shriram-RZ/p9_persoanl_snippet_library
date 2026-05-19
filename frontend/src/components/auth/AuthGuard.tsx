import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { authApi } from '@/api/auth'

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { token, isAuthenticated, setUser, logout } = useAuthStore()
  const navigate = useNavigate()

  const { isLoading, isError } = useQuery({
    queryKey: ['me'],
    queryFn: authApi.me,
    enabled: !!token,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

  useEffect(() => {
    if (!token) {
      navigate('/login')
    }
  }, [token, navigate])

  useEffect(() => {
    if (isError) logout()
  }, [isError, logout])

  if (!token) return null
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-accent animate-spin" style={{ animationDuration: '1s' }} />
          <p className="text-sm text-muted-foreground">Loading SnipStack...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
