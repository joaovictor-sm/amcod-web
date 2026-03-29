import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { useNavigate, useParams } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import { Spinner } from '../../components/ui/spinner'
import { api } from '../../lib/api'
import 'react-pdf/dist/Page/AnnotationLayer.css'
import 'react-pdf/dist/Page/TextLayer.css'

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
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Spinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      <header className="border-b border-zinc-800 bg-zinc-900">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/partituras')}
            >
              ← Voltar
            </Button>
            <div className="flex flex-col">
              <span className="text-zinc-100 font-medium">
                {partitura?.nome}
              </span>
              <span className="text-xs text-zinc-400">
                {partitura?.compositor && `${partitura.compositor} · `}
                {partitura?.instrumento?.nome}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={handleDownload}>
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
            <span className="text-sm text-zinc-400">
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
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-start justify-center py-8 px-6">
        <Document
          file={file}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={<Spinner />}
        >
          <Page
            pageNumber={pageNumber}
            className="shadow-2xl"
            renderTextLayer
            renderAnnotationLayer
          />
        </Document>
      </main>
    </div>
  )
}
