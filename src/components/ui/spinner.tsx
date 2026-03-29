import { cn } from '../../lib/utils'

interface SpinnerProps {
  className?: string
}

export function Spinner({ className }: SpinnerProps) {
  return (
    <div
      className={cn(
        'animate-spin rounded-full border-2 border-zinc-700 border-t-violet-500 w-5 h-5',
        className,
      )}
    />
  )
}
