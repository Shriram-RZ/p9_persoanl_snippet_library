import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query'
import { Save, X, Plus, Hash } from 'lucide-react'
import MonacoEditor from '@monaco-editor/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/toast'
import { snippetsApi } from '@/api/snippets'
import { tagsApi } from '@/api/tags'
import { foldersApi } from '@/api/folders'
import { LANGUAGES } from '@/types'
import type { Snippet } from '@/types'
import { cn } from '@/utils/cn'
import { useUIStore } from '@/store/uiStore'

interface SnippetFormProps {
  snippet?: Snippet
  onClose?: () => void
}

export function SnippetForm({ snippet, onClose }: SnippetFormProps) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { toast } = useToast()
  const { theme } = useUIStore()

  const [title, setTitle] = useState(snippet?.title ?? '')
  const [description, setDescription] = useState(snippet?.description ?? '')
  const [content, setContent] = useState(snippet?.content ?? '')
  const [language, setLanguage] = useState(snippet?.language ?? 'plaintext')
  const [folderId, setFolderId] = useState(snippet?.folder_id ?? '')
  const [selectedTags, setSelectedTags] = useState<string[]>(snippet?.tags.map((t) => t.id) ?? [])
  const [isFavorite, setIsFavorite] = useState(snippet?.is_favorite ?? false)
  const [isPinned, setIsPinned] = useState(snippet?.is_pinned ?? false)

  const { data: tags = [] } = useQuery({ queryKey: ['tags'], queryFn: tagsApi.list })
  const { data: folders = [] } = useQuery({ queryKey: ['folders'], queryFn: foldersApi.list })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['snippets'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }

  const createMutation = useMutation({
    mutationFn: () => snippetsApi.create({ title, description, content, language, folder_id: folderId || null, tag_ids: selectedTags, is_favorite: isFavorite, is_pinned: isPinned }),
    onSuccess: (s) => {
      invalidate()
      toast('Snippet created!')
      navigate(`/snippets/${s.id}`)
    },
    onError: () => toast('Failed to create snippet', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: () => snippetsApi.update(snippet!.id, { title, description, content, language, folder_id: folderId || null, tag_ids: selectedTags, is_favorite: isFavorite, is_pinned: isPinned }),
    onSuccess: () => { invalidate(); toast('Saved!') },
    onError: () => toast('Failed to save', 'error'),
  })

  const handleSave = () => {
    if (!title.trim()) { toast('Title is required', 'error'); return }
    if (snippet) { updateMutation.mutate() } else { createMutation.mutate() }
  }

  const toggleTag = (tagId: string) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    )
  }

  const editorTheme = theme === 'dark' ? 'vs-dark' : 'light'

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/50">
        <div className="flex-1 mr-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Snippet title..."
            className="text-lg font-medium bg-transparent border-0 px-0 h-auto text-foreground placeholder:text-muted-foreground/50 focus-visible:ring-0"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFavorite((v) => !v)}
            className={cn(isFavorite && 'text-yellow-500')}
          >
            ★
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPinned((v) => !v)}
            className={cn(isPinned && 'text-primary')}
          >
            📌
          </Button>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={createMutation.isPending || updateMutation.isPending}
            size="sm"
            className="gap-2"
          >
            <Save className="h-3.5 w-3.5" />
            {createMutation.isPending || updateMutation.isPending ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Metadata bar */}
      <div className="flex items-center gap-3 px-6 py-2 border-b border-border/50 flex-wrap">
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-40 h-7 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang} className="text-xs">{lang}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={folderId || 'none'} onValueChange={(v) => setFolderId(v === 'none' ? '' : v)}>
          <SelectTrigger className="w-40 h-7 text-xs">
            <SelectValue placeholder="No folder" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none" className="text-xs">No folder</SelectItem>
            {folders.map((f) => (
              <SelectItem key={f.id} value={f.id} className="text-xs">{f.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Tags */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => toggleTag(tag.id)}
              className={cn(
                'inline-flex items-center rounded px-2 py-0.5 text-xs font-medium transition-all',
                selectedTags.includes(tag.id)
                  ? 'opacity-100'
                  : 'opacity-40 hover:opacity-70',
              )}
              style={{
                backgroundColor: selectedTags.includes(tag.id) ? `${tag.color}25` : 'transparent',
                color: tag.color,
                border: `1px solid ${tag.color}40`,
              }}
            >
              {tag.name}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div className="px-6 py-2 border-b border-border/50">
        <Input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Add a description..."
          className="bg-transparent border-0 px-0 h-7 text-sm text-muted-foreground placeholder:text-muted-foreground/40 focus-visible:ring-0"
        />
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden">
        <MonacoEditor
          height="100%"
          language={language === 'plaintext' ? 'plaintext' : language}
          value={content}
          onChange={(v) => setContent(v ?? '')}
          theme={editorTheme}
          options={{
            fontSize: 13,
            fontFamily: 'JetBrains Mono, Fira Code, monospace',
            fontLigatures: true,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            padding: { top: 16, bottom: 16 },
            smoothScrolling: true,
            cursorBlinking: 'phase',
            cursorSmoothCaretAnimation: 'on',
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  )
}
