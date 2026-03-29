import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/partituras')}
          >
            ← Voltar
          </Button>
          <h2 className="text-xl font-bold text-foreground">Nova partitura</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nome">Nome</Label>
            <Input
              {...register('nome')}
              id="nome"
              type="text"
              placeholder="Ex: Clair de Lune"
            />
            {errors.nome && (
              <span className="text-xs text-destructive">
                {errors.nome.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="compositor">
              Compositor{' '}
              <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <Input
              {...register('compositor')}
              id="compositor"
              type="text"
              placeholder="Ex: Debussy"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="instrumento">Instrumento</Label>
            {!novoInstrumento ? (
              <div className="flex gap-2">
                <select
                  {...register('instrumentoId')}
                  id="instrumento"
                  className="flex-1 px-3 py-2 rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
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
                  size="sm"
                  onClick={() => setNovoInstrumento(true)}
                >
                  + Novo
                </Button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  {...register('instrumentoNome')}
                  id="instrumento"
                  type="text"
                  placeholder="Nome do instrumento"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setNovoInstrumento(false)}
                >
                  Cancelar
                </Button>
              </div>
            )}
            {errors.instrumentoId && (
              <span className="text-xs text-destructive">
                {errors.instrumentoId.message}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="file">Arquivo PDF</Label>
            <input
              id="file"
              type="file"
              accept="application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="px-3 py-2 rounded-md bg-background border border-input text-foreground file:mr-3 file:px-3 file:py-1 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground file:text-sm file:cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
            />
            {!file && errors.root && (
              <span className="text-xs text-destructive">
                Selecione um arquivo PDF
              </span>
            )}
          </div>

          {errors.root && (
            <span className="text-xs text-destructive text-center">
              {errors.root.message}
            </span>
          )}

          <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
            {isSubmitting ? 'Enviando...' : 'Criar partitura'}
          </Button>
        </form>
      </main>
    </div>
  )
}
