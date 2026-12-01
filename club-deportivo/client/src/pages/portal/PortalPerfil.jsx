import { useState } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import Skeleton from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PortalPageHeader from '@/components/portal/PortalPageHeader'
import { cn, formatDate } from '@/lib/utils'
import {
  Badge as BadgeIcon,
  Calendar,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import { usePortalData, useUpdatePortalProfile } from '@/hooks/usePortal'

function InfoField({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border bg-muted/30 p-3">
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

export default function PortalPerfil() {
  const { data, isLoading, isError, refetch } = usePortalData()
  const socio = data?.socio
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ nombre: '', apellido: '', telefono: '' })
  const [errors, setErrors] = useState({})

  const mutation = useUpdatePortalProfile({
    onSuccess: () => setEditing(false),
  })

  if (isLoading) return <PortalPerfilSkeleton />

  if (isError || !data) {
    return (
      <EmptyState
        icon={User}
        title="No pudimos cargar tu perfil"
        description="Revisá tu conexión e intentá de nuevo."
        action={{ label: 'Reintentar', onClick: () => refetch() }}
      />
    )
  }

  const startEditing = () => {
    setForm({
      nombre: socio?.nombre || '',
      apellido: socio?.apellido || '',
      telefono: socio?.telefono || '',
    })
    setErrors({})
    setEditing(true)
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const handleSave = () => {
    const next = {}
    if (!form.nombre.trim()) next.nombre = 'Ingresá tu nombre'
    if (!form.apellido.trim()) next.apellido = 'Ingresá tu apellido'

    setErrors(next)
    if (Object.keys(next).length > 0) return

    mutation.mutate({
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      telefono: form.telefono.trim(),
    })
  }

  const handleCancel = () => {
    setErrors({})
    setEditing(false)
  }

  const initials =
    `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() || '?'

  return (
    <div className="space-y-5 sm:space-y-6">
      <PortalPageHeader
        title="Mi perfil"
        description="Revisá tus datos personales y actualizá tu información de contacto."
        actions={
          !editing && (
            <Button variant="outline" onClick={startEditing}>
              <Pencil className="h-4 w-4" />
              Editar datos
            </Button>
          )
        }
      />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-1">
          <div className="relative h-24 bg-gradient-to-br from-sidebar to-sidebar-accent">
            <div
              className="absolute inset-0 bg-cover bg-center opacity-20"
              style={{ backgroundImage: "url('/club.webp')" }}
              aria-hidden="true"
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-sidebar/70 to-sidebar-accent/80"
              aria-hidden="true"
            />
          </div>

          <CardContent className="-mt-10 flex flex-col items-center px-5 pb-5 text-center">
            <Avatar className="h-20 w-20 border-4 border-card shadow-sm">
              <AvatarFallback className="bg-background text-xl font-bold text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>

            <h2 className="mt-3 text-lg font-bold leading-tight">
              {socio?.nombre} {socio?.apellido}
            </h2>
            <p className="mt-0.5 max-w-full truncate text-sm text-muted-foreground">
              {socio?.email}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  'font-medium',
                  socio?.activo
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-400'
                    : 'border-border bg-muted text-muted-foreground',
                )}
              >
                {socio?.activo ? 'Socio activo' : 'Socio inactivo'}
              </Badge>
              <Badge variant="outline" className="font-medium">
                DNI {socio?.dni || '—'}
              </Badge>
            </div>

            <Separator className="my-4" />

            <dl className="w-full space-y-3 text-left">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Calendar className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Fecha de alta
                  </dt>
                  <dd className="truncate text-sm font-medium">
                    {socio?.fechaAlta ? formatDate(socio.fechaAlta) : '—'}
                  </dd>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Phone className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    Teléfono
                  </dt>
                  <dd className="truncate text-sm font-medium">
                    {socio?.telefono || 'No registrado'}
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Datos personales</CardTitle>
            <CardDescription>
              {editing
                ? 'Modificá los campos y guardá los cambios.'
                : 'Tu información registrada en el club.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {editing ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="nombre">Nombre</Label>
                    <Input
                      id="nombre"
                      value={form.nombre}
                      onChange={(e) => updateField('nombre', e.target.value)}
                      aria-invalid={Boolean(errors.nombre)}
                      aria-describedby={errors.nombre ? 'nombre-error' : undefined}
                      className={cn(
                        'h-11 rounded-xl',
                        errors.nombre && 'border-destructive focus-visible:ring-destructive',
                      )}
                    />
                    {errors.nombre && (
                      <p id="nombre-error" role="alert" className="text-xs font-medium text-destructive">
                        {errors.nombre}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="apellido">Apellido</Label>
                    <Input
                      id="apellido"
                      value={form.apellido}
                      onChange={(e) => updateField('apellido', e.target.value)}
                      aria-invalid={Boolean(errors.apellido)}
                      aria-describedby={errors.apellido ? 'apellido-error' : undefined}
                      className={cn(
                        'h-11 rounded-xl',
                        errors.apellido && 'border-destructive focus-visible:ring-destructive',
                      )}
                    />
                    {errors.apellido && (
                      <p id="apellido-error" role="alert" className="text-xs font-medium text-destructive">
                        {errors.apellido}
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="telefono">Teléfono</Label>
                    <Input
                      id="telefono"
                      value={form.telefono}
                      onChange={(e) => updateField('telefono', e.target.value)}
                      placeholder="Ej: 3815550101"
                      inputMode="tel"
                      className="h-11 rounded-xl"
                    />
                    <p className="text-xs text-muted-foreground">
                      Lo usamos para contactarte ante cualquier novedad del club.
                    </p>
                  </div>
                </div>

                <Separator />

                <div className="grid gap-3 sm:grid-cols-2">
                  <InfoField icon={BadgeIcon} label="DNI" value={socio?.dni} />
                  <InfoField icon={Mail} label="Email" value={socio?.email} />
                  <InfoField
                    icon={Calendar}
                    label="Fecha de alta"
                    value={socio?.fechaAlta ? formatDate(socio.fechaAlta) : '—'}
                  />
                  <InfoField
                    icon={ShieldCheck}
                    label="Estado"
                    value={socio?.activo ? 'Socio activo' : 'Socio inactivo'}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  El DNI y el email no se pueden editar desde el portal. Si necesitás cambiarlos,
                  contactá a la administración del club.
                </p>

                <div className="flex flex-col gap-2 pt-1 sm:flex-row">
                  <Button onClick={handleSave} disabled={mutation.isPending}>
                    {mutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    Guardar cambios
                  </Button>
                  <Button variant="outline" onClick={handleCancel} disabled={mutation.isPending}>
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Información editable
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoField icon={User} label="Nombre" value={socio?.nombre} />
                    <InfoField icon={User} label="Apellido" value={socio?.apellido} />
                    <div className="sm:col-span-2">
                      <InfoField
                        icon={Phone}
                        label="Teléfono"
                        value={socio?.telefono || 'No registrado'}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Datos de la cuenta
                  </h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <InfoField icon={BadgeIcon} label="DNI" value={socio?.dni} />
                    <InfoField icon={Mail} label="Email" value={socio?.email} />
                    <InfoField
                      icon={Calendar}
                      label="Fecha de alta"
                      value={socio?.fechaAlta ? formatDate(socio.fechaAlta) : '—'}
                    />
                    <InfoField
                      icon={ShieldCheck}
                      label="Estado"
                      value={socio?.activo ? 'Socio activo' : 'Socio inactivo'}
                    />
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function PortalPerfilSkeleton() {
  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <Skeleton className="h-80 rounded-xl lg:col-span-1" />
        <Skeleton className="h-80 rounded-xl lg:col-span-2" />
      </div>
    </div>
  )
}
