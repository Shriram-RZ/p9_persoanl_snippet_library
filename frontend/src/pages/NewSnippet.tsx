import { useNavigate } from 'react-router-dom'
import { SnippetForm } from '@/components/snippets/SnippetForm'

export default function NewSnippet() {
  const navigate = useNavigate()
  return (
    <div className="flex flex-col h-screen">
      <SnippetForm onClose={() => navigate(-1)} />
    </div>
  )
}
