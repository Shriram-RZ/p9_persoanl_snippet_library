import api from './client'
import type { Folder } from '@/types'

export const foldersApi = {
  list: () => api.get<Folder[]>('/folders').then((r) => r.data),
  create: (data: Record<string, unknown>) => api.post<Folder>('/folders', data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.patch<Folder>(`/folders/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/folders/${id}`),
}
