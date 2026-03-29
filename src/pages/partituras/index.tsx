import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Header } from '../../components/ui/header'
import { useAuth } from '../../hooks/use-auth'
import { api } from '../../lib/api'

interface Instrumento {
  id: string
  nome: string
}

interface Partitura {
  id: string
  nome: string
  compositor: string | null
  instrumentoId: string
  instrumento: Instrumento
  createdAt: string
}

export function Partituras() {
  const navigate = useNavigate()
  const { isAdmin } = useAuth()
  const queryClient = useQueryClient()
  const [nome, setNome] = useState('')
  const [instrumentoId, setInstrumentoId] = useState('')
  const [partituraParaDeletar, setPartituraParaDeletar] =
    useState<Partitura | null>(null)

  const { data: instrumentos } = useQuery({
    queryKey: ['instrumentos'],
    queryFn: () => api.get('instrumentos').json<Instrumento[]>(),
  })

  const { data: partituras, isLoading } = useQuery({
    queryKey: ['partituras', nome, instrumentoId],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (nome) params.set('nome', nome)
      if (instrumentoId) params.set('instrumentoId', instrumentoId)
      return api.get(`partituras?${params.toString()}`).json<Partitura[]>()
    },
  })

  const { mutate: deletePartitura, isPending } = useMutation({
    mutationFn: (id: string) => api.delete(`partituras/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partituras'] })
      setPartituraParaDeletar(null)
    },
  })

  function handleDeleteClick(e: React.MouseEvent, partitura: Partitura) {
    e.stopPropagation()
    setPartituraParaDeletar(partitura)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <Input
            id="search"
            type="text"
            placeholder="Buscar por nome..."
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="flex-1"
          />

          <select
            value={instrumentoId}
            onChange={(e) => setInstrumentoId(e.target.value)}
            className="px-3 py-2 rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
          >
            <option value="">Todos os instrumentos</option>
            {instrumentos?.map((instrumento) => (
              <option key={instrumento.id} value={instrumento.id}>
                {instrumento.nome}
              </option>
            ))}
          </select>
        </div>

        {isLoading ? (
          <div className="flex flex-col gap-2">
            {['s1', 's2', 's3', 's4', 's5', 's6'].map((key) => (
              <div
                key={key}
                className="flex items-center justify-between p-4 rounded-lg bg-card border border-border"
              >
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : partituras?.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            Nenhuma partitura encontrada
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {partituras?.map((partitura) => (
              <div key={partitura.id} className="relative group">
                <button
                  type="button"
                  onClick={() => navigate(`/partituras/${partitura.id}/pdf`)}
                  className="w-full flex items-center justify-between p-4 rounded-lg bg-card border border-border hover:border-primary transition-colors cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                    <span className="text-foreground font-medium group-hover:text-primary transition-colors truncate">
                      {partitura.nome}
                    </span>
                    {partitura.compositor && (
                      <span className="text-sm text-muted-foreground truncate">
                        {partitura.compositor}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 ml-4 shrink-0">
                    <span className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground hidden sm:block">
                      {partitura.instrumento.nome}
                    </span>
                    {isAdmin && <div className="w-16 hidden sm:block" />}
                  </div>
                </button>

                {isAdmin && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handleDeleteClick(e, partitura)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-destructive hover:text-destructive hover:bg-destructive/10 transition-all"
                  >
                    Excluir
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <Dialog
        open={!!partituraParaDeletar}
        onOpenChange={(open) => !open && setPartituraParaDeletar(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir partitura</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir{' '}
              <span className="text-foreground font-medium">
                {partituraParaDeletar?.nome}
              </span>
              ? Essa ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setPartituraParaDeletar(null)}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              disabled={isPending}
              onClick={() =>
                partituraParaDeletar && deletePartitura(partituraParaDeletar.id)
              }
            >
              {isPending ? 'Excluindo...' : 'Excluir'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
