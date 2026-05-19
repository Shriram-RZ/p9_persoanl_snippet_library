import api from './client'
import type { Tag } from '@/types'

export const tagsApi = {
  list: () => api.get<Tag[]>('/tags').then((r) => r.data),
  create: (data: { name: string; color: string }) => api.post<Tag>('/tags', data).then((r) => r.data),
  update: (id: string, data: Record<string, unknown>) => api.patch<Tag>(`/tags/${id}`, data).then((r) => r.data),
  delete: (id: string) => api.delete(`/tags/${id}`),
}
