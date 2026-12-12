/**
 * The withdrawal button ("botón de arrepentimiento", Res. SCI 424/2020): a
 * public request with no account, answered with a receipt code, and processed
 * by an admin. Refunds of store purchases are Apple's or Google's; Pro's are
 * ours (`RevocationService` in the backend).
 */
export type RevocationPurchase = "PRO_MERCADO_PAGO" | "PREMIUM_APP_STORE" | "PREMIUM_GOOGLE_PLAY" | "OTHER"

export type RevocationStatus = "PENDING" | "PROCESSED" | "REJECTED"

export interface RevocationInput {
  email: string
  fullName: string
  purchase: RevocationPurchase
  reference: string
  details: string
}

export interface RevocationReceipt {
  code: string
  createdAt: string
}

export interface Revocation {
  id: number
  code: string
  email: string
  fullName: string
  purchase: RevocationPurchase
  reference: string | null
  details: string | null
  status: RevocationStatus
  /** ISO, as `formatDate` takes it. */
  createdAt: string
  resolvedAt: string | null
  resolutionNote: string | null
}

export const PURCHASE_LABELS: Record<RevocationPurchase, string> = {
  PRO_MERCADO_PAGO: "Plan Pro (pagado con Mercado Pago)",
  PREMIUM_APP_STORE: "Premium comprado en App Store (iPhone)",
  PREMIUM_GOOGLE_PLAY: "Premium comprado en Google Play (Android)",
  OTHER: "Otra compra o no estoy seguro",
}

export const STATUS_LABELS: Record<RevocationStatus, string> = {
  PENDING: "Pendiente",
  PROCESSED: "Procesado",
  REJECTED: "Rechazado",
}

/** What happens next, shown with the receipt. Mirrors the email the backend sends. */
export const NEXT_STEP: Record<RevocationPurchase, string> = {
  PRO_MERCADO_PAGO:
    "Vamos a dar de baja tu plan y devolverte el total pagado por el mismo medio de pago. Te avisamos por email cuando esté hecho.",
  PREMIUM_APP_STORE:
    "Las compras de la App Store las reembolsa Apple: pedilo en reportaproblem.apple.com. Si Apple lo rechaza, escribinos con tu código y lo resolvemos.",
  PREMIUM_GOOGLE_PLAY:
    "Las compras de Google Play las reembolsa Google: pedilo desde play.google.com, en Pagos y suscripciones. Si Google lo rechaza, escribinos con tu código y lo resolvemos.",
  OTHER: "Vamos a revisar tu pedido y te escribimos por email.",
}

export const STATUS_FILTERS: { value: RevocationStatus; label: string }[] = [
  { value: "PENDING", label: STATUS_LABELS.PENDING },
  { value: "PROCESSED", label: STATUS_LABELS.PROCESSED },
  { value: "REJECTED", label: STATUS_LABELS.REJECTED },
]

export const canResolve = (revocation: Revocation): boolean => revocation.status === "PENDING"
