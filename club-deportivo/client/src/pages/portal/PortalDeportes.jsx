import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import Skeleton from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PortalPageHeader from '@/components/portal/PortalPageHeader'
import StatCard from '@/components/portal/StatCard'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Calendar, Dumbbell, Wallet } from 'lucide-react'
import { usePortalData } from '@/hooks/usePortal'

export default function PortalDeportes() {
  const { data, isLoading, isError, refetch } = usePortalData()
  const deportes = data?.deportes || []

  if (isLoading) return <PortalDeportesSkeleton />

  if (isError || !data) {
    return (
      <EmptyState
        icon={Dumbbell}
        title="No pudimos cargar tus deportes"
        description="Revisá tu conexión e intentá de nuevo."
        action={{ label: 'Reintentar', onClick: () => refetch() }}
      />
    )
  }

  if (!deportes.length) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <PortalPageHeader
          title="Mis deportes"
          description="Disciplinas en las que estás inscripto y su cuota mensual."
        />
        <Card>
          <EmptyState
            icon={Dumbbell}
            title="No estás inscripto en ningún deporte"
            description="Contactá a la administración del club para inscribirte en una disciplina."
            className="py-14"
          />
        </Card>
      </div>
    )
  }

  const cuotaMensual = deportes.reduce((sum, d) => sum + parseFloat(d.cuotaMensual), 0)

  return (
    <div className="space-y-5 sm:space-y-6">
      <PortalPageHeader
        title="Mis deportes"
        description="Disciplinas en las que estás inscripto y su cuota mensual."
      />

      <section className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <StatCard
          icon={Dumbbell}
          label="Disciplinas activas"
          value={deportes.length}
          detail="Deportes en los que estás inscripto"
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
          barClass="bg-blue-500"
        />
        <StatCard
          icon={Wallet}
          label="Cuota mensual total"
          value={formatCurrency(cuotaMensual)}
          detail="Suma de todas tus disciplinas"
          iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
          barClass="bg-emerald-500"
          valueClassName="text-2xl"
        />
      </section>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {deportes.map((d) => (
          <Card
            key={d.id}
            className="group relative overflow-hidden transition-shadow hover:shadow-md"
          >
            <span
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-sidebar-accent"
              aria-hidden="true"
            />
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-xl bg-primary/10 p-3 text-primary">
                  <Dumbbell className="h-5 w-5" />
                </span>
                <Badge variant="secondary" className="font-semibold">
                  {formatCurrency(parseFloat(d.cuotaMensual))}
                  <span className="ml-1 font-normal text-muted-foreground">/mes</span>
                </Badge>
              </div>

              <h3 className="mt-4 text-base font-semibold">{d.nombre}</h3>
              {d.descripcion && (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{d.descripcion}</p>
              )}

              <div className="mt-4 flex items-center gap-1.5 border-t pt-3 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Inscripto desde {d.fechaInscripcion ? formatDate(d.fechaInscripcion) : '—'}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

function PortalDeportesSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-44" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-5">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="mt-5 h-8 w-24" />
            <Skeleton className="mt-2 h-4 w-32" />
            <Skeleton className="mt-4 h-3 w-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-44 rounded-xl" />
        ))}
      </div>
    </div>
  )
}
