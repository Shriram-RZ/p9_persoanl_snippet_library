export interface User {
  id: string
  username: string
  email: string
  full_name?: string
  bio?: string
  avatar_url?: string
  theme: string
  created_at: string
}

export interface Tag {
  id: string
  name: string
  color: string
  owner_id: string
  created_at: string
  snippet_count: number
}

export interface Folder {
  id: string
  name: string
  description?: string
  icon: string
  color: string
  is_pinned: boolean
  parent_id?: string
  owner_id: string
  snippet_count: number
  created_at: string
}

export interface Snippet {
  id: string
  title: string
  description?: string
  content: string
  language: string
  is_favorite: boolean
  is_pinned: boolean
  is_archived: boolean
  is_public: boolean
  view_count: number
  copy_count: number
  folder_id?: string
  owner_id: string
  tags: Tag[]
  created_at: string
  updated_at: string
}

export interface SnippetVersion {
  id: string
  snippet_id: string
  content: string
  title: string
  description?: string
  version_number: number
  change_note?: string
  created_at: string
}

export interface Collection {
  id: string
  name: string
  description?: string
  icon: string
  color: string
  is_pinned: boolean
  owner_id: string
  snippet_count: number
  created_at: string
}

export interface SnippetListResponse {
  snippets: Snippet[]
  total: number
  page: number
  page_size: number
  has_more: boolean
}

export interface DashboardStats {
  total_snippets: number
  total_favorites: number
  total_folders: number
  total_tags: number
  languages: { language: string; count: number }[]
}

export interface DashboardResponse {
  stats: DashboardStats
  recent_snippets: Snippet[]
  pinned_snippets: Snippet[]
  favorite_snippets: Snippet[]
}

export type Theme = 'dark' | 'light' | 'dracula' | 'nord'

export const LANGUAGES = [
  'plaintext', 'javascript', 'typescript', 'python', 'rust', 'go',
  'java', 'cpp', 'c', 'csharp', 'php', 'ruby', 'swift', 'kotlin',
  'sql', 'bash', 'shell', 'html', 'css', 'scss', 'json', 'yaml',
  'toml', 'markdown', 'dockerfile', 'graphql', 'regex',
] as const

export type Language = typeof LANGUAGES[number]

export const LANGUAGE_COLORS: Record<string, string> = {
  javascript: '#f7df1e',
  typescript: '#3178c6',
  python: '#3776ab',
  rust: '#ce412b',
  go: '#00add8',
  java: '#007396',
  cpp: '#00599c',
  c: '#a8b9cc',
  csharp: '#68217a',
  php: '#777bb4',
  ruby: '#cc342d',
  swift: '#f05138',
  kotlin: '#7f52ff',
  sql: '#336791',
  bash: '#4eaa25',
  shell: '#4eaa25',
  html: '#e34f26',
  css: '#1572b6',
  scss: '#cc6699',
  json: '#292929',
  yaml: '#cb171e',
  markdown: '#083fa1',
  dockerfile: '#2496ed',
  graphql: '#e10098',
  plaintext: '#6b7280',
}
