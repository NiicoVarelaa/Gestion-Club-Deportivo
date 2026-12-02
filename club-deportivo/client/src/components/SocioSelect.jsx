import { useState } from 'react'
import { X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

function filterSocios(socios, searchTerm) {
  return socios.filter((s) =>
    `${s.nombre} ${s.apellido}`.toLowerCase().includes(searchTerm.toLowerCase()),
  )
}

function initials(socio) {
  return `${socio?.nombre?.[0] || ''}${socio?.apellido?.[0] || ''}`.toUpperCase()
}

export default function SocioSelect({ socios = [], value, onSelect, onClear, error }) {
  const [searchTerm, setSearchTerm] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const filteredSocios = filterSocios(socios, searchTerm)

  const selectSocio = (socio) => {
    setSearchTerm(`${socio.nombre} ${socio.apellido}`)
    onSelect?.(socio)
    setDropdownOpen(false)
  }

  const clearSocio = () => {
    setSearchTerm('')
    onClear?.()
    setDropdownOpen(false)
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="socioSearch">Socio</Label>
      <div className="relative">
        <Input
          id="socioSearch"
          placeholder="Buscar socio por nombre o apellido..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value)
            setDropdownOpen(true)
          }}
          onFocus={() => setDropdownOpen(true)}
          onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
          className="h-10 rounded-xl pr-9"
        />
        {value && (
          <button
            type="button"
            onClick={clearSocio}
            aria-label="Quitar socio seleccionado"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {dropdownOpen && (
          <div className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border bg-popover p-1 shadow-lg">
            {filteredSocios.length === 0 ? (
              <p className="px-3 py-2 text-sm text-muted-foreground">Sin resultados</p>
            ) : (
              filteredSocios.map((socio) => (
                <button
                  key={socio.id}
                  type="button"
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-accent"
                  onMouseDown={(e) => {
                    e.preventDefault()
                    selectSocio(socio)
                  }}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {initials(socio)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {socio.nombre} {socio.apellido}
                    </span>
                    <span className="block text-xs text-muted-foreground">DNI {socio.dni}</span>
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
