import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const ESTADOS = {
  PAGADO: {
    label: 'Pagado',
    dot: 'bg-emerald-500',
    className:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  PENDIENTE: {
    label: 'Pendiente',
    dot: 'bg-amber-500',
    className:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-400',
  },
  VENCIDO: {
    label: 'Vencido',
    dot: 'bg-red-500',
    className:
      'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400',
  },
}

export default function EstadoPagoBadge({ estado, className }) {
  const config = ESTADOS[estado] ?? {
    label: estado,
    dot: 'bg-muted-foreground',
    className: 'border-border bg-muted text-muted-foreground',
  }

  return (
    <Badge variant="outline" className={cn('gap-1.5 font-medium', config.className, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} aria-hidden="true" />
      {config.label}
    </Badge>
  )
}
