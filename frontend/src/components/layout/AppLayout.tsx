import { motion } from 'framer-motion'
import { useUIStore } from '@/store/uiStore'
import { Sidebar } from './Sidebar'
import { CommandPalette } from '@/components/search/CommandPalette'

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  const { sidebarOpen } = useUIStore()

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <motion.main
        animate={{ paddingLeft: sidebarOpen ? '16rem' : '0' }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="flex-1 overflow-y-auto"
      >
        {children}
      </motion.main>
      <CommandPalette />
    </div>
  )
}
