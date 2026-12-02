import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, Eye, Users, Loader2, X } from 'lucide-react'
import { socioSchema } from '@/schemas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import DataTable from '@/components/DataTable'
import PageHeader from '@/components/PageHeader'
import EstadoBadge from '@/components/EstadoBadge'
import { Card, CardContent } from '@/components/ui/card'
import { useDebounce } from '@/hooks/useDebounce'
import { useSocios, useCreateSocio, useUpdateSocio, useDeleteSocio } from '@/hooks/useSocios'

function initials(socio) {
  return `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() || '?'
}

export default function Socios() {
  const [modalOpen, setModalOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState(null)
  const [search, setSearch] = useState('')
  const [editingSocio, setEditingSocio] = useState(null)
  const [page, setPage] = useState(1)
  const limit = 10

  const debouncedSearch = useDebounce(search, 300)

  const { data, isLoading, isError, refetch } = useSocios({
    search: debouncedSearch,
    page,
    limit,
  })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(socioSchema),
  })

  const resetForm = () => {
    reset()
    setEditingSocio(null)
  }

  const closeForm = () => {
    setModalOpen(false)
    resetForm()
  }

  const openCreate = () => {
    resetForm()
    setModalOpen(true)
  }

  const createMutation = useCreateSocio({ onSuccess: closeForm })
  const updateMutation = useUpdateSocio({ onSuccess: closeForm })
  const deleteMutation = useDeleteSocio({ onSuccess: () => setDeleteDialog(null) })

  const isSaving = createMutation.isPending || updateMutation.isPending

  const onSubmit = (data) => {
    if (editingSocio) {
      updateMutation.mutate({ id: editingSocio.id, ...data })
    } else {
      createMutation.mutate(data)
    }
  }

  const handleEdit = (socio) => {
    setEditingSocio(socio)
    reset({
      dni: socio.dni,
      nombre: socio.nombre,
      apellido: socio.apellido,
      email: socio.email,
      telefono: socio.telefono || '',
      fechaNacimiento: socio.fechaNacimiento
        ? new Date(socio.fechaNacimiento).toISOString().split('T')[0]
        : '',
    })
    setModalOpen(true)
  }

  const socios = data?.data || []
  const pagination = data?.pagination
  const total = pagination?.total ?? socios.length

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        eyebrow="Panel administrativo"
        title="Socios"
        description={`${total} ${total === 1 ? 'socio registrado' : 'socios registrados'} en el club.`}
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nuevo socio
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar por nombre, apellido, DNI o email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              className="h-10 rounded-xl pl-10 pr-10"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch('')
                  setPage(1)
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4 shrink-0" />
            <span>
              {debouncedSearch
                ? `Resultados para “${debouncedSearch}”`
                : `Mostrando ${socios.length} de ${total}`}
            </span>
          </div>
        </CardContent>
      </Card>

      <DataTable
        loading={isLoading}
        error={isError}
        onRetry={refetch}
        skeleton={{ rows: 6, cols: 6 }}
        isEmpty={socios.length === 0}
        emptyState={{
          icon: Users,
          title: 'No se encontraron socios',
          description: debouncedSearch
            ? 'No hay resultados para tu búsqueda.'
            : 'Todavía no hay socios registrados.',
          action: !debouncedSearch ? { label: 'Crear socio', onClick: openCreate } : undefined,
        }}
        pagination={pagination}
        onPageChange={setPage}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Socio</TableHead>
              <TableHead>DNI</TableHead>
              <TableHead className="hidden md:table-cell">Email</TableHead>
              <TableHead className="hidden sm:table-cell">Teléfono</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {socios.map((socio) => (
              <TableRow key={socio.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {initials(socio)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {socio.nombre} {socio.apellido}
                      </p>
                      <p className="truncate text-xs text-muted-foreground md:hidden">
                        {socio.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums text-muted-foreground">{socio.dni}</TableCell>
                <TableCell className="hidden max-w-[16rem] truncate text-muted-foreground md:table-cell">
                  {socio.email}
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {socio.telefono || '—'}
                </TableCell>
                <TableCell>
                  <EstadoBadge activo={socio.activo} />
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      asChild
                      className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary"
                      title="Ver ficha"
                    >
                      <Link to={`/admin/socios/${socio.id}`}>
                        <Eye className="h-4 w-4" />
                        <span className="sr-only">Ver ficha de {socio.nombre}</span>
                      </Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:bg-accent hover:text-foreground"
                      onClick={() => handleEdit(socio)}
                      title="Editar socio"
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Editar a {socio.nombre}</span>
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeleteDialog(socio)}
                      title="Dar de baja"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Dar de baja a {socio.nombre}</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </DataTable>

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          setModalOpen(open)
          if (!open) resetForm()
        }}
      >
        <DialogContent className="sm:max-w-lg sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>{editingSocio ? 'Editar socio' : 'Nuevo socio'}</DialogTitle>
            <DialogDescription>
              {editingSocio
                ? 'Actualizá los datos personales del socio.'
                : 'Completá los datos para dar de alta un nuevo socio.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dni">DNI</Label>
                <Input id="dni" className="h-10 rounded-xl" {...register('dni')} />
                {errors.dni && <p className="text-xs text-destructive">{errors.dni.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre</Label>
                <Input id="nombre" className="h-10 rounded-xl" {...register('nombre')} />
                {errors.nombre && (
                  <p className="text-xs text-destructive">{errors.nombre.message}</p>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="apellido">Apellido</Label>
              <Input id="apellido" className="h-10 rounded-xl" {...register('apellido')} />
              {errors.apellido && (
                <p className="text-xs text-destructive">{errors.apellido.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" className="h-10 rounded-xl" {...register('email')} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="telefono">Teléfono</Label>
                <Input id="telefono" className="h-10 rounded-xl" {...register('telefono')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fechaNacimiento">Fecha de nacimiento</Label>
                <Input
                  id="fechaNacimiento"
                  type="date"
                  className="h-10 rounded-xl"
                  {...register('fechaNacimiento')}
                />
              </div>
            </div>
            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
              <Button type="button" variant="secondary" onClick={closeForm} disabled={isSaving}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingSocio ? 'Guardar cambios' : 'Crear socio'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteDialog} onOpenChange={() => setDeleteDialog(null)}>
        <DialogContent className="sm:max-w-md sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Dar de baja socio</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer. El socio dejará de tener acceso al portal.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <Trash2 className="h-4 w-4" />
            </span>
            <p className="text-sm text-muted-foreground">
              ¿Confirmás la baja de{' '}
              <span className="font-semibold text-foreground">
                {deleteDialog?.nombre} {deleteDialog?.apellido}
              </span>
              ?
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
