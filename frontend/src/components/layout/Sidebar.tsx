import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  LayoutDashboard, Code2, Star, Archive, FolderOpen, Tag, Search,
  Plus, Settings, ChevronRight, Hash, PanelLeftClose, PanelLeft,
  Layers, Command, Download, LogOut,
} from 'lucide-react'
import { cn } from '@/utils/cn'
import { useUIStore } from '@/store/uiStore'
import { useAuthStore } from '@/store/authStore'
import { foldersApi } from '@/api/folders'
import { tagsApi } from '@/api/tags'
import { Button } from '@/components/ui/button'

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
  { icon: Code2, label: 'All Snippets', path: '/snippets' },
  { icon: Star, label: 'Favorites', path: '/snippets?favorite=true' },
  { icon: Archive, label: 'Archive', path: '/snippets?archived=true' },
]

export function Sidebar() {
  const { sidebarOpen, toggleSidebar, setCommandPaletteOpen, setActiveFolder, setActiveTag } = useUIStore()
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const { pathname, search } = useLocation()

  const { data: folders = [] } = useQuery({ queryKey: ['folders'], queryFn: foldersApi.list })
  const { data: tags = [] } = useQuery({ queryKey: ['tags'], queryFn: tagsApi.list })

  const currentPath = pathname + search

  return (
    <>
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-0 z-40 h-full w-64 glass border-r border-border/50 flex flex-col"
          >
            {/* Logo */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-border/50">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent shadow-lg">
                  <Code2 className="h-4 w-4 text-white" />
                </div>
                <span className="font-semibold text-sm tracking-tight">SnipStack</span>
              </div>
              <button
                onClick={toggleSidebar}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <PanelLeftClose className="h-4 w-4" />
              </button>
            </div>

            {/* Command palette button */}
            <div className="px-3 pt-3">
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-secondary/50 border border-border/50 text-muted-foreground text-xs hover:text-foreground hover:bg-secondary transition-all group"
              >
                <Search className="h-3.5 w-3.5" />
                <span className="flex-1 text-left">Search snippets...</span>
                <kbd className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                  <Command className="h-3 w-3" />
                  <span>K</span>
                </kbd>
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto no-scrollbar px-3 py-2 space-y-0.5">
              {navItems.map((item) => {
                const isActive = currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path.split('?')[0]))
                return (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={cn(
                      'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150 group',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary',
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                )
              })}

              {/* Folders section */}
              {folders.length > 0 && (
                <div className="pt-4">
                  <div className="flex items-center justify-between px-3 mb-1">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Folders</span>
                    <button
                      onClick={() => navigate('/folders')}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {folders.slice(0, 8).map((folder) => (
                    <button
                      key={folder.id}
                      onClick={() => {
                        setActiveFolder(folder.id)
                        navigate(`/snippets?folder=${folder.id}`)
                      }}
                      className="w-full flex items-center gap-3 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                    >
                      <FolderOpen className="h-3.5 w-3.5 shrink-0" style={{ color: folder.color }} />
                      <span className="flex-1 text-left truncate">{folder.name}</span>
                      {folder.is_pinned && <span className="text-xs opacity-40">📌</span>}
                      <span className="text-xs text-muted-foreground/50">{folder.snippet_count}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Tags section */}
              {tags.length > 0 && (
                <div className="pt-4">
                  <div className="flex items-center justify-between px-3 mb-1">
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Tags</span>
                  </div>
                  {tags.slice(0, 10).map((tag) => (
                    <button
                      key={tag.id}
                      onClick={() => {
                        setActiveTag(tag.id)
                        navigate(`/snippets?tag=${tag.id}`)
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                    >
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: tag.color }} />
                      <span className="flex-1 text-left truncate">{tag.name}</span>
                      <span className="text-xs text-muted-foreground/50">{tag.snippet_count}</span>
                    </button>
                  ))}
                </div>
              )}
            </nav>

            {/* Bottom section */}
            <div className="border-t border-border/50 p-3 space-y-1">
              <button
                onClick={() => navigate('/export')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
              <button
                onClick={() => navigate('/settings')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </button>
              {user && (
                <div className="flex items-center gap-3 px-3 py-2 mt-1">
                  <div className="h-7 w-7 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-semibold text-white">
                    {user.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{user.username}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                  </div>
                  <button onClick={logout} className="text-muted-foreground hover:text-foreground transition-colors">
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Collapsed sidebar toggle */}
      {!sidebarOpen && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={toggleSidebar}
          className="fixed left-4 top-4 z-40 p-2 rounded-lg glass border border-border/50 text-muted-foreground hover:text-foreground transition-colors"
        >
          <PanelLeft className="h-4 w-4" />
        </motion.button>
      )}
    </>
  )
}
