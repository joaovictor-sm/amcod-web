import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '../../components/ui/button'
import { Header } from '../../components/ui/header'
import { api } from '../../lib/api'

interface Instrumento {
  id: string
  nome: string
}

const novaPartituraSchema = z
  .object({
    nome: z.string().min(1, 'Nome é obrigatório'),
    compositor: z.string().optional(),
    instrumentoId: z.string().optional(),
    instrumentoNome: z.string().optional(),
  })
  .refine((data) => data.instrumentoId || data.instrumentoNome, {
    message: 'Selecione ou crie um instrumento',
  })

type NovaPartituraForm = z.infer<typeof novaPartituraSchema>

export function NovaPartitura() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [novoInstrumento, setNovoInstrumento] = useState(false)

  const { data: instrumentos } = useQuery({
    queryKey: ['instrumentos'],
    queryFn: () => api.get('instrumentos').json<Instrumento[]>(),
  })

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<NovaPartituraForm>({
    resolver: zodResolver(novaPartituraSchema),
  })

  async function onSubmit(data: NovaPartituraForm) {
    if (!file) {
      setError('root', { message: 'Selecione um arquivo PDF' })
      return
    }

    try {
      const formData = new FormData()
      formData.append('nome', data.nome)
      if (data.compositor) formData.append('compositor', data.compositor)
      if (data.instrumentoId)
        formData.append('instrumentoId', data.instrumentoId)
      if (data.instrumentoNome)
        formData.append('instrumentoNome', data.instrumentoNome)
      formData.append('file', file)

      await api.post('partituras', { body: formData })
      navigate('/partituras')
    } catch {
      setError('root', { message: 'Erro ao criar partitura. Tente novamente.' })
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950">
      <Header />

      <main className="max-w-xl mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/partituras')}
          >
            ← Voltar
          </Button>
          <h2 className="text-xl font-bold text-zinc-100">Nova partitura</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="nome" className="text-sm text-zinc-300">
              Nome
            </label>
            <input
              {...register('nome')}
              id="nome"
              type="text"
              placeholder="Ex: Clair de Lune"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
            {errors.nome && (
              <span className="text-xs text-red-400">
                {errors.nome.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="compositor" className="text-sm text-zinc-300">
              Compositor <span className="text-zinc-500">(opcional)</span>
            </label>
            <input
              {...register('compositor')}
              id="compositor"
              type="text"
              placeholder="Ex: Debussy"
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="instrumento" className="text-sm text-zinc-300">
              Instrumento
            </label>
            {!novoInstrumento ? (
              <div className="flex gap-2">
                <select
                  {...register('instrumentoId')}
                  id="instrumento"
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 focus:outline-none focus:border-violet-500 transition-colors"
                >
                  <option value="">Selecione um instrumento</option>
                  {instrumentos?.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.nome}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setNovoInstrumento(true)}
                >
                  + Novo
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  {...register('instrumentoNome')}
                  id="instrumento"
                  type="text"
                  placeholder="Nome do instrumento"
                  className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-violet-500 transition-colors"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setNovoInstrumento(false)}
                >
                  Cancelar
                </Button>
              </div>
            )}
            {errors.instrumentoId && (
              <span className="text-xs text-red-400">
                {errors.instrumentoId.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="file" className="text-sm text-zinc-300">
              Arquivo PDF
            </label>
            <input
              id="file"
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 file:mr-3 file:px-3 file:py-1 file:rounded-md file:border-0 file:bg-violet-600 file:text-white file:text-sm file:cursor-pointer focus:outline-none focus:border-violet-500 transition-colors"
            />
            {!file && errors.root && (
              <span className="text-xs text-red-400">
                Selecione um arquivo PDF
              </span>
            )}
          </div>

          {errors.root && (
            <span className="text-xs text-red-400 text-center">
              {errors.root.message}
            </span>
          )}

          <Button type="submit" disabled={isSubmitting} className="mt-2">
            {isSubmitting ? 'Enviando...' : 'Criar partitura'}
          </Button>
        </form>
      </main>
    </div>
  )
}
