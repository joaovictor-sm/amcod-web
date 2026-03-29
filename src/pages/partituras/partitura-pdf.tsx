import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { api } from '../../lib/api'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'
import { Skeleton } from '@/components/ui/skeleton'

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface Partitura {
  id: string
  nome: string
  compositor: string | null
  instrumento: {
    id: string
    nome: string
  }
}

export function PartituraPdf() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState(1)

  const pdfUrl = `${import.meta.env.VITE_API_URL ?? 'http://localhost:3333'}/partituras/${id}/pdf`

  const file = useMemo(
    () => ({
      url: pdfUrl,
      httpHeaders: {
        Authorization: `Bearer ${localStorage.getItem('@amcod:token')}`,
      },
    }),
    [pdfUrl],
  )

  const { data: partitura, isLoading } = useQuery({
    queryKey: ['partitura', id],
    queryFn: () => api.get(`partituras/${id}`).json<Partitura>(),
  })

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages)
  }

  function handleDownload() {
    const token = localStorage.getItem('@amcod:token')
    fetch(pdfUrl, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${partitura?.nome ?? 'partitura'}.pdf`
        link.click()
        URL.revokeObjectURL(url)
      })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="border-b border-border bg-card">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Skeleton className="h-8 w-16" />
              <div className="flex flex-col gap-1">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-8" />
              <Skeleton className="h-4 w-12" />
              <Skeleton className="h-8 w-8" />
            </div>
          </div>
        </header>
        <main className="flex-1 flex items-start justify-center py-6 px-4">
          <Skeleton className="w-full max-w-3xl h-[800px]" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/partituras')}
              className="shrink-0"
            >
              ← Voltar
            </Button>
            <div className="flex flex-col min-w-0">
              <span className="text-foreground font-medium truncate">
                {partitura?.nome}
              </span>
              <span className="text-xs text-muted-foreground truncate">
                {partitura?.compositor && `${partitura.compositor} · `}
                {partitura?.instrumento?.nome}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              className="hidden sm:flex"
            >
              ↓ Baixar
            </Button>

            <Button
              variant="secondary"
              size="sm"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((p) => p - 1)}
            >
              ←
            </Button>
            <span className="text-sm text-muted-foreground min-w-[3rem] text-center">
              {pageNumber} / {numPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={pageNumber >= numPages}
              onClick={() => setPageNumber((p) => p + 1)}
            >
              →
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownload}
              className="sm:hidden"
            >
              ↓
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center py-6 px-4 overflow-x-auto">
        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={<Skeleton className="w-full max-w-3xl h-[800px]" />}
        >
          <Page
            pageNumber={pageNumber}
            className="shadow-2xl"
            renderTextLayer
            renderAnnotationLayer
            width={Math.min(window.innerWidth - 32, 800)}
          />
        </Document>
      </main>
    </div>
  )
}
