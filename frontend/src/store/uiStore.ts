import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UIState {
  sidebarOpen: boolean
  commandPaletteOpen: boolean
  theme: 'dark' | 'light'
  activeFolder: string | null
  activeTag: string | null
  searchQuery: string
  setSidebarOpen: (open: boolean) => void
  setCommandPaletteOpen: (open: boolean) => void
  setTheme: (theme: 'dark' | 'light') => void
  setActiveFolder: (id: string | null) => void
  setActiveTag: (id: string | null) => void
  setSearchQuery: (q: string) => void
  toggleSidebar: () => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      sidebarOpen: true,
      commandPaletteOpen: false,
      theme: 'dark',
      activeFolder: null,
      activeTag: null,
      searchQuery: '',
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      setTheme: (theme) => {
        set({ theme })
        if (theme === 'dark') {
          document.documentElement.classList.add('dark')
          document.documentElement.classList.remove('light')
        } else {
          document.documentElement.classList.remove('dark')
          document.documentElement.classList.add('light')
        }
      },
      setActiveFolder: (id) => set({ activeFolder: id }),
      setActiveTag: (id) => set({ activeTag: id }),
      setSearchQuery: (q) => set({ searchQuery: q }),
      toggleSidebar: () => set({ sidebarOpen: !get().sidebarOpen }),
    }),
    {
      name: 'snipstack-ui',
      partialize: (state) => ({ theme: state.theme, sidebarOpen: state.sidebarOpen }),
    },
  ),
)
