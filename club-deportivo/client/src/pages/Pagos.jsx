import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { pagoSchema } from '@/schemas'
import {
  Plus,
  AlertTriangle,
  RefreshCw,
  CreditCard,
  FileDown,
  Loader2,
} from 'lucide-react'
import { formatCurrency, formatDate, MESES, selectClassName, cn } from '@/lib/utils'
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
import EstadoPagoBadge from '@/components/EstadoPagoBadge'
import SocioSelect from '@/components/SocioSelect'
import { exportToPDF, exportToExcel, pagosExportColumns, formatPagoForExport } from '@/lib/export'
import { usePagos, useDeudas, useCreatePago, useGenerateCuotas } from '@/hooks/usePagos'
import { useSocioOptions } from '@/hooks/useSocios'
import { useDeportes } from '@/hooks/useDeportes'

const FILTROS = [
  { value: '', label: 'Todos' },
  { value: 'PENDIENTE', label: 'Pendientes' },
  { value: 'VENCIDO', label: 'Vencidos' },
  { value: 'PAGADO', label: 'Pagados' },
]

function initials(socio) {
  return `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() || '?'
}

export default function Pagos() {
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedSocio, setSelectedSocio] = useState(null)
  const [filterEstado, setFilterEstado] = useState('')
  const [page, setPage] = useState(1)
  const [socioSelectKey, setSocioSelectKey] = useState(0)
  const limit = 15

  const now = new Date()
  const currentMes = now.getMonth() + 1
  const currentAnio = now.getFullYear()

  const { data: pagosData, isLoading, isError, refetch } = usePagos({
    estado: filterEstado,
    page,
    limit,
  })

  const { data: sociosList = [] } = useSocioOptions()
  const { data: deportesList = [] } = useDeportes({ activo: 'true' })
  const { data: deudas } = useDeudas(selectedSocio)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(pagoSchema),
    defaultValues: {
      mes: currentMes,
      anio: currentAnio,
    },
  })

  const createMutation = useCreatePago({
    onSuccess: () => {
      setModalOpen(false)
      resetDialog()
    },
  })

  const generateMutation = useGenerateCuotas()

  const onSubmit = (data) => {
    createMutation.mutate(data)
  }

  const selectSocio = (socio) => {
    setSelectedSocio(socio.id)
    setValue('socioId', socio.id)
  }

  const clearSocio = () => {
    setSelectedSocio(null)
    setValue('socioId', '')
  }

  const pagos = pagosData?.data || []
  const pagination = pagosData?.pagination
  const total = pagination?.total ?? pagos.length

  const resetDialog = () => {
    reset()
    setSelectedSocio(null)
    setSocioSelectKey((k) => k + 1)
  }

  const handleExportPDF = () => {
    const cols = pagosExportColumns()
    const rows = pagos.map(formatPagoForExport)
    exportToPDF({ title: 'Reporte de Pagos', columns: cols, rows, filename: 'pagos' })
    toast.success('PDF exportado correctamente')
  }

  const handleExportExcel = () => {
    const cols = pagosExportColumns()
    const rows = pagos.map(formatPagoForExport)
    exportToExcel({ columns: cols, rows, filename: 'pagos' })
    toast.success('Excel exportado correctamente')
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <PageHeader
        eyebrow="Panel administrativo"
        title="Pagos"
        description="Gestión de cuotas, cobros y vencimientos del club."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPDF}
              disabled={pagos.length === 0}
            >
              <FileDown className="h-4 w-4" />
              PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportExcel}
              disabled={pagos.length === 0}
            >
              <FileDown className="h-4 w-4" />
              Excel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => generateMutation.mutate()}
              disabled={generateMutation.isPending}
            >
              <RefreshCw
                className={cn('h-4 w-4', generateMutation.isPending && 'animate-spin')}
              />
              Generar cuotas
            </Button>
            <Button
              size="sm"
              onClick={() => {
                resetDialog()
                setModalOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Registrar pago
            </Button>
          </>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0"
            role="group"
            aria-label="Filtrar pagos por estado"
          >
            {FILTROS.map(({ value, label }) => (
              <Button
                key={value}
                variant={filterEstado === value ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setFilterEstado(value)
                  setPage(1)
                }}
                aria-pressed={filterEstado === value}
                className="shrink-0 rounded-full"
              >
                {label}
              </Button>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">
            Mostrando <span className="font-semibold text-foreground">{pagos.length}</span> de{' '}
            <span className="font-semibold text-foreground">{total}</span> pagos
          </p>
        </CardContent>
      </Card>

      <DataTable
        loading={isLoading}
        error={isError}
        onRetry={refetch}
        skeleton={{ rows: 8, cols: 6 }}
        isEmpty={pagos.length === 0}
        emptyState={{
          icon: CreditCard,
          title: 'No hay pagos registrados',
          description: filterEstado
            ? 'No hay pagos con ese estado.'
            : 'Todavía no se registraron pagos en el sistema.',
          action: !filterEstado
            ? { label: 'Generar cuotas', onClick: () => generateMutation.mutate() }
            : undefined,
        }}
        pagination={pagination}
        onPageChange={setPage}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Socio</TableHead>
              <TableHead className="hidden sm:table-cell">Deporte</TableHead>
              <TableHead>Periodo</TableHead>
              <TableHead>Monto</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="hidden md:table-cell">Fecha de pago</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagos.map((pago) => (
              <TableRow key={pago.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                      {initials(pago.socio)}
                    </span>
                    <span className="truncate font-medium">
                      {pago.socio?.nombre} {pago.socio?.apellido}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="hidden text-muted-foreground sm:table-cell">
                  {pago.deporte?.nombre || '—'}
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {MESES[pago.mes - 1]?.slice(0, 3)} {pago.anio}
                </TableCell>
                <TableCell className="whitespace-nowrap font-semibold tabular-nums">
                  {formatCurrency(pago.monto)}
                </TableCell>
                <TableCell>
                  <EstadoPagoBadge estado={pago.estado} />
                </TableCell>
                <TableCell className="hidden whitespace-nowrap text-muted-foreground md:table-cell">
                  {pago.fechaPago ? formatDate(pago.fechaPago) : '—'}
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
          if (!open) resetDialog()
        }}
      >
        <DialogContent className="sm:max-w-lg sm:rounded-2xl">
          <DialogHeader>
            <DialogTitle>Registrar pago</DialogTitle>
            <DialogDescription>
              Cargá el cobro de una cuota y quedará reflejado en la cuenta del socio.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <SocioSelect
                key={socioSelectKey}
                socios={sociosList}
                value={selectedSocio}
                onSelect={selectSocio}
                onClear={clearSocio}
                error={errors.socioId?.message}
              />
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
                      {d.nombre}
                    </option>
                  ))}
                </select>
                {errors.deporteId && (
                  <p className="text-xs text-destructive">{errors.deporteId.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="mes">Mes</Label>
                <select id="mes" {...register('mes')} className={selectClassName}>
                  {MESES.map((mes, i) => (
                    <option key={i} value={i + 1}>
                      {mes.slice(0, 3)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="anio">Año</Label>
                <Input id="anio" type="number" className="h-10 rounded-xl" {...register('anio')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monto">Monto ($)</Label>
                <Input
                  id="monto"
                  type="number"
                  step="0.01"
                  className="h-10 rounded-xl"
                  {...register('monto')}
                />
                {errors.monto && (
                  <p className="text-xs text-destructive">{errors.monto.message}</p>
                )}
              </div>
            </div>

            {deudas?.deudasPorDeporte?.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/60 dark:bg-amber-950/40">
                <div className="mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h4 className="text-sm font-semibold text-amber-800 dark:text-amber-300">
                    Deudas pendientes del socio
                  </h4>
                </div>
                <div className="space-y-1.5">
                  {deudas.deudasPorDeporte.map((d) => (
                    <div key={d.deporteId} className="flex justify-between gap-3 text-sm">
                      <span className="text-amber-800 dark:text-amber-300">{d.deporteNombre}</span>
                      <span className="font-medium tabular-nums text-amber-900 dark:text-amber-200">
                        {formatCurrency(d.totalDeuda)} ({d.cantidadMeses} meses)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <DialogFooter className="flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setModalOpen(false)
                  resetDialog()
                }}
                disabled={createMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {createMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Registrar pago
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
