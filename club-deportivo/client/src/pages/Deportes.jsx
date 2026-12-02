import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { deporteSchema } from '@/schemas'
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Trophy,
  Loader2,
  CheckCircle2,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { CardSkeleton } from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import EstadoBadge from '@/components/EstadoBadge'
import { useDeportes, useCreateDeporte, useUpdateDeporte, useDeleteDeporte } from '@/hooks/useDeportes'

export default function Deportes() {
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState(null)
  const [editingDeporte, setEditingDeporte] = useState(null)

  const { data: deportes = [], isLoading, isError, refetch } = useDeportes()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(deporteSchema),
  })

  const resetForm = () => {
    reset()
    setEditingDeporte(null)
  }

  const closeForm = () => {
    setModalOpen(false)
    resetForm()
  }

  const openCreate = () => {
    resetForm()
    setModalOpen(true)
  }

  const createMutation = useCreateDeporte({ onSuccess: closeForm })
  const updateMutation = useUpdateDeporte({ onSuccess: closeForm })
  const deleteMutation = useDeleteDeporte({ onSuccess: () => setDeleteDialog(null) })

  const isSaving = createMutation.isPending || updateMutation.isPending

  const onSubmit = (data) => {
    if (editingDeporte) {
      updateMutation.mutate({ id: editingDeporte.id, ...data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleEdit = (deporte) => {
    setEditingDeporte(deporte)
    reset({
      nombre: deporte.nombre,
      descripcion: deporte.descripcion || '',
      cuotaMensual: deporte.cuotaMensual.toString(),
    })
    setModalOpen(true)
  }

  const activos = deportes.filter((d) => d.activo).length
  const inactivos = deportes.length - activos
  const inscripciones = deportes.reduce((sum, d) => sum + (d._count?.inscripciones || 0), 0)

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        eyebrow="Panel administrativo"
        title="Deportes"
        description={`${deportes.length} ${deportes.length === 1 ? 'disciplina cargada' : 'disciplinas cargadas'} · ${activos} ${activos === 1 ? 'activa' : 'activas'}.`}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nuevo deporte
          </Button>
        }
      />

      {isLoading ? (
        <CardSkeleton count={6} />
      ) : isError ? (
        <Card>
          <EmptyState
            icon={Trophy}
            title="No pudimos cargar los deportes"
            description="Revisá tu conexión e intentá de nuevo."
            action={{ label: 'Reintentar', onClick: () => refetch() }}
            className="py-14"
          />
        </Card>
      ) : deportes.length === 0 ? (
        <Card>
          <EmptyState
            icon={Trophy}
            title="No hay deportes"
            description="Todavía no se cargaron deportes en el sistema."
            action={{ label: 'Crear deporte', onClick: openCreate }}
            className="py-14"
          />
        </Card>
      ) : (
        <>
          <section className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <StatCard
              icon={Trophy}
              label="Deportes cargados"
              value={deportes.length}
              detail="Disciplinas disponibles en el club"
              iconClass="bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400"
              barClass="bg-blue-500"
            />
            <StatCard
              icon={CheckCircle2}
              label="Deportes activos"
              value={activos}
              detail={`${inactivos} ${inactivos === 1 ? 'inactivo' : 'inactivos'}`}
              iconClass="bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400"
              barClass="bg-emerald-500"
            />
            <StatCard
              icon={Users}
              label="Inscripciones"
              value={inscripciones}
              detail="Socios inscriptos en disciplinas"
              iconClass="bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400"
              barClass="bg-violet-500"
            />
          </section>

          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {deportes.map((deporte) => (
              <Card
                key={deporte.id}
                className="group relative overflow-hidden transition-shadow hover:shadow-md"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-sidebar-accent"
                  aria-hidden="true"
                />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="rounded-xl bg-primary/10 p-3 text-primary">
                      <Trophy className="h-5 w-5" />
                    </span>
                    <EstadoBadge activo={deporte.activo} />
                  </div>

                  <h3 className="mt-4 text-base font-semibold">{deporte.nombre}</h3>
                  <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
                    {deporte.descripcion || 'Sin descripción.'}
                  </p>

                  <div className="mt-4 flex items-end justify-between gap-3 border-t pt-3">
                    <div>
                      <p className="text-lg font-bold tabular-nums">
                        {formatCurrency(deporte.cuotaMensual)}
                      </p>
                      <p className="text-[11px] text-muted-foreground">cuota mensual</p>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      <span className="tabular-nums">
                        {deporte._count?.inscripciones || 0} inscriptos
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:bg-accent hover:text-foreground"
                      onClick={() => handleEdit(deporte)}
                      title="Editar deporte"
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Editar {deporte.nombre}</span>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeleteDialog(deporte)}
                      title="Dar de baja"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Dar de baja {deporte.nombre}</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open)
          if (!open) resetForm()
        }}
      >
        <DialogContent className="sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingDeporte ? 'Editar deporte' : 'Nuevo deporte'}</DialogTitle>
            <DialogDescription>
              {editingDeporte
                ? 'Actualizá la información de la disciplina.'
                : 'Cargá una nueva disciplina con su cuota mensual.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre</Label>
              <Input
                id="nombre"
                className="h-10 rounded-xl"
                {...register('nombre')}
                placeholder="Ej: Fútbol, Natación"
              />
              {errors.nombre && (
                <p className="text-xs text-destructive">{errors.nombre.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Input
                id="descripcion"
                className="h-10 rounded-xl"
                {...register('descripcion')}
                placeholder="Breve descripción de la disciplina"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cuotaMensual">Cuota mensual ($)</Label>
              <Input
                id="cuotaMensual"
                type="number"
                step="0.01"
                className="h-10 rounded-xl"
                {...register('cuotaMensual')}
              />
              {errors.cuotaMensual && (
                <p className="text-xs text-destructive">{errors.cuotaMensual.message}</p>
              )}
            </div>
            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="secondary" onClick={closeForm} disabled={isSaving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingDeporte ? 'Guardar cambios' : 'Crear deporte'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <DialogContent className="sm:max-w-md sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Dar de baja deporte</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer y afecta a las inscripciones asociadas.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="h-4 w-4" />
            </span>
            <p className="text-sm text-muted-foreground">
              ¿Confirmás la baja de{' '}
              <span className="font-semibold text-foreground">{deleteDialog?.nombre}</span>?
            </p>
          </div>

          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setDeleteDialog(null)}
              disabled={deleteMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => deleteMutation.mutate(deleteDialog.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Dar de baja
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
