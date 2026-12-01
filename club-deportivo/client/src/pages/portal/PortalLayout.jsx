import { useState } from 'react'
import { Link, useLocation, Outlet } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/authStore'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useTheme } from '@/components/ThemeProvider'
import { usePortalData } from '@/hooks/usePortal'
import { cn } from '@/lib/utils'
import {
  Menu,
  LogOut,
  LayoutDashboard,
  Dumbbell,
  CreditCard,
  User,
  Sun,
  Moon,
} from 'lucide-react'

const navItems = [
  { to: '/portal', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/portal/deportes', label: 'Mis deportes', icon: Dumbbell },
  { to: '/portal/pagos', label: 'Pagos', icon: CreditCard },
  { to: '/portal/perfil', label: 'Perfil', icon: User },
]

function NavLinks({ location, deuda, column = false, onNavigate }) {
  return (
    <nav
      aria-label="Navegación del portal"
      className={cn('flex items-center gap-1', column && 'flex-col items-stretch gap-1.5')}
    >
      {navItems.map(({ to, label, icon: Icon, end }) => {
        const isActive = end ? location.pathname === to : location.pathname.startsWith(to)
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'group flex items-center gap-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              column
                ? 'w-full rounded-xl px-3 py-2.5'
                : 'rounded-full px-3.5 py-2',
              isActive
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:bg-accent hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="flex-1">{label}</span>
            {label === 'Pagos' && deuda?.total > 0 && (
              <Badge
                variant="destructive"
                className="ml-auto h-5 min-w-5 justify-center px-1.5 text-[11px]"
              >
                {deuda.cantidadMeses}
              </Badge>
            )}
          </Link>
        )
      })}
    </nav>
  )
}

export default function PortalLayout() {
  const location = useLocation()
  const queryClient = useQueryClient()
  const [menuOpen, setMenuOpen] = useState(false)
  const logout = useAuthStore((state) => state.logout)
  const user = useAuthStore((state) => state.user)
  const { theme, toggleTheme } = useTheme()
  const { data } = usePortalData()

  const socio = data?.socio
  const deuda = data?.deuda

  const handleLogout = async () => {
    queryClient.clear()
    await logout()
    window.location.href = '/portal'
  }

  const initials =
    `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase() ||
    (user?.email?.[0] || '?').toUpperCase()
  const fullName = socio ? `${socio.nombre} ${socio.apellido}` : user?.email

  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" className="shrink-0">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Abrir menú</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-72 flex-col p-0">
              <div className="flex items-center gap-3 border-b px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-border/60">
                  <img src="/logo.png" alt="" className="h-7 w-auto" />
                </div>
                <div className="min-w-0">
                  <SheetTitle className="text-base leading-tight">GesClub</SheetTitle>
                  <p className="text-xs text-muted-foreground">Portal del socio</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-3">
                <NavLinks
                  location={location}
                  deuda={deuda}
                  column
                  onNavigate={() => setMenuOpen(false)}
                />
              </div>

              <div className="border-t p-3">
                <div className="mb-2 flex items-center gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-gradient-to-br from-sidebar to-sidebar-accent text-xs font-semibold text-sidebar-foreground">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{socio?.email || user?.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar sesión
                </button>
              </div>
            </SheetContent>
          </Sheet>

          <Link to="/portal" className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-border/60">
              <img src="/logo.png" alt="GesClub" className="h-7 w-auto" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-bold leading-tight">GesClub</p>
              <p className="text-[11px] text-muted-foreground">Portal del socio</p>
            </div>
          </Link>

          <div className="hidden flex-1 justify-center lg:flex">
            <NavLinks location={location} deuda={deuda} />
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="rounded-full"
              title={theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            <Link
              to="/portal/perfil"
              className="hidden items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-3 shadow-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-gradient-to-br from-sidebar to-sidebar-accent text-xs font-semibold text-sidebar-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-[9rem] truncate text-sm font-medium">{fullName}</span>
            </Link>

            <Link
              to="/portal/perfil"
              className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
              aria-label="Ir a mi perfil"
            >
              <Avatar className="h-9 w-9 ring-2 ring-primary/20">
                <AvatarFallback className="bg-gradient-to-br from-sidebar to-sidebar-accent text-xs font-semibold text-sidebar-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="rounded-full text-muted-foreground hover:text-destructive"
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>
    </div>
  )
}
