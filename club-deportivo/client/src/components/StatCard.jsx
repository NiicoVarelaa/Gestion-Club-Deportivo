import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'

export default function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  iconClass,
  barClass,
  badge,
  valueClassName,
}) {
  return (
    <Card className="group relative overflow-hidden transition-shadow hover:shadow-md">
      <span className={cn('absolute inset-x-0 top-0 h-1', barClass)} aria-hidden="true" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <span className={cn('rounded-xl p-2.5', iconClass)}>
            <Icon className="h-5 w-5" />
          </span>
          {badge}
        </div>
        <p
          className={cn(
            'mt-4 text-3xl font-bold tabular-nums tracking-tight',
            valueClassName,
          )}
        >
          {value}
        </p>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {detail && (
          <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3">
            <span className="text-xs text-muted-foreground">{detail}</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
