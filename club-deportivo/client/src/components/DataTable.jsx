import { AlertTriangle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { TableSkeleton } from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'
import Pagination from '@/components/Pagination'

export default function DataTable({
  loading,
  error,
  onRetry,
  skeleton = {},
  isEmpty,
  emptyState,
  pagination,
  onPageChange,
  children,
}) {
  const { rows = 5, cols = 4 } = skeleton

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        {loading ? (
          <TableSkeleton rows={rows} cols={cols} />
        ) : error ? (
          <EmptyState
            icon={AlertTriangle}
            title="No pudimos cargar los datos"
            description="Revisá tu conexión e intentá de nuevo."
            action={onRetry ? { label: 'Reintentar', onClick: onRetry } : undefined}
          />
        ) : isEmpty ? (
          <EmptyState
            icon={emptyState?.icon}
            title={emptyState?.title}
            description={emptyState?.description}
            action={emptyState?.action}
          />
        ) : (
          <>
            <div className="overflow-x-auto">{children}</div>
            {pagination && (
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                total={pagination.total}
                onPageChange={onPageChange}
              />
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
