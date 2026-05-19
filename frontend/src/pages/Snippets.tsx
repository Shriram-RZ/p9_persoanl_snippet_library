import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Plus, Search, Filter, Grid3X3, List, SlidersHorizontal,
  Code2, ChevronDown,
} from 'lucide-react'
import { snippetsApi } from '@/api/snippets'
import { foldersApi } from '@/api/folders'
import { tagsApi } from '@/api/tags'
import { SnippetCard } from '@/components/snippets/SnippetCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { LANGUAGES, LANGUAGE_COLORS } from '@/types'
import { cn } from '@/utils/cn'
import { useUIStore } from '@/store/uiStore'

export default function Snippets() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [language, setLanguage] = useState(searchParams.get('language') || '')
  const [page, setPage] = useState(1)

  const isFavorite = searchParams.get('favorite') === 'true' || undefined
  const isArchived = searchParams.get('archived') === 'true' || undefined
  const folderId = searchParams.get('folder') || undefined
  const tagId = searchParams.get('tag') || undefined

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const queryParams = {
    page,
    page_size: 18,
    language: language || undefined,
    folder_id: folderId,
    tag_id: tagId,
    is_favorite: isFavorite,
    is_archived: isArchived,
  }

  const { data, isLoading, isFetching } = useQuery({
    queryKey: debouncedQuery
      ? ['search', debouncedQuery, page]
      : ['snippets', queryParams],
    queryFn: debouncedQuery
      ? () => snippetsApi.search(debouncedQuery, { page, page_size: 18 })
      : () => snippetsApi.list(queryParams),
  })

  const { data: folders = [] } = useQuery({ queryKey: ['folders'], queryFn: foldersApi.list })
  const { data: tags = [] } = useQuery({ queryKey: ['tags'], queryFn: tagsApi.list })

  const title = isArchived ? 'Archive' : isFavorite ? 'Favorites' : folderId
    ? folders.find((f) => f.id === folderId)?.name || 'Folder'
    : tagId
    ? tags.find((t) => t.id === tagId)?.name || 'Tag'
    : 'All Snippets'

  const snippets = data?.snippets || []
  const total = data?.total || 0

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 sticky top-0 z-10 bg-background/80 backdrop-blur-lg">
        <div>
          <h1 className="font-semibold">{title}</h1>
          <p className="text-xs text-muted-foreground">{total} snippets</p>
        </div>
        <Button onClick={() => navigate('/snippets/new')} size="sm" className="gap-2">
          <Plus className="h-3.5 w-3.5" />
          New
        </Button>
      </div>

      {/* Filters bar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-border/50 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setPage(1) }}
            placeholder="Search snippets..."
            className="pl-9 h-8 text-xs"
          />
        </div>

        <Select value={language || 'all'} onValueChange={(v) => { setLanguage(v === 'all' ? '' : v); setPage(1) }}>
          <SelectTrigger className="w-36 h-8 text-xs">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-xs">All Languages</SelectItem>
            {LANGUAGES.map((lang) => (
              <SelectItem key={lang} value={lang} className="text-xs">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: LANGUAGE_COLORS[lang] }} />
                  {lang}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center border border-border rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode('grid')}
            className={cn('p-1.5 transition-colors', viewMode === 'grid' ? 'bg-secondary' : 'hover:bg-secondary/50')}
          >
            <Grid3X3 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn('p-1.5 transition-colors', viewMode === 'list' ? 'bg-secondary' : 'hover:bg-secondary/50')}
          >
            <List className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoading ? (
          <div className={cn(
            'grid gap-4',
            viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'
          )}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 rounded-xl bg-secondary/30 animate-pulse" />
            ))}
          </div>
        ) : snippets.length > 0 ? (
          <motion.div
            layout
            className={cn(
              'grid gap-4',
              viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 max-w-2xl',
            )}
          >
            <AnimatePresence mode="popLayout">
              {snippets.map((snippet, i) => (
                <SnippetCard key={snippet.id} snippet={snippet} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-4">
              <Code2 className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-sm mb-1">
              {debouncedQuery ? `No results for "${debouncedQuery}"` : 'No snippets yet'}
            </h3>
            <p className="text-muted-foreground text-xs mb-4">
              {debouncedQuery ? 'Try different search terms' : 'Create your first snippet to get started'}
            </p>
            {!debouncedQuery && (
              <Button onClick={() => navigate('/snippets/new')} size="sm" className="gap-2">
                <Plus className="h-3.5 w-3.5" />
                Create Snippet
              </Button>
            )}
          </div>
        )}

        {/* Pagination */}
        {total > 18 && (
          <div className="flex items-center justify-center gap-2 mt-6 pb-4">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground px-2">
              Page {page} of {Math.ceil(total / 18)}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={!data?.has_more}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
