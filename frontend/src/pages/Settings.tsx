import { motion } from 'framer-motion'
import { Moon, Sun, Palette, User, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useUIStore } from '@/store/uiStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/utils/cn'

const themes = [
  { id: 'dark', label: 'Dark', icon: Moon, description: 'Easy on the eyes' },
  { id: 'light', label: 'Light', icon: Sun, description: 'Classic and clean' },
]

export default function Settings() {
  const { user, logout } = useAuthStore()
  const { theme, setTheme } = useUIStore()

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="font-semibold text-lg">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Customize your SnipStack experience</p>
      </div>

      {/* Profile */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-xl p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <User className="h-4 w-4 text-primary" />
          <h2 className="font-medium text-sm">Profile</h2>
        </div>
        <div className="flex items-center gap-4 mb-4">
          <div className="h-14 w-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xl font-bold text-white">
            {user?.username?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div>
            <p className="font-medium">{user?.username}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Username</label>
            <Input value={user?.username ?? ''} readOnly className="mt-1 opacity-60" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Full Name</label>
            <Input value={user?.full_name ?? ''} placeholder="Not set" readOnly className="mt-1 opacity-60" />
          </div>
        </div>
      </motion.div>

      {/* Theme */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-xl p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <Palette className="h-4 w-4 text-primary" />
          <h2 className="font-medium text-sm">Appearance</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {themes.map((t) => (
            <button
              key={t.id}
              onClick={() => setTheme(t.id as 'dark' | 'light')}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all',
                theme === t.id ? 'border-primary bg-primary/10' : 'border-border hover:border-border/80',
              )}
            >
              <t.icon className={cn('h-6 w-6', theme === t.id && 'text-primary')} />
              <div>
                <p className="text-sm font-medium">{t.label}</p>
                <p className="text-xs text-muted-foreground">{t.description}</p>
              </div>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Danger zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-xl p-5 border-destructive/20"
      >
        <h2 className="font-medium text-sm text-destructive mb-3">Sign Out</h2>
        <Button variant="destructive" onClick={logout} className="gap-2">
          <LogOut className="h-4 w-4" />
          Sign out of SnipStack
        </Button>
      </motion.div>
    </div>
  )
}
