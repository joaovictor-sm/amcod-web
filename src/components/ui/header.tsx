import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '../../hooks/use-auth'

export function Header() {
  const { logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="border-b border-border bg-card">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">Amcod</h1>

        <div className="flex items-center gap-2 sm:gap-3">
          {isAdmin && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/partituras/nova')}
            >
              <span className="hidden sm:block">Nova partitura</span>
              <span className="sm:hidden">+ Nova</span>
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
