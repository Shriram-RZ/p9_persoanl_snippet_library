import api from './client'
import type { Snippet, SnippetListResponse, SnippetVersion } from '@/types'

export const snippetsApi = {
  list: (params?: Record<string, unknown>) =>
    api.get<SnippetListResponse>('/snippets', { params }).then((r) => r.data),

  get: (id: string) =>
    api.get<Snippet>(`/snippets/${id}`).then((r) => r.data),

  create: (data: Record<string, unknown>) =>
    api.post<Snippet>('/snippets', data).then((r) => r.data),

  update: (id: string, data: Record<string, unknown>) =>
    api.patch<Snippet>(`/snippets/${id}`, data).then((r) => r.data),

  delete: (id: string) =>
    api.delete(`/snippets/${id}`),

  duplicate: (id: string, title?: string) =>
    api.post<Snippet>(`/snippets/${id}/duplicate`, { title }).then((r) => r.data),

  recordCopy: (id: string) =>
    api.post<Snippet>(`/snippets/${id}/copy`).then((r) => r.data),

  getVersions: (id: string) =>
    api.get<SnippetVersion[]>(`/snippets/${id}/versions`).then((r) => r.data),

  search: (q: string, params?: Record<string, unknown>) =>
    api.get<SnippetListResponse>('/search', { params: { q, ...params } }).then((r) => r.data),
}
