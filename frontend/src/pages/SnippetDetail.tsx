import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, Copy, Edit3, Trash2, Star, Pin, Archive,
  GitBranch, Share2, Download, Clock, Eye, Check,
} from 'lucide-react'
import { snippetsApi } from '@/api/snippets'
import { SnippetForm } from '@/components/snippets/SnippetForm'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { copyToClipboard, formatRelative, formatDate } from '@/utils/format'
import { LANGUAGE_COLORS } from '@/types'
import { cn } from '@/utils/cn'
import MonacoEditor from '@monaco-editor/react'
import { useUIStore } from '@/store/uiStore'

export default function SnippetDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const { theme } = useUIStore()
  const [editing, setEditing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showVersions, setShowVersions] = useState(false)

  const { data: snippet, isLoading } = useQuery({
    queryKey: ['snippet', id],
    queryFn: () => snippetsApi.get(id!),
    enabled: !!id,
  })

  const { data: versions = [] } = useQuery({
    queryKey: ['versions', id],
    queryFn: () => snippetsApi.getVersions(id!),
    enabled: !!id && showVersions,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['snippet', id] })
    queryClient.invalidateQueries({ queryKey: ['snippets'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }

  const toggleFavorite = useMutation({
    mutationFn: () => snippetsApi.update(id!, { is_favorite: !snippet?.is_favorite }),
    onSuccess: () => { invalidate(); toast(snippet?.is_favorite ? 'Removed from favorites' : '⭐ Added to favorites') },
  })

  const togglePin = useMutation({
    mutationFn: () => snippetsApi.update(id!, { is_pinned: !snippet?.is_pinned }),
    onSuccess: () => { invalidate(); toast(snippet?.is_pinned ? 'Unpinned' : '📌 Pinned') },
  })

  const archiveMutation = useMutation({
    mutationFn: () => snippetsApi.update(id!, { is_archived: !snippet?.is_archived }),
    onSuccess: () => { invalidate(); toast(snippet?.is_archived ? 'Restored' : 'Archived') },
  })

  const deleteMutation = useMutation({
    mutationFn: () => snippetsApi.delete(id!),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['snippets'] }); navigate('/snippets'); toast('Deleted', 'error') },
  })

  const handleCopy = async () => {
    if (!snippet) return
    await copyToClipboard(snippet.content)
    await snippetsApi.recordCopy(id!)
    setCopied(true)
    toast('Copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!snippet) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Snippet not found</p>
        <Button onClick={() => navigate('/snippets')} variant="outline" size="sm">Back to Snippets</Button>
      </div>
    )
  }

  if (editing) {
    return (
      <div className="flex flex-col h-full">
        <SnippetForm snippet={snippet} onClose={() => { setEditing(false); invalidate() }} />
      </div>
    )
  }

  const langColor = LANGUAGE_COLORS[snippet.language] || '#6b7280'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full"
    >
      {/* Header */}
      <div className="flex items-start justify-between px-6 py-4 border-b border-border/50 sticky top-0 z-10 bg-background/80 backdrop-blur-lg">
        <div className="flex items-start gap-4 min-w-0">
          <Button variant="ghost" size="icon-sm" onClick={() => navigate(-1)} className="mt-0.5 shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: langColor }} />
              <h1 className="font-semibold text-lg leading-tight">{snippet.title}</h1>
              {snippet.is_pinned && <span className="text-sm">📌</span>}
              {snippet.is_favorite && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
            </div>
            {snippet.description && (
              <p className="text-sm text-muted-foreground">{snippet.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-4">
          <Button variant="ghost" size="icon-sm" onClick={() => toggleFavorite.mutate()}>
            <Star className={cn('h-4 w-4', snippet.is_favorite && 'fill-yellow-500 text-yellow-500')} />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => togglePin.mutate()}>
            <Pin className={cn('h-4 w-4', snippet.is_pinned && 'text-primary')} />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setShowVersions((v) => !v)}>
            <GitBranch className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => archiveMutation.mutate()}>
            <Archive className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => setEditing(true)}>
            <Edit3 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => { if (confirm('Delete?')) deleteMutation.mutate() }}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex items-center gap-4 px-6 py-2.5 border-b border-border/50 flex-wrap">
        <span
          className="text-xs font-mono px-2 py-0.5 rounded"
          style={{ backgroundColor: `${langColor}15`, color: langColor }}
        >
          {snippet.language}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3 w-3" />
          Updated {formatRelative(snippet.updated_at)}
        </span>
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Eye className="h-3 w-3" />
          {snippet.view_count} views
        </span>
        <span className="text-xs text-muted-foreground">
          {snippet.copy_count} copies
        </span>
        {snippet.tags.map((tag) => (
          <span
            key={tag.id}
            className="inline-flex items-center rounded px-2 py-0.5 text-xs font-medium"
            style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
          >
            {tag.name}
          </span>
        ))}
      </div>

      {/* Version history panel */}
      {showVersions && versions.length > 0 && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="border-b border-border/50 px-6 py-3"
        >
          <p className="text-xs font-medium text-muted-foreground mb-2">Version History</p>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {versions.map((v) => (
              <div key={v.id} className="shrink-0 glass rounded-lg px-3 py-2 text-xs">
                <p className="font-medium">v{v.version_number}</p>
                <p className="text-muted-foreground">{formatRelative(v.created_at)}</p>
                {v.change_note && <p className="text-muted-foreground/60">{v.change_note}</p>}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Monaco Editor (read-only view) */}
      <div className="flex-1 overflow-hidden">
        <MonacoEditor
          height="100%"
          language={snippet.language === 'plaintext' ? 'plaintext' : snippet.language}
          value={snippet.content}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          options={{
            readOnly: true,
            fontSize: 13,
            fontFamily: 'JetBrains Mono, Fira Code, monospace',
            fontLigatures: true,
            minimap: { enabled: true },
            scrollBeyondLastLine: false,
            lineNumbers: 'on',
            renderLineHighlight: 'all',
            padding: { top: 16, bottom: 16 },
            smoothScrolling: true,
            wordWrap: 'on',
            automaticLayout: true,
          }}
        />
      </div>
    </motion.div>
  )
}
