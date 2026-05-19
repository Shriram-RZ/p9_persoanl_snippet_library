import { motion } from 'framer-motion'
import { Download, FileJson, FileText, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'

const options = [
  {
    icon: FileJson,
    title: 'JSON Export',
    description: 'Full structured export with metadata, tags, and all snippet data',
    action: () => window.open('/api/v1/export/json', '_blank'),
    color: 'from-yellow-500 to-orange-500',
  },
  {
    icon: FileText,
    title: 'Markdown Export',
    description: 'Beautiful markdown document with syntax-highlighted code blocks',
    action: () => window.open('/api/v1/export/markdown', '_blank'),
    color: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Archive,
    title: 'ZIP Archive',
    description: 'Individual files organized by language with proper extensions',
    action: () => window.open('/api/v1/export/zip', '_blank'),
    color: 'from-purple-500 to-pink-500',
  },
]

export default function Export() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="font-semibold text-lg">Export Library</h1>
        <p className="text-sm text-muted-foreground mt-1">Download your entire snippet library in your preferred format</p>
      </div>

      <div className="grid gap-4">
        {options.map((opt, i) => (
          <motion.div
            key={opt.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -2 }}
            className="glass rounded-xl p-5 flex items-center gap-5 cursor-pointer hover:border-primary/30 transition-all group"
            onClick={opt.action}
          >
            <div className={`p-3 rounded-xl bg-gradient-to-br ${opt.color} shadow-lg group-hover:shadow-xl transition-shadow`}>
              <opt.icon className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium">{opt.title}</h3>
              <p className="text-sm text-muted-foreground mt-0.5">{opt.description}</p>
            </div>
            <Download className="h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
          </motion.div>
        ))}
      </div>

      <div className="mt-8 glass rounded-xl p-4 border-dashed">
        <p className="text-sm text-muted-foreground text-center">
          💡 Exports include all non-archived snippets with their tags, metadata, and version info
        </p>
      </div>
    </div>
  )
}
