import api from './client'
import type { User } from '@/types'

interface Token { access_token: string; token_type: string }

export const authApi = {
  login: (email: string, password: string) =>
    api.post<Token>('/auth/login', { email, password }).then((r) => r.data),

  register: (username: string, email: string, password: string, full_name?: string) =>
    api.post<Token>('/auth/register', { username, email, password, full_name }).then((r) => r.data),

  me: () =>
    api.get<User>('/auth/me').then((r) => r.data),
}
