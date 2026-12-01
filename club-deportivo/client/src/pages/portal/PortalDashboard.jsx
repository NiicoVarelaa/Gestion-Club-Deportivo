import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Skeleton from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PortalPageHeader from '@/components/portal/PortalPageHeader'
import StatCard from '@/components/portal/StatCard'
import EstadoPagoBadge from '@/components/portal/EstadoPagoBadge'
import { formatCurrency, formatDate, cn, MESES } from '@/lib/utils'
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react'
import { usePortalData } from '@/hooks/usePortal'

function pluralize(count, singular, plural) {
  return count === 1 ? singular : plural
}

export default function PortalDashboard() {
  const { data, isLoading, isError, refetch } = usePortalData()
  const { socio, deportes = [], pagos = [], deuda } = data || {}

  if (isLoading) return <PortalDashboardSkeleton />

  if (isError || !data) {
    return (
      <EmptyState
        icon={LayoutDashboard}
        title="No pudimos cargar tu portal"
        description="Revisá tu conexión e intentá de nuevo."
        action={{ label: 'Reintentar', onClick: () => refetch() }}
      />
    )
  }

  const now = new Date()
  const mesActual = now.getMonth() + 1
  const anioActual = now.getFullYear()
  const periodo = `${MESES[mesActual - 1]} ${anioActual}`

  const pagosDelMes = pagos.filter(
    (p) => p.mes === mesActual && p.anio === anioActual && p.estado === 'PAGADO',
  )

  const totalAbonado = pagos
    .filter((p) => p.estado === 'PAGADO')
    .reduce((sum, p) => sum + parseFloat(p.monto), 0)

  const pagosPagados = pagos.filter((p) => p.estado === 'PAGADO').length
  const statusMesActual = pagosDelMes.length > 0 ? 'Al día' : 'Pendiente'
  const deudaTotal = deuda?.total || 0
  const cantidadDeuda = deuda?.cantidadMeses || 0
  const cuotaMensual = deportes.reduce((sum, d) => sum + parseFloat(d.cuotaMensual), 0)

  const initials =
    `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() || '?'

  const stats = [
    {
      key: 'estado',
      label: 'Estado de cuenta',
      value: deudaTotal > 0 ? 'Con deuda' : 'Al día',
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
          ? `${formatCurrency(deudaTotal)} pendiente`
          : 'No tenés cuotas pendientes',
    },
    {
      key: 'deportes',
      label: 'Deportes activos',
      value: deportes.length,
      icon: Dumbbell,
      iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
      barClass: 'bg-blue-500',
      detail: `${formatCurrency(cuotaMensual)} de cuota mensual`,
    },
    {
      key: 'mes',
      label: `Mes actual · ${MESES[mesActual - 1]}`,
      value: statusMesActual,
      icon: CalendarCheck,
      iconClass:
        statusMesActual === 'Al día'
          ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
          : 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
      barClass: statusMesActual === 'Al día' ? 'bg-emerald-500' : 'bg-amber-500',
      valueClassName: cn(
        'text-2xl',
        statusMesActual === 'Al día'
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-amber-600 dark:text-amber-400',
      ),
      detail:
        statusMesActual === 'Al día'
          ? 'Pago del mes registrado'
          : 'Todavía no registramos tu pago',
    },
    {
      key: 'abonado',
      label: 'Total abonado',
      value: formatCurrency(totalAbonado),
      icon: TrendingUp,
      iconClass: 'bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400',
      barClass: 'bg-violet-500',
      valueClassName: 'text-2xl',
      detail: `${pagosPagados} ${pluralize(pagosPagados, 'cuota paga', 'cuotas pagas')} en total`,
    },
  ]

  return (
    <div className="space-y-5 sm:space-y-6">
      <PortalPageHeader
        title={`Hola, ${socio?.nombre || 'socio'}`}
        description={`Este es el resumen de tu cuenta en ${periodo}.`}
        actions={
          <>
            <Button variant="outline" asChild>
              <Link to="/portal/deportes">
                <Dumbbell className="h-4 w-4" />
                Mis deportes
              </Link>
            </Button>
            <Button asChild>
              <Link to="/portal/pagos">
                <CreditCard className="h-4 w-4" />
                Ver pagos
              </Link>
            </Button>
          </>
        }
      />

      <Card className="relative overflow-hidden border-0 bg-gradient-to-br from-sidebar via-sidebar to-sidebar-accent text-sidebar-foreground shadow-lg">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: "url('/club.webp')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-sidebar/85 via-sidebar/75 to-sidebar-accent/90"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-3xl"
          aria-hidden="true"
        />

        <CardContent className="relative z-10 p-5 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-xl font-bold ring-1 ring-white/20">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/70">
                  Bienvenido de nuevo
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  {socio?.nombre} {socio?.apellido}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sidebar-foreground/80">
                  <span>
                    {socio?.activo ? 'Socio activo' : 'Socio inactivo'}
                  </span>
                  <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
                  <span>DNI {socio?.dni || '—'}</span>
                  <span className="h-1 w-1 rounded-full bg-white/40" aria-hidden="true" />
                  <span>
                    Socio desde {socio?.fechaAlta ? formatDate(socio.fechaAlta) : '—'}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-2 sm:grid-cols-3 lg:min-w-[24rem]">
              {[
                {
                  label: 'Estado',
                  value: deudaTotal > 0 ? 'Con deuda' : 'Al día',
                },
                {
                  label: 'Disciplinas',
                  value: deportes.length,
                },
                {
                  label: 'Abonado',
                  value: formatCurrency(totalAbonado),
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl bg-white/10 px-4 py-3 ring-1 ring-white/15 backdrop-blur"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/70">
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-sm font-semibold tabular-nums">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {deudaTotal > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">
              Tenés {cantidadDeuda} {pluralize(cantidadDeuda, 'cuota pendiente', 'cuotas pendientes')}
            </p>
            <p className="text-xs text-muted-foreground">
              Adeudás <span className="font-semibold text-foreground">{formatCurrency(deudaTotal)}</span>.
              Regularizá tu situación para mantener el acceso a todas las disciplinas.
            </p>
          </div>
          <Button variant="destructive" size="sm" asChild className="self-start sm:self-auto">
            <Link to="/portal/pagos">
              Ver pagos
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      )}

      <section className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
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

      <section className="grid gap-3 sm:gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Mis disciplinas</CardTitle>
              <CardDescription>Deportes en los que estás inscripto</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="-mr-2 text-muted-foreground">
              <Link to="/portal/deportes">
                Ver todas
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {deportes.length > 0 ? (
              <ul className="space-y-2">
                {deportes.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Dumbbell className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{d.nombre}</p>
                      <p className="text-xs text-muted-foreground">
                        Desde {d.fechaInscripcion ? formatDate(d.fechaInscripcion) : '—'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCurrency(parseFloat(d.cuotaMensual))}
                      </p>
                      <p className="text-[11px] text-muted-foreground">por mes</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Dumbbell className="mb-2 h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">Todavía no tenés disciplinas</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Contactá a la administración del club para inscribirte en un deporte.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex-row items-start justify-between space-y-0 pb-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Últimos pagos</CardTitle>
              <CardDescription>Movimientos más recientes de tu cuenta</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild className="-mr-2 text-muted-foreground">
              <Link to="/portal/pagos">
                Ver todo
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {pagos.length > 0 ? (
              <ul className="divide-y">
                {pagos.slice(0, 5).map((p) => (
                  <li key={p.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <CreditCard className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {MESES[p.mes - 1]} {p.anio}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {deportes.find((d) => d.id === p.deporteId)?.nombre || 'Sin disciplina'}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      {formatCurrency(parseFloat(p.monto))}
                    </span>
                    <EstadoPagoBadge estado={p.estado} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <CreditCard className="mb-2 h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">Todavía no hay pagos registrados</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Cuando se registre un pago, vas a poder verlo acá.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

function PortalDashboardSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      <Skeleton className="h-52 rounded-xl" />

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border bg-card p-5">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <Skeleton className="mt-5 h-8 w-24" />
            <Skeleton className="mt-2 h-4 w-28" />
            <Skeleton className="mt-4 h-3 w-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-5">
        <Skeleton className="h-72 rounded-xl lg:col-span-2" />
        <Skeleton className="h-72 rounded-xl lg:col-span-3" />
      </div>
    </div>
  )
}
