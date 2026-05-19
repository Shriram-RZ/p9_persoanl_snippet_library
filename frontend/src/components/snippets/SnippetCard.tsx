import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Star, StarOff, Copy, Trash2, Archive, Pin, MoreHorizontal,
  Eye, GitBranch, Clock,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatRelative, copyToClipboard } from '@/utils/format'
import { LANGUAGE_COLORS } from '@/types'
import type { Snippet } from '@/types'
import { snippetsApi } from '@/api/snippets'
import { useToast } from '@/components/ui/toast'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'

interface SnippetCardProps {
  snippet: Snippet
  index?: number
}

export function SnippetCard({ snippet, index = 0 }: SnippetCardProps) {
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [menuOpen, setMenuOpen] = useState(false)

  const langColor = LANGUAGE_COLORS[snippet.language] || '#6b7280'

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['snippets'] })
    queryClient.invalidateQueries({ queryKey: ['dashboard'] })
  }

  const toggleFavorite = useMutation({
    mutationFn: () => snippetsApi.update(snippet.id, { is_favorite: !snippet.is_favorite }),
    onSuccess: () => { invalidate(); toast(snippet.is_favorite ? 'Removed from favorites' : 'Added to favorites') },
  })

  const archiveMutation = useMutation({
    mutationFn: () => snippetsApi.update(snippet.id, { is_archived: !snippet.is_archived }),
    onSuccess: () => { invalidate(); toast(snippet.is_archived ? 'Restored from archive' : 'Archived') },
  })

  const deleteMutation = useMutation({
    mutationFn: () => snippetsApi.delete(snippet.id),
    onSuccess: () => { invalidate(); toast('Snippet deleted', 'error') },
  })

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await copyToClipboard(snippet.content)
    await snippetsApi.recordCopy(snippet.id)
    toast('Copied to clipboard!')
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (confirm('Delete this snippet?')) deleteMutation.mutate()
  }

  const preview = snippet.content.split('\n').slice(0, 4).join('\n')

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 400, damping: 30 }}
      whileHover={{ y: -2 }}
      onClick={() => navigate(`/snippets/${snippet.id}`)}
      className={cn(
        'group relative cursor-pointer rounded-xl glass border border-border/50 p-4 transition-all duration-200',
        'hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5',
        snippet.is_archived && 'opacity-60',
      )}
    >
      {/* Language indicator */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-2.5 w-2.5 rounded-full shrink-0 mt-0.5" style={{ backgroundColor: langColor }} />
          <h3 className="font-medium text-sm truncate">{snippet.title}</h3>
          {snippet.is_pinned && <Pin className="h-3 w-3 text-primary shrink-0" />}
        </div>

        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); toggleFavorite.mutate() }}
            className="p-1.5 rounded-md hover:bg-secondary transition-colors"
          >
            {snippet.is_favorite
              ? <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500" />
              : <Star className="h-3.5 w-3.5 text-muted-foreground" />}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleCopy}
            className="p-1.5 rounded-md hover:bg-secondary transition-colors"
          >
            <Copy className="h-3.5 w-3.5 text-muted-foreground" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={(e) => { e.stopPropagation(); archiveMutation.mutate() }}
            className="p-1.5 rounded-md hover:bg-secondary transition-colors"
          >
            <Archive className="h-3.5 w-3.5 text-muted-foreground" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={handleDelete}
            className="p-1.5 rounded-md hover:bg-destructive/10 hover:text-destructive transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
          </motion.button>
        </div>
      </div>

      {/* Description */}
      {snippet.description && (
        <p className="text-xs text-muted-foreground mb-2 line-clamp-1">{snippet.description}</p>
      )}

      {/* Code preview */}
      <div className="rounded-md bg-background/50 border border-border/30 p-2.5 mb-3 overflow-hidden">
        <pre className="text-xs font-mono text-muted-foreground line-clamp-3 leading-relaxed">{preview}</pre>
      </div>

      {/* Tags */}
      {snippet.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {snippet.tags.slice(0, 3).map((tag) => (
            <span
              key={tag.id}
              className="inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium"
              style={{ backgroundColor: `${tag.color}20`, color: tag.color }}
            >
              {tag.name}
            </span>
          ))}
          {snippet.tags.length > 3 && (
            <span className="text-xs text-muted-foreground">+{snippet.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatRelative(snippet.updated_at)}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {snippet.view_count}
          </span>
        </div>
        <span
          className="text-xs font-mono px-1.5 py-0.5 rounded"
          style={{ backgroundColor: `${langColor}15`, color: langColor }}
        >
          {snippet.language}
        </span>
      </div>
    </motion.div>
  )
}
