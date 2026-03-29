import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Header } from '../../components/ui/header'
import { Spinner } from '../../components/ui/spinner'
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
      const result = await api
        .get(`partituras?${params.toString()}`)
        .json<Partitura[]>()
      console.log('partituras:', result)
      return result
    },
  })

  const { mutate: deletePartitura } = useMutation({
    mutationFn: (id: string) => api.delete(`partituras/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partituras'] })
    },
  })

  function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation()
    if (confirm('Tem certeza que deseja excluir esta partitura?')) {
      deletePartitura(id)
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />

      <main className="max-w-5xl mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="flex gap-3">
          <input
            id="search"
            type="text"
            placeholder="Buscar por nome..."
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
          />

          <select
            value={instrumentoId}
            onChange={(e) => setInstrumentoId(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-violet-500 transition-colors"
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
          <div className="flex justify-center py-12">
            <Spinner />
          </div>
        ) : partituras?.length === 0 ? (
          <div className="text-center py-12 text-zinc-500">
            Nenhuma partitura encontrada
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {partituras?.map((partitura) => (
              <div
                key={partitura.id}
                onClick={() => navigate(`/partituras/${partitura.id}/pdf`)}
                className="flex items-center justify-between p-4 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-violet-500 transition-colors cursor-pointer group"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="text-zinc-100 font-medium group-hover:text-violet-400 transition-colors">
                    {partitura.nome}
                  </span>
                  {partitura.compositor && (
                    <span className="text-sm text-zinc-400">
                      {partitura.compositor}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs px-2 py-1 rounded-full bg-zinc-800 text-zinc-400">
                    {partitura.instrumento.nome}
                  </span>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={(e) => handleDelete(e, partitura.id)}
                      className="text-xs text-red-400 hover:text-red-300 transition-colors opacity-0 group-hover:opacity-100"
                    >
                      Excluir
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
