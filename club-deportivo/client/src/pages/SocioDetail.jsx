import { useParams, Link } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  CreditCard,
  User,
  Users,
  Trophy,
  Wallet,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { DetailSkeleton } from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import EstadoBadge from '@/components/EstadoBadge'
import EstadoPagoBadge from '@/components/EstadoPagoBadge'
import { useSocio } from '@/hooks/useSocios'
import { useDeudas } from '@/hooks/usePagos'

function initials(socio) {
  return `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() || '?'
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="truncate text-sm font-medium">{value || '—'}</p>
      </div>
    </div>
  )
}

export default function SocioDetail() {
  const { id } = useParams()

  const { data: socioResponse, isLoading, isError } = useSocio(id)
  const { data: deudasResponse } = useDeudas(id)

  const socioData = socioResponse?.data
  const deudasData = deudasResponse?.data

  if (isLoading) return <DetailSkeleton />

  if (isError || !socioData) {
    return (
      <EmptyState
        icon={User}
        title="Socio no encontrado"
        description="No se pudo cargar la información del socio."
        action={{ label: 'Volver a socios', href: '/admin/socios' }}
      />
    )
  }

  const socio = socioData
  const deudas = deudasData || { deudasPorDeporte: [], totalDeuda: 0, totalMesesPendientes: 0 }
  const inscripciones = socio.inscripciones || []
  const cuotaMensual = inscripciones.reduce(
    (sum, insc) => sum + (parseFloat(insc.deporte?.cuotaMensual) || 0),
    0,
  )
  const totalDeuda = deudas.totalDeuda || 0
  const mesesPendientes = deudas.totalMesesPendientes || 0

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        eyebrow="Ficha del socio"
        title={`${socio.nombre} ${socio.apellido}`}
        description={`DNI ${socio.dni}${socio.fechaAlta ? ` · Socio desde ${formatDate(socio.fechaAlta)}` : ''}`}
        actions={
          <>
            <EstadoBadge activo={socio.activo} />
            <Button variant="outline" size="sm" asChild>
              <Link to="/admin/socios">
                <ArrowLeft className="h-4 w-4" />
                Volver
              </Link>
            </Button>
          </>
        }
      />

      <section className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <StatCard
          icon={Trophy}
          label="Deportes inscriptos"
          value={inscripciones.length}
          detail={`${formatCurrency(cuotaMensual)} de cuota mensual`}
          iconClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
          barClass="bg-blue-500"
        />
        <StatCard
          icon={Wallet}
          label="Cuota mensual total"
          value={formatCurrency(cuotaMensual)}
          detail="Suma de sus disciplinas"
          iconClass="bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400"
          barClass="bg-violet-500"
          valueClassName="text-2xl"
        />
        <StatCard
          icon={totalDeuda > 0 ? AlertTriangle : ShieldCheck}
          label="Deuda total"
          value={formatCurrency(totalDeuda)}
          detail={
            totalDeuda > 0
              ? `${mesesPendientes} ${mesesPendientes === 1 ? 'mes pendiente' : 'meses pendientes'}`
              : 'Sin cuotas pendientes'
          }
          iconClass={
            totalDeuda > 0
              ? 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400'
              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
          }
          barClass={totalDeuda > 0 ? 'bg-red-500' : 'bg-emerald-500'}
          valueClassName={
            totalDeuda > 0
              ? 'text-2xl text-red-600 dark:text-red-400'
              : 'text-2xl text-emerald-600 dark:text-emerald-400'
          }
        />
      </section>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Información personal</CardTitle>
            <CardDescription>Datos de contacto del socio</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 border-b pb-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sidebar to-sidebar-accent text-base font-bold text-sidebar-foreground">
                {initials(socio)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {socio.nombre} {socio.apellido}
                </p>
                <p className="truncate text-sm text-muted-foreground">{socio.email}</p>
              </div>
            </div>

            <InfoRow icon={Mail} label="Email" value={socio.email} />
            <InfoRow icon={Phone} label="Teléfono" value={socio.telefono || 'No registrado'} />
            <InfoRow
              icon={Calendar}
              label="Fecha de nacimiento"
              value={socio.fechaNacimiento ? formatDate(socio.fechaNacimiento) : '—'}
            />
            <InfoRow
              icon={Calendar}
              label="Fecha de alta"
              value={socio.fechaAlta ? formatDate(socio.fechaAlta) : '—'}
            />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Deportes inscriptos</CardTitle>
            <CardDescription>Disciplinas activas y cuota mensual</CardDescription>
          </CardHeader>
          <CardContent>
            {inscripciones.length > 0 ? (
              <ul className="space-y-2">
                {inscripciones.map((insc) => (
                  <li
                    key={insc.id}
                    className="flex items-center gap-3 rounded-xl border bg-muted/30 p-3"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Trophy className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{insc.deporte?.nombre}</p>
                      <p className="text-xs text-muted-foreground">
                        {insc.fechaInscripcion
                          ? `Inscripto desde ${formatDate(insc.fechaInscripcion)}`
                          : 'Inscripción activa'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {formatCurrency(parseFloat(insc.deporte?.cuotaMensual) || 0)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">por mes</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Users className="mb-2 h-8 w-8 text-muted-foreground/60" />
                <p className="text-sm font-medium">No tiene deportes asignados</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Podés inscribirlo desde la sección Inscripciones.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {deudas?.deudasPorDeporte?.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CreditCard className="h-4 w-4 text-destructive" />
                  Detalle de deudas
                </CardTitle>
                <CardDescription>Cuotas impagas agrupadas por disciplina</CardDescription>
              </div>
              <span className="whitespace-nowrap text-lg font-bold tabular-nums text-destructive">
                {formatCurrency(totalDeuda)}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {deudas.deudasPorDeporte.map((deuda) => (
              <div key={deuda.deporteId} className="rounded-xl border p-3 sm:p-4">
                <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h4 className="font-medium">{deuda.deporteNombre}</h4>
                  <span className="text-sm font-semibold tabular-nums text-destructive">
                    {formatCurrency(deuda.totalDeuda)} · {deuda.cantidadMeses}{' '}
                    {deuda.cantidadMeses === 1 ? 'mes' : 'meses'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {deuda.mesesPendientes.map((m, i) => (
                    <EstadoPagoBadge
                      key={`${deuda.deporteId}-${m.mes}-${m.anio}-${i}`}
                      estado={m.estado}
                      className="text-xs"
                    />
                  ))}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
