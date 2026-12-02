import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Heart, Medal, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const benefits = [
  {
    icon: Heart,
    title: 'Salud y bienestar',
    description:
      'Accedé a todas las disciplinas con una cuota fija mensual. Tu salud es nuestra prioridad.',
    iconClass: 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    icon: ShieldCheck,
    title: 'Comunidad segura',
    description:
      'Entrená en un ambiente seguro con profesionales certificados y equipamiento de primer nivel.',
    iconClass: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    icon: Medal,
    title: 'Competencias y torneos',
    description:
      'Participá de torneos internos y externos. Representá al club y llevá tu pasión al siguiente nivel.',
    iconClass: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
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

export default function BenefitsSection() {
  return (
    <section id="beneficios" className="scroll-mt-16 bg-background py-16 sm:py-20 lg:py-24">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/60 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Beneficios de ser socio
          </span>
          <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            ¿Por qué ser <span className="text-primary">socio?</span>
          </h2>
          <p className="mt-3 text-muted-foreground">
            Descubrí todo lo que te ofrecemos como miembro del club, dentro y fuera de la cancha.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="mt-12 grid gap-4 md:grid-cols-3"
        >
          {benefits.map(({ icon: Icon, title, description, iconClass }) => (
            <motion.div key={title} variants={cardVariants}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardContent className="p-6">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconClass}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="relative mt-12 overflow-hidden rounded-3xl bg-gradient-to-br from-sidebar via-sidebar to-sidebar-accent p-8 text-sidebar-foreground sm:p-10"
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 opacity-10"
            aria-hidden="true"
            style={{
              backgroundImage:
                'linear-gradient(to right, white 1px, transparent 1px), linear-gradient(to bottom, white 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />

          <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/70">
                Sumate al club
              </p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Tu lugar en el club te está esperando
              </h3>
              <p className="mt-2 text-sm leading-6 text-sidebar-foreground/80 sm:text-base">
                Creá tu cuenta en minutos y empezá a disfrutar de las disciplinas, torneos y
                beneficios de ser socio.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-white text-sidebar hover:bg-white/90">
                <Link to="/registro">
                  Crear mi cuenta
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 bg-transparent text-sidebar-foreground hover:bg-white/10 hover:text-sidebar-foreground"
              >
                <Link to="/portal">Ya soy socio</Link>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
