import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { inscripcionSchema } from '@/schemas'
import {
  Plus,
  Trash2,
  User,
  Trophy,
  FileText,
  FileDown,
  Loader2,
} from 'lucide-react'
import { formatDate, selectClassName } from '@/lib/utils'
import { Button } from '@/components/ui/button'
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
import { exportToPDF, exportToExcel, inscripcionesExportColumns, formatInscripcionForExport } from '@/lib/export'
import { useInscripciones, useCreateInscripcion, useCancelInscripcion } from '@/hooks/useInscripciones'
import { useSocioOptions } from '@/hooks/useSocios'
import { useDeportes } from '@/hooks/useDeportes'

function initials(socio) {
  return `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() || '?'
}

export default function Inscripciones() {
  const [modalOpen, setModalOpen] = useState(false)
  const [cancelDialog, setCancelDialog] = useState(null)
  const [page, setPage] = useState(1)
  const limit = 10

  const { data: inscripciones, isLoading, isError, refetch } = useInscripciones({ page, limit })

  const { data: sociosList = [] } = useSocioOptions()
  const { data: deportesList = [] } = useDeportes({ activo: 'true' })

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(inscripcionSchema),
  })

  const createMutation = useCreateInscripcion({
    onSuccess: () => {
      setModalOpen(false)
      reset()
    },
  })

  const cancelMutation = useCancelInscripcion({
    onSuccess: () => setCancelDialog(null),
  })

  const onSubmit = (data) => {
    createMutation.mutate(data)
  }

  const list = inscripciones?.data || []
  const pagination = inscripciones?.pagination
  const total = pagination?.total ?? list.length

  const openCreate = () => {
    reset()
    setModalOpen(true)
  }

  const handleExportPDF = () => {
    const cols = inscripcionesExportColumns()
    const rows = list.map(formatInscripcionForExport)
    exportToPDF({ title: 'Reporte de Inscripciones', columns: cols, rows, filename: 'inscripciones' })
    toast.success('PDF exportado correctamente')
  }

  const handleExportExcel = () => {
    const cols = inscripcionesExportColumns()
    const rows = list.map(formatInscripcionForExport)
    exportToExcel({ columns: cols, rows, filename: 'inscripciones' })
    toast.success('Excel exportado correctamente')
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        eyebrow="Panel administrativo"
        title="Inscripciones"
        description="Altas de socios en las distintas disciplinas del club."
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" />
            Nueva inscripción
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                {total} {total === 1 ? 'inscripción activa' : 'inscripciones activas'}
              </p>
              <p className="text-xs text-muted-foreground">
                Mostrando {list.length} en esta página
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              disabled={list.length === 0}
            >
              <FileDown className="h-4 w-4" />
              PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              disabled={list.length === 0}
            >
              <FileDown className="h-4 w-4" />
              Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      <DataTable
        loading={isLoading}
        error={isError}
        onRetry={refetch}
        skeleton={{ rows: 5, cols: 5 }}
        isEmpty={list.length === 0}
        emptyState={{
          icon: FileText,
          title: 'No hay inscripciones',
          description: 'Todavía no se registraron inscripciones en el sistema.',
          action: { label: 'Nueva inscripción', onClick: openCreate },
        }}
        pagination={pagination}
        onPageChange={setPage}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Socio</TableHead>
              <TableHead>Deporte</TableHead>
              <TableHead className="hidden sm:table-cell">Fecha de inscripción</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.map((insc) => (
              <TableRow key={insc.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {initials(insc.socio)}
                    </span>
                    <span className="truncate font-medium">
                      {insc.socio?.nombre} {insc.socio?.apellido}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <Trophy className="h-4 w-4" />
                    </span>
                    <span className="truncate">{insc.deporte?.nombre}</span>
                  </div>
                </TableCell>
                <TableCell className="hidden whitespace-nowrap text-muted-foreground sm:table-cell">
                  {formatDate(insc.fechaInscripcion)}
                </TableCell>
                <TableCell>
                  <EstadoBadge activo activeLabel="Activa" inactiveLabel="Inactiva" />
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    onClick={() => setCancelDialog(insc)}
                    title="Cancelar inscripción"
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">
                      Cancelar inscripción de {insc.socio?.nombre} en {insc.deporte?.nombre}
                    </span>
                  </Button>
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
          if (!open) reset()
        }}
      >
        <DialogContent className="sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Nueva inscripción</DialogTitle>
            <DialogDescription>
              Elegí el socio y la disciplina a la que querés inscribirlo.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="socioId">Socio</Label>
              <select
                id="socioId"
                {...register('socioId')}
                className={selectClassName}
                defaultValue=""
              >
                <option value="" disabled>
                  Seleccionar socio
                </option>
                {sociosList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre} {s.apellido} - DNI: {s.dni}
                  </option>
                ))}
              </select>
              {errors.socioId && (
                <p className="text-xs text-destructive">{errors.socioId.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="deporteId">Deporte</Label>
              <select
                id="deporteId"
                {...register('deporteId')}
                className={selectClassName}
                defaultValue=""
              >
                <option value="" disabled>
                  Seleccionar deporte
                </option>
                {deportesList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.nombre} - {d.cuotaMensual}/mes
                  </option>
                ))}
              </select>
              {errors.deporteId && (
                <p className="text-xs text-destructive">{errors.deporteId.message}</p>
              )}
            </div>
            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setModalOpen(false)
                  reset()
                }}
                disabled={createMutation.isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Inscribir
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!cancelDialog} onOpenChange={() => setCancelDialog(null)}>
        <DialogContent className="sm:max-w-md sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Cancelar inscripción</DialogTitle>
            <DialogDescription>
              Esta acción no se puede deshacer y dará de baja al socio de la disciplina.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <User className="h-4 w-4" />
            </span>
            <p className="text-sm text-muted-foreground">
              ¿Cancelar la inscripción de{' '}
              <span className="font-semibold text-foreground">
                {cancelDialog?.socio?.nombre} {cancelDialog?.socio?.apellido}
              </span>{' '}
              en{' '}
              <span className="font-semibold text-foreground">
                {cancelDialog?.deporte?.nombre}
              </span>
              ?
            </p>
          </div>

          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setCancelDialog(null)}
              disabled={cancelMutation.isPending}
            >
              Volver
            </Button>
            <Button
              variant="destructive"
              onClick={() => cancelMutation.mutate(cancelDialog.id)}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Confirmar cancelación
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
