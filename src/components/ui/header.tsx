import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/use-auth'
import { Button } from './button'

export function Header() {
  const { logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="border-b border-zinc-800 bg-zinc-900">
      <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-zinc-100">Amcod</h1>

        <div className="flex items-center gap-3">
          {isAdmin && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/partituras/nova')}
            >
              Nova partitura
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            Sair
          </Button>
        </div>
      </div>
    </header>
  )
}
