import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export default function EstadoBadge({
  activo,
  activeLabel = 'Activo',
  inactiveLabel = 'Inactivo',
  className,
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 font-medium',
        activo
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-400'
          : 'border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400',
        className,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          activo ? 'bg-emerald-500' : 'bg-red-500',
        )}
        aria-hidden="true"
      />
      {activo ? activeLabel : inactiveLabel}
    </Badge>
  )
}
