import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Tag, Trash2, Hash, Check, X } from 'lucide-react'
import { tagsApi } from '@/api/tags'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/utils/cn'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#f97316', '#84cc16']

export default function Tags() {
  const navigate = useNavigate()
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])

  const { data: tags = [], isLoading } = useQuery({ queryKey: ['tags'], queryFn: tagsApi.list })

  const createMutation = useMutation({
    mutationFn: () => tagsApi.create({ name, color }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tags'] })
      toast('Tag created!')
      setCreating(false)
      setName('')
    },
    onError: (err: any) => toast(err?.response?.data?.detail || 'Failed to create tag', 'error'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tagsApi.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['tags'] }); toast('Tag deleted', 'error') },
  })

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-semibold text-lg">Tags</h1>
          <p className="text-xs text-muted-foreground">{tags.length} tags</p>
        </div>
        <Button onClick={() => setCreating(true)} size="sm" className="gap-2">
          <Plus className="h-3.5 w-3.5" />
          New Tag
        </Button>
      </div>

      <AnimatePresence>
        {creating && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-xl p-4 mb-4"
          >
            <h3 className="text-sm font-medium mb-3">New Tag</h3>
            <div className="flex items-center gap-3">
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tag name..."
                className="flex-1"
                autoFocus
                onKeyDown={(e) => { if (e.key === 'Enter') createMutation.mutate() }}
              />
              <div className="flex gap-1.5 flex-wrap">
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

      {isLoading ? (
        <div className="flex flex-wrap gap-3">
          {[...Array(8)].map((_, i) => <div key={i} className="h-10 w-24 rounded-full bg-secondary/30 animate-pulse" />)}
        </div>
      ) : tags.length === 0 ? (
        <div className="text-center py-20">
          <Hash className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-sm">No tags yet. Create one to categorize your snippets.</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {tags.map((tag, i) => (
            <motion.div
              key={tag.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              whileHover={{ scale: 1.05 }}
              className="group flex items-center gap-2.5 px-4 py-2 rounded-full cursor-pointer transition-all"
              style={{
                backgroundColor: `${tag.color}15`,
                border: `1px solid ${tag.color}30`,
                color: tag.color,
              }}
              onClick={() => navigate(`/snippets?tag=${tag.id}`)}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: tag.color }} />
              <span className="text-sm font-medium">{tag.name}</span>
              <span className="text-xs opacity-60">{tag.snippet_count}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm(`Delete tag "${tag.name}"?`)) deleteMutation.mutate(tag.id)
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity ml-1 hover:opacity-80"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
