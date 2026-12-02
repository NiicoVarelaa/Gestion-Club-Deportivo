import { createElement } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Bike,
  Dumbbell,
  Target,
  Trophy,
  Users,
  Waves,
} from 'lucide-react'
import { formatCurrency } from '@/lib/utils'
import { useDeportes } from '@/hooks/useDeportes'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { CardSkeleton } from '@/components/Skeleton'
import EmptyState from '@/components/EmptyState'

const sportIcons = [
  { match: ['futbol', 'fútbol'], icon: Trophy },
  { match: ['natacion', 'natación', 'pileta'], icon: Waves },
  { match: ['basquet', 'básquet', 'basket'], icon: Dumbbell },
  { match: ['ciclismo', 'bici'], icon: Bike },
  { match: ['tenis', 'padel', 'pádel'], icon: Target },
  { match: ['voley', 'vóley', 'volley'], icon: Activity },
]

function iconFor(nombre = '') {
  const key = nombre.toLowerCase()
  return sportIcons.find(({ match }) => match.some((word) => key.includes(word)))?.icon || Trophy
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.1, 0.25, 1] },
  },
}

function SportCard({ deporte }) {
  return (
    <motion.div variants={cardVariants} className="h-full">
      <Card className="group relative flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
        <span
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary to-sidebar-accent"
          aria-hidden="true"
        />
        <CardContent className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              {createElement(iconFor(deporte.nombre), { className: 'h-6 w-6' })}
            </span>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-400">
              Inscripciones abiertas
            </span>
          </div>

          <h3 className="mt-4 text-lg font-semibold tracking-tight">{deporte.nombre}</h3>
          <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
            {deporte.descripcion || 'Sumate a esta disciplina y entrená con el club.'}
          </p>

          <div className="mt-4 flex items-end justify-between gap-3 border-t pt-4">
            <div>
              <p className="text-xl font-bold tabular-nums">
                {formatCurrency(parseFloat(deporte.cuotaMensual) || 0)}
              </p>
              <p className="text-[11px] text-muted-foreground">cuota mensual</p>
            </div>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span className="tabular-nums">{deporte._count?.inscripciones || 0}</span>
            </span>
          </div>

          <Link
            to="/registro"
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl border border-input px-4 py-2.5 text-sm font-semibold transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Quiero inscribirme
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default function SportsGrid() {
  const { data: deportes = [], isLoading, isError, refetch } = useDeportes({ activo: 'true' })

  return (
    <section id="deportes" className="scroll-mt-16 bg-muted/40 py-16 sm:py-20 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs font-semibold text-primary shadow-sm">
            <Trophy className="h-3.5 w-3.5" />
            Nuestras disciplinas
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Elegí tu <span className="text-primary">deporte</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            Estas son las disciplinas activas del club. Todas incluyen acceso a las instalaciones y
            acompañamiento de profesores.
          </p>
        </motion.div>

        <div className="mt-12">
          {isLoading ? (
            <CardSkeleton count={6} />
          ) : isError ? (
            <Card>
              <EmptyState
                icon={Trophy}
                title="No pudimos cargar las disciplinas"
                description="Revisá tu conexión e intentá de nuevo."
                action={{ label: 'Reintentar', onClick: () => refetch() }}
                className="py-14"
              />
            </Card>
          ) : deportes.length === 0 ? (
            <Card>
              <EmptyState
                icon={Trophy}
                title="Todavía no hay disciplinas publicadas"
                description="Escribinos y te contamos qué actividades están disponibles."
                action={{ label: 'Contactarnos', href: '/contacto' }}
                className="py-14"
              />
            </Card>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              {deportes.slice(0, 6).map((deporte) => (
                <SportCard key={deporte.id} deporte={deporte} />
              ))}
            </motion.div>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="mt-12 flex flex-col items-center justify-center gap-3 rounded-2xl border bg-background p-6 text-center sm:flex-row sm:justify-between sm:text-left"
        >
          <div>
            <p className="font-semibold">¿Querés ver todas las actividades?</p>
            <p className="text-sm text-muted-foreground">
              Creá tu cuenta y elegí las disciplinas que quieras.
            </p>
          </div>
          <Button asChild>
            <Link to="/registro">
              Empezar ahora
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
