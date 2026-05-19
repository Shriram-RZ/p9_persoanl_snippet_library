import { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Search, Code2, Star, Plus, FolderOpen, Tag, Archive,
  LayoutDashboard, Settings, Download, ArrowRight, Hash,
} from 'lucide-react'
import { useUIStore } from '@/store/uiStore'
import { snippetsApi } from '@/api/snippets'
import { cn } from '@/utils/cn'
import { LANGUAGE_COLORS } from '@/types'

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const navigate = useNavigate()

  const { data: results } = useQuery({
    queryKey: ['search', query],
    queryFn: () => snippetsApi.search(query, { page_size: 5 }),
    enabled: query.length > 1,
  })

  const close = useCallback(() => {
    setCommandPaletteOpen(false)
    setQuery('')
    setSelected(0)
  }, [setCommandPaletteOpen])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(!commandPaletteOpen)
      }
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [commandPaletteOpen, setCommandPaletteOpen, close])

  const staticCommands = [
    { icon: Plus, label: 'New Snippet', action: () => { navigate('/snippets/new'); close() }, shortcut: 'N' },
    { icon: LayoutDashboard, label: 'Go to Dashboard', action: () => { navigate('/'); close() } },
    { icon: Code2, label: 'All Snippets', action: () => { navigate('/snippets'); close() } },
    { icon: Star, label: 'Favorites', action: () => { navigate('/snippets?favorite=true'); close() } },
    { icon: FolderOpen, label: 'Folders', action: () => { navigate('/folders'); close() } },
    { icon: Archive, label: 'Archive', action: () => { navigate('/snippets?archived=true'); close() } },
    { icon: Download, label: 'Export Snippets', action: () => { navigate('/export'); close() } },
    { icon: Settings, label: 'Settings', action: () => { navigate('/settings'); close() } },
  ]

  const filteredCommands = query
    ? staticCommands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()))
    : staticCommands

  const snippetItems = results?.snippets || []
  const totalItems = filteredCommands.length + snippetItems.length

  useEffect(() => {
    if (selected >= totalItems) setSelected(Math.max(0, totalItems - 1))
  }, [selected, totalItems])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelected((s) => Math.min(s + 1, totalItems - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelected((s) => Math.max(s - 1, 0))
    } else if (e.key === 'Enter') {
      if (selected < filteredCommands.length) {
        filteredCommands[selected].action()
      } else {
        const snippet = snippetItems[selected - filteredCommands.length]
        if (snippet) {
          navigate(`/snippets/${snippet.id}`)
          close()
        }
      }
    }
  }

  return (
    <AnimatePresence>
      {commandPaletteOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
            className="fixed inset-0 z-50 bg-background/70 backdrop-blur-md"
          />
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="w-full max-w-lg glass-strong rounded-xl shadow-2xl overflow-hidden"
              onKeyDown={handleKeyDown}
            >
              {/* Search input */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border/50">
                <Search className="h-4 w-4 text-muted-foreground shrink-0" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setSelected(0) }}
                  placeholder="Search snippets or run command..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
                <kbd className="text-xs text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">ESC</kbd>
              </div>

              {/* Results */}
              <div className="max-h-[400px] overflow-y-auto no-scrollbar p-2">
                {/* Snippets from search */}
                {snippetItems.length > 0 && (
                  <div className="mb-2">
                    <p className="px-3 py-1 text-xs text-muted-foreground font-medium uppercase tracking-wider">Snippets</p>
                    {snippetItems.map((snippet, i) => {
                      const idx = filteredCommands.length + i
                      return (
                        <button
                          key={snippet.id}
                          onClick={() => { navigate(`/snippets/${snippet.id}`); close() }}
                          className={cn(
                            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                            selected === idx ? 'bg-primary/10 text-primary' : 'hover:bg-secondary',
                          )}
                        >
                          <div
                            className="h-2 w-2 rounded-full shrink-0"
                            style={{ backgroundColor: LANGUAGE_COLORS[snippet.language] || '#6b7280' }}
                          />
                          <span className="flex-1 text-left truncate">{snippet.title}</span>
                          <span className="text-xs text-muted-foreground font-mono">{snippet.language}</span>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                      )
                    })}
                  </div>
                )}

                {/* Commands */}
                {filteredCommands.length > 0 && (
                  <div>
                    {query && <p className="px-3 py-1 text-xs text-muted-foreground font-medium uppercase tracking-wider">Commands</p>}
                    {filteredCommands.map((cmd, i) => (
                      <button
                        key={cmd.label}
                        onClick={cmd.action}
                        className={cn(
                          'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                          selected === i ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary',
                        )}
                      >
                        <cmd.icon className="h-4 w-4 shrink-0" />
                        <span className="flex-1 text-left">{cmd.label}</span>
                        {cmd.shortcut && (
                          <kbd className="text-xs bg-secondary px-1.5 py-0.5 rounded opacity-60">{cmd.shortcut}</kbd>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {query && filteredCommands.length === 0 && snippetItems.length === 0 && (
                  <div className="py-8 text-center text-sm text-muted-foreground">
                    No results for "{query}"
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-border/50 px-4 py-2 flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><kbd className="bg-secondary px-1.5 py-0.5 rounded">↑↓</kbd> Navigate</span>
                <span className="flex items-center gap-1"><kbd className="bg-secondary px-1.5 py-0.5 rounded">↵</kbd> Open</span>
                <span className="flex items-center gap-1"><kbd className="bg-secondary px-1.5 py-0.5 rounded">ESC</kbd> Close</span>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
