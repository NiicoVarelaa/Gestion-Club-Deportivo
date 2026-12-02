import { useState } from 'react'
import { useAuthStore } from '@/stores/authStore'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { formatDate } from '@/lib/utils'
import {
  User,
  Mail,
  Shield,
  ShieldCheck,
  Save,
  Loader2,
  Eye,
  EyeOff,
  Lock,
  KeyRound,
  Calendar,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import PageHeader from '@/components/PageHeader'

const profileSchema = z.object({
  nombre: z.string().min(2, 'Mínimo 2 caracteres'),
  apellido: z.string().min(2, 'Mínimo 2 caracteres'),
  email: z.string().email('Email inválido'),
})

function PasswordField({ id, label, value, onChange, visible, onToggle, autoComplete }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          className="h-11 rounded-xl pr-11"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
    </div>
  )
}

export default function Profile() {
  const { user } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [passwordData, setPasswordData] = useState({ password: '', confirm: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    values: {
      nombre: user?.user_metadata?.nombre || '',
      apellido: user?.user_metadata?.apellido || '',
      email: user?.email || '',
    },
  })

  const nombre = user?.user_metadata?.nombre || ''
  const apellido = user?.user_metadata?.apellido || ''
  const displayName = `${nombre} ${apellido}`.trim() || user?.email?.split('@')[0] || 'Administrador'
  const initials =
    `${nombre[0] || ''}${apellido[0] || ''}`.toUpperCase() ||
    (user?.email?.[0] || '?').toUpperCase()
  const createdAt = user?.created_at ? new Date(user.created_at) : null
  const createdAtLabel =
    createdAt && !Number.isNaN(createdAt.getTime()) ? formatDate(createdAt) : null

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({
        email: data.email !== user?.email ? data.email : undefined,
        data: { nombre: data.nombre, apellido: data.apellido },
      })
      if (error) throw error
      toast.success('Perfil actualizado correctamente')
    } catch (err) {
      toast.error(err.message || 'Error al actualizar perfil')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async () => {
    if (passwordData.password !== passwordData.confirm) {
      toast.error('Las contraseñas no coinciden')
      return
    }
    if (passwordData.password.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres')
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({ password: passwordData.password })
      if (error) throw error
      toast.success('Contraseña actualizada correctamente')
      setPasswordOpen(false)
      setPasswordData({ password: '', confirm: '' })
    } catch (err) {
      toast.error(err.message || 'Error al cambiar la contraseña')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        eyebrow="Cuenta"
        title="Mi perfil"
        description="Gestioná tus datos personales y la seguridad de tu cuenta."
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

            <h2 className="mt-3 text-lg font-bold leading-tight">{displayName}</h2>
            <p className="mt-0.5 max-w-full truncate text-sm text-muted-foreground">
              {user?.email}
            </p>

            <Badge
              variant="outline"
              className="mt-3 gap-1.5 border-primary/30 bg-primary/5 font-medium text-primary"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Administrador
            </Badge>

            {createdAtLabel && (
              <>
                <Separator className="my-4" />
                <div className="flex w-full items-center gap-3 text-left">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Calendar className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                      Cuenta creada
                    </p>
                    <p className="truncate text-sm font-medium">{createdAtLabel}</p>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3 sm:space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4" />
                Información personal
              </CardTitle>
              <CardDescription>Actualizá tus datos de cuenta.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="nombre">Nombre</Label>
                    <Input id="nombre" className="h-11 rounded-xl" {...register('nombre')} />
                    {errors.nombre && (
                      <p className="text-xs text-destructive">{errors.nombre.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="apellido">Apellido</Label>
                    <Input id="apellido" className="h-11 rounded-xl" {...register('apellido')} />
                    {errors.apellido && (
                      <p className="text-xs text-destructive">{errors.apellido.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    className="h-11 rounded-xl opacity-60"
                    {...register('email')}
                    disabled
                  />
                  <p className="text-xs text-muted-foreground">
                    El email se gestiona desde Supabase Auth.
                  </p>
                </div>

                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Guardar cambios
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4" />
                Seguridad
              </CardTitle>
              <CardDescription>Cambiá la contraseña de acceso al panel.</CardDescription>
            </CardHeader>
            <CardContent>
              {passwordOpen ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handlePasswordChange()
                  }}
                  className="space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <PasswordField
                      id="password"
                      label="Nueva contraseña"
                      value={passwordData.password}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, password: e.target.value })
                      }
                      visible={showPassword}
                      onToggle={() => setShowPassword((value) => !value)}
                      autoComplete="new-password"
                    />
                    <PasswordField
                      id="confirm"
                      label="Confirmar contraseña"
                      value={passwordData.confirm}
                      onChange={(e) =>
                        setPasswordData({ ...passwordData, confirm: e.target.value })
                      }
                      visible={showConfirm}
                      onToggle={() => setShowConfirm((value) => !value)}
                      autoComplete="new-password"
                    />
                  </div>

                  <p className="text-xs text-muted-foreground">
                    Usá al menos 6 caracteres y una combinación difícil de adivinar.
                  </p>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Button type="submit" disabled={loading}>
                      {loading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <KeyRound className="h-4 w-4" />
                      )}
                      Actualizar contraseña
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => {
                        setPasswordOpen(false)
                        setPasswordData({ password: '', confirm: '' })
                      }}
                      disabled={loading}
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-3 rounded-xl border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Lock className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Contraseña</p>
                      <p className="text-xs text-muted-foreground">
                        Actualizá tu clave de acceso cuando lo necesites.
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => setPasswordOpen(true)}>
                    Cambiar contraseña
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
