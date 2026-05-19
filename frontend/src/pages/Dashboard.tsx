import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Code2, Star, FolderOpen, Tag, Plus, TrendingUp,
  Zap, Clock, ArrowRight, Hash,
} from 'lucide-react'
import { dashboardApi } from '@/api/dashboard'
import { useAuthStore } from '@/store/authStore'
import { SnippetCard } from '@/components/snippets/SnippetCard'
import { Button } from '@/components/ui/button'
import { LANGUAGE_COLORS } from '@/types'
import { cn } from '@/utils/cn'

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 400, damping: 30 } },
}

function StatCard({ icon: Icon, label, value, color, onClick }: {
  icon: React.ElementType; label: string; value: number; color: string; onClick?: () => void
}) {
  return (
    <motion.div
      variants={item}
      whileHover={{ y: -3 }}
      onClick={onClick}
      className="glass rounded-xl p-4 cursor-pointer hover:border-primary/30 transition-all duration-200 group"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={cn('p-2 rounded-lg', color)}>
          <Icon className="h-4 w-4 text-white" />
        </div>
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <p className="text-2xl font-bold">{value.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
    </motion.div>
  )
}

export default function Dashboard() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { data, isLoading } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.get })

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
  }

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-32 rounded-xl bg-secondary/30 animate-pulse" />
        ))}
      </div>
    )
  }

  const stats = data?.stats

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-6 max-w-7xl mx-auto space-y-8"
    >
      {/* Header */}
      <motion.div variants={item} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            {greeting()}, <span className="text-gradient">{user?.username ?? 'Developer'}</span> 👋
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Here's your code knowledge base at a glance</p>
        </div>
        <Button onClick={() => navigate('/snippets/new')} className="gap-2 shadow-lg shadow-primary/20">
          <Plus className="h-4 w-4" />
          New Snippet
        </Button>
      </motion.div>

      {/* Stats */}
      <motion.div variants={container} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Code2} label="Total Snippets" value={stats?.total_snippets ?? 0} color="bg-primary" onClick={() => navigate('/snippets')} />
        <StatCard icon={Star} label="Favorites" value={stats?.total_favorites ?? 0} color="bg-yellow-500" onClick={() => navigate('/snippets?favorite=true')} />
        <StatCard icon={FolderOpen} label="Folders" value={stats?.total_folders ?? 0} color="bg-accent" onClick={() => navigate('/folders')} />
        <StatCard icon={Tag} label="Tags" value={stats?.total_tags ?? 0} color="bg-emerald-500" onClick={() => navigate('/tags')} />
      </motion.div>

      {/* Language distribution */}
      {stats?.languages && stats.languages.length > 0 && (
        <motion.div variants={item} className="glass rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="font-semibold text-sm">Languages</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {stats.languages.map((lang, i) => {
              const color = LANGUAGE_COLORS[lang.language] || '#6b7280'
              const maxCount = stats.languages[0]?.count || 1
              const width = Math.max(10, (lang.count / maxCount) * 100)
              return (
                <motion.div
                  key={lang.language}
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => navigate(`/snippets?language=${lang.language}`)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-secondary transition-colors"
                  style={{ backgroundColor: `${color}10` }}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-xs font-mono" style={{ color }}>{lang.language}</span>
                  <span className="text-xs text-muted-foreground">{lang.count}</span>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      )}

      {/* Pinned snippets */}
      {data?.pinned_snippets && data.pinned_snippets.length > 0 && (
        <motion.div variants={item}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h2 className="font-semibold text-sm">Pinned</h2>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.pinned_snippets.map((s, i) => (
              <SnippetCard key={s.id} snippet={s} index={i} />
            ))}
          </div>
        </motion.div>
      )}

      {/* Recent snippets */}
      <motion.div variants={item}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h2 className="font-semibold text-sm">Recent</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/snippets')} className="text-muted-foreground text-xs gap-1">
            View all <ArrowRight className="h-3 w-3" />
          </Button>
        </div>
        {data?.recent_snippets && data.recent_snippets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.recent_snippets.map((s, i) => (
              <SnippetCard key={s.id} snippet={s} index={i} />
            ))}
          </div>
        ) : (
          <motion.div
            variants={item}
            className="glass rounded-xl p-12 text-center"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                <Code2 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Start building your library</h3>
                <p className="text-muted-foreground text-sm mt-1">Create your first snippet and organize your code knowledge</p>
              </div>
              <Button onClick={() => navigate('/snippets/new')} className="gap-2 mt-2">
                <Plus className="h-4 w-4" />
                Create first snippet
              </Button>
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Favorites */}
      {data?.favorite_snippets && data.favorite_snippets.length > 0 && (
        <motion.div variants={item}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
              <h2 className="font-semibold text-sm">Favorites</h2>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/snippets?favorite=true')} className="text-muted-foreground text-xs gap-1">
              View all <ArrowRight className="h-3 w-3" />
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.favorite_snippets.map((s, i) => (
              <SnippetCard key={s.id} snippet={s} index={i} />
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}
