import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, FolderOpen, Trash2, Pin, Edit3, Check, X } from 'lucide-react'
import { foldersApi } from '@/api/folders'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/utils/cn'
import type { Folder } from '@/types'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6']

export default function Folders() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const { data: folders = [], isLoading } = useQuery({ queryKey: ['folders'], queryFn: foldersApi.list })

  const createMutation = useMutation({
    mutationFn: () => foldersApi.create({ name, color }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] })
      toast('Folder created!')
      setCreating(false)
      setName('')
    },
    onError: () => toast('Failed to create folder', 'error'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Record<string, unknown> }) => foldersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['folders'] })
      toast('Updated!')
      setEditingId(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => foldersApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['folders'] }); toast('Folder deleted', 'error') },
  })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-semibold text-lg">Folders</h1>
          <p className="text-xs text-muted-foreground">{folders.length} folders</p>
        </div>
        <Button onClick={() => setCreating(true)} size="sm" className="gap-2">
          <Plus className="h-3.5 w-3.5" />
          New Folder
        </Button>
      </div>

      {/* Create form */}
      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-xl p-4 mb-4"
          >
            <h3 className="text-sm font-medium mb-3">New Folder</h3>
            <div className="flex items-center gap-3">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Folder name..."
                className="flex-1"
                autoFocus
                onKeyDown={(e) => { if (e.key === 'Enter') createMutation.mutate() }}
              />
              <div className="flex gap-1.5">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={cn('h-5 w-5 rounded-full transition-transform', color === c && 'scale-125 ring-2 ring-white/50')}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <Button size="sm" onClick={() => createMutation.mutate()} disabled={!name.trim()}>
                <Check className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => { setCreating(false); setName('') }}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Folders grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-secondary/30 animate-pulse" />)}
        </div>
      ) : folders.length === 0 ? (
        <div className="text-center py-20">
          <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">No folders yet. Create one to organize your snippets.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {folders.map((folder, i) => (
            <motion.div
              key={folder.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -2 }}
              className="glass rounded-xl p-4 cursor-pointer group hover:border-primary/30 transition-all"
              onClick={() => navigate(`/snippets?folder=${folder.id}`)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg" style={{ backgroundColor: `${folder.color}20` }}>
                  <FolderOpen className="h-5 w-5" style={{ color: folder.color }} />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => { e.stopPropagation(); updateMutation.mutate({ id: folder.id, data: { is_pinned: !folder.is_pinned } }) }}
                    className="p-1 rounded hover:bg-secondary transition-colors"
                  >
                    <Pin className={cn('h-3.5 w-3.5', folder.is_pinned ? 'text-primary' : 'text-muted-foreground')} />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingId(folder.id); setEditName(folder.name) }}
                    className="p-1 rounded hover:bg-secondary transition-colors"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); if (confirm('Delete folder?')) deleteMutation.mutate(folder.id) }}
                    className="p-1 rounded hover:bg-destructive/10 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>
              </div>
              {editingId === folder.id ? (
                <div onClick={(e) => e.stopPropagation()} className="flex gap-2">
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="h-7 text-xs"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') updateMutation.mutate({ id: folder.id, data: { name: editName } })
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                  />
                  <Button size="icon-sm" onClick={() => updateMutation.mutate({ id: folder.id, data: { name: editName } })}>
                    <Check className="h-3 w-3" />
                  </Button>
                </div>
              ) : (
                <h3 className="font-medium text-sm">{folder.name}</h3>
              )}
              <p className="text-xs text-muted-foreground mt-1">{folder.snippet_count} snippets</p>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
