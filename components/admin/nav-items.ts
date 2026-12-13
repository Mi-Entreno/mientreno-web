import { BarChart3, Coins, CreditCard, Receipt, ShieldCheck, Store, Undo2 } from "lucide-react"

import type { NavItem } from "@/components/dashboard/nav-items"
import { isBrandsEnabled } from "@/core/config/features"

/**
 * Navegación de administración. Con los comercios prendidos su padrón es la
 * home; apagados (`isBrandsEnabled`), la home es Verificaciones.
 *
 * Había tres: una cola de moderación de productos, el alta de desafíos de la
 * plataforma y el padrón de comercios. Las dos primeras desaparecieron con el
 * modelo nuevo — el desafío y su premio son del comercio, que los paga y los
 * entrega, así que no hay contenido de terceros que aprobar de a uno. Lo que la
 * plataforma sigue decidiendo es quién puede publicar.
 *
 * Planes y Membresías se sumaron con las membresías de la plataforma: precios y
 * límites se cambian desde acá, sin deploy, y quién paga qué se consulta acá.
 *
 * Economía es la de las repes: reglas, topes, ruleta, su tablero y los ajustes
 * de saldo. Antes se cambiaba editando una variable de entorno del backend.
 *
 * Verificaciones es la cola de identidad de entrenadores (DNI + selfie): la
 * plataforma decide quién lleva la insignia «Verificado».
 *
 * Arrepentimientos son los pedidos del botón de arrepentimiento (Res. SCI
 * 424/2020): quien los atiende da de baja y reembolsa, y deja constancia acá.
 */
const allAdminNavItems: NavItem[] = [
  { label: "Comercios", href: "/admin/comercios", icon: Store },
  { label: "Verificaciones", href: "/admin/verificaciones", icon: ShieldCheck },
  { label: "Planes", href: "/admin/planes", icon: CreditCard },
  { label: "Membresías", href: "/admin/membresias", icon: Receipt },
  { label: "Arrepentimientos", href: "/admin/arrepentimientos", icon: Undo2 },
  { label: "Métricas", href: "/admin/metricas", icon: BarChart3 },
  { label: "Economía", href: "/admin/economia", icon: Coins },
]

/** "Comercios" only while merchants are switched on (`isBrandsEnabled`). */
export const adminNavItems: NavItem[] = allAdminNavItems.filter(
  (item) => item.href !== "/admin/comercios" || isBrandsEnabled(),
)
