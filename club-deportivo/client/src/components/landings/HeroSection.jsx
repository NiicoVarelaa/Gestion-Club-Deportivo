import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CalendarDays, ShieldCheck, Wallet, ChevronDown } from 'lucide-react'

const highlights = [
  {
    icon: CalendarDays,
    title: 'Disciplinas todo el año',
    description: 'Actividades para todas las edades y niveles.',
  },
  {
    icon: Wallet,
    title: 'Cuotas claras',
    description: 'Consultá y pagá tus cuotas desde el portal.',
  },
  {
    icon: ShieldCheck,
    title: 'Comunidad segura',
    description: 'Profesionales certificados y espacios cuidados.',
  },
]

export default function HeroSection() {
  return (
    <section className="relative isolate flex min-h-[calc(100dvh-4rem)] items-center overflow-hidden bg-gradient-to-br from-sidebar via-sidebar to-sidebar-accent text-sidebar-foreground">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/club.webp')" }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-br from-sidebar/95 via-sidebar/85 to-sidebar-accent/90"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-primary/30 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
        style={{
          backgroundImage:
            'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative z-10 container mx-auto grid items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_420px] lg:py-20">
        <div className="max-w-2xl">
          <motion.span
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-inset ring-white/20 backdrop-blur-sm"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Inscripciones abiertas · San Miguel de Tucumán
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl"
          >
            Tu club,
            <br />
            <span className="bg-gradient-to-r from-white via-sky-200 to-cyan-200 bg-clip-text text-transparent">
              tu comunidad
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-5 max-w-xl text-base leading-7 text-sidebar-foreground/80 sm:text-lg"
          >
            Entrená, competí y crecé con GesClub. Más de 10 disciplinas, una cuota simple y un
            portal para gestionar todo desde donde estés.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-8 flex flex-col gap-3 sm:flex-row"
          >
            <Link
              to="/registro"
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-sidebar shadow-lg shadow-black/10 transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              Asociarme ahora
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#deportes"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold ring-1 ring-inset ring-white/25 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              Ver deportes
            </a>
          </motion.div>

          <motion.dl
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-10 grid gap-4 border-t border-white/15 pt-8 sm:grid-cols-3"
          >
            {highlights.map(({ icon: Icon, title, description }) => (
              <div key={title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-inset ring-white/15">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <dt className="text-sm font-semibold">{title}</dt>
                  <dd className="mt-0.5 text-xs leading-5 text-sidebar-foreground/70">
                    {description}
                  </dd>
                </div>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 32, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="relative hidden lg:block"
        >
          <div className="absolute -inset-4 rounded-[2rem] bg-white/5 blur-2xl" aria-hidden="true" />
          <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-sidebar-foreground/70">
                  Portal del socio
                </p>
                <p className="mt-1 text-lg font-bold">Todo en un solo lugar</p>
              </div>
              <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                Online
              </span>
            </div>

            <div className="mt-6 space-y-3">
              {[
                { label: 'Cuotas y pagos', value: 'Al día', tone: 'text-emerald-300' },
                { label: 'Disciplinas', value: '3 activas', tone: 'text-sky-200' },
                { label: 'Próximo vencimiento', value: '10 de cada mes', tone: 'text-white' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <span className="text-sm text-sidebar-foreground/75">{row.label}</span>
                  <span className={`text-sm font-semibold ${row.tone}`}>{row.value}</span>
                </div>
              ))}
            </div>

            <Link
              to="/portal"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white/95 px-4 py-3 text-sm font-semibold text-sidebar transition-colors hover:bg-white"
            >
              Entrar a mi cuenta
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </div>

      <motion.a
        href="#deportes"
        aria-label="Bajar a deportes"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 rounded-full p-2 text-white/60 transition-colors hover:text-white sm:block"
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="h-6 w-6" />
      </motion.a>
    </section>
  )
}
