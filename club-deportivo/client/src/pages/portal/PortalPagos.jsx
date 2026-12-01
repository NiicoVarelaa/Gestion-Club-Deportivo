import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import Skeleton from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PortalPageHeader from '@/components/portal/PortalPageHeader'
import StatCard from '@/components/portal/StatCard'
import EstadoPagoBadge from '@/components/portal/EstadoPagoBadge'
import { formatCurrency, cn, MESES } from '@/lib/utils'
import {
  AlertTriangle,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { usePortalData } from '@/hooks/usePortal'

function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural
}

export default function PortalPagos() {
  const { data, isLoading, isError, refetch } = usePortalData()
  const { pagos = [], deportes = [], deuda } = data || {}

  if (isLoading) return <PortalPagosSkeleton />

  if (isError || !data) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No pudimos cargar tus pagos"
        description="Revisá tu conexión e intentá de nuevo."
        action={{ label: 'Reintentar', onClick: () => refetch() }}
      />
    )
  }

  const anioActual = new Date().getFullYear()

  const totalPagado = pagos
    .filter((p) => p.estado === 'PAGADO')
    .reduce((sum, p) => sum + parseFloat(p.monto), 0)

  const cuotasPagadas = pagos.filter((p) => p.estado === 'PAGADO').length
  const pagosDelAnio = pagos.filter((p) => p.anio === anioActual)
  const pagosPagados = pagosDelAnio.filter((p) => p.estado === 'PAGADO').length
  const pagosPendientes = pagosDelAnio.filter((p) => p.estado === 'PENDIENTE').length
  const pagosVencidos = pagosDelAnio.filter((p) => p.estado === 'VENCIDO').length
  const totalDelAnio = pagosDelAnio.length
  const progresoPagos = totalDelAnio > 0 ? (pagosPagados / totalDelAnio) * 100 : 0

  const deudaTotal = deuda?.total || 0
  const cantidadDeuda = deuda?.cantidadMeses || 0

  const stats = [
    {
      key: 'total',
      label: 'Total abonado',
      value: formatCurrency(totalPagado),
      icon: Wallet,
      iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      barClass: 'bg-emerald-500',
      valueClassName: 'text-2xl text-emerald-600 dark:text-emerald-400',
      detail: `${cuotasPagadas} ${pluralize(cuotasPagadas, 'cuota paga', 'cuotas pagas')} en total`,
    },
    {
      key: 'anio',
      label: `Cuotas de ${anioActual}`,
      value: `${pagosPagados}/${totalDelAnio}`,
      icon: CalendarCheck,
      iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      barClass: 'bg-blue-500',
      detail:
        totalDelAnio > 0
          ? `${Math.round(progresoPagos)}% del año completado`
          : 'Sin cuotas registradas este año',
    },
    {
      key: 'deuda',
      label: 'Deuda pendiente',
      value: deudaTotal > 0 ? formatCurrency(deudaTotal) : 'Al día',
      icon: deudaTotal > 0 ? AlertTriangle : ShieldCheck,
      iconClass:
        deudaTotal > 0
          ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
          : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
      barClass: deudaTotal > 0 ? 'bg-red-500' : 'bg-emerald-500',
      valueClassName: cn(
        'text-2xl',
        deudaTotal > 0
          ? 'text-red-600 dark:text-red-400'
          : 'text-emerald-600 dark:text-emerald-400',
      ),
      detail:
        deudaTotal > 0
          ? `${cantidadDeuda} ${pluralize(cantidadDeuda, 'cuota impaga', 'cuotas impagas')}`
          : 'No tenés cuotas pendientes',
    },
  ]

  const resumenAnual = [
    { label: 'Pagadas', value: pagosPagados, dot: 'bg-emerald-500' },
    { label: 'Pendientes', value: pagosPendientes, dot: 'bg-amber-500' },
    { label: 'Vencidas', value: pagosVencidos, dot: 'bg-red-500' },
  ]

  return (
    <div className="space-y-5 sm:space-y-6">
      <PortalPageHeader
        title="Mis pagos"
        description={`Consultá el historial de cuotas y el estado de tu cuenta en ${anioActual}.`}
      />

      {deudaTotal > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              Tenés {cantidadDeuda} {pluralize(cantidadDeuda, 'cuota impaga', 'cuotas impagas')}
            </p>
            <p className="text-xs text-muted-foreground">
              El total adeudado es{' '}
              <span className="font-semibold text-foreground">{formatCurrency(deudaTotal)}</span>.
              Regularizá tu situación para mantener el acceso a todas las disciplinas.
            </p>
          </div>
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {stats.map((stat) => (
          <StatCard
            key={stat.key}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            detail={stat.detail}
            iconClass={stat.iconClass}
            barClass={stat.barClass}
            valueClassName={stat.valueClassName}
          />
        ))}
      </section>

      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold">Progreso de {anioActual}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {totalDelAnio > 0
                  ? `${pagosPagados} de ${totalDelAnio} ${pluralize(totalDelAnio, 'cuota pagada', 'cuotas pagadas')} este año`
                  : 'Todavía no hay cuotas registradas este año'}
              </p>
            </div>
            <p className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {Math.round(progresoPagos)}%
            </p>
          </div>

          <Progress
            value={progresoPagos}
            className="mt-4 h-2.5 bg-emerald-600/15 [&>div]:bg-emerald-600 dark:[&>div]:bg-emerald-500"
            aria-label={`${Math.round(progresoPagos)}% de las cuotas del año están pagadas`}
          />

          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {resumenAnual.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-2.5 rounded-lg border bg-muted/30 px-3 py-2"
              >
                <span className={cn('h-2 w-2 rounded-full', item.dot)} aria-hidden="true" />
                <span className="flex-1 text-xs font-medium text-muted-foreground">
                  {item.label}
                </span>
                <span className="text-sm font-semibold tabular-nums">{item.value}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Historial de pagos</CardTitle>
            <CardDescription>Todas las cuotas registradas en tu cuenta</CardDescription>
          </div>
          <Badge variant="secondary" className="font-semibold">
            {pagos.length} {pluralize(pagos.length, 'registro', 'registros')}
          </Badge>
        </CardHeader>
        <CardContent>
          {pagos.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No hay pagos registrados"
              description="Cuando se registre una cuota en tu cuenta, vas a poder verla acá."
              className="py-10"
            />
          ) : (
            <ul className="divide-y">
              {pagos.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {MESES[p.mes - 1]} {p.anio}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {deportes.find((d) => d.id === p.deporteId)?.nombre || 'Sin disciplina'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <span className="text-sm font-semibold tabular-nums">
                      {formatCurrency(parseFloat(p.monto))}
                    </span>
                    <EstadoPagoBadge estado={p.estado} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function PortalPagosSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-5">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="mt-5 h-8 w-28" />
            <Skeleton className="mt-2 h-4 w-32" />
            <Skeleton className="mt-4 h-3 w-full" />
          </div>
        ))}
      </div>

      <Skeleton className="h-40 rounded-xl" />
      <Skeleton className="h-80 rounded-xl" />
    </div>
  )
}
