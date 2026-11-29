import type { AdminVerificationStatusDTO } from "../dto/trainer-verification-admin.dto"

export type AdminVerificationStatus = AdminVerificationStatusDTO

export interface AdminVerificationSummary {
  id: number
  trainerId: number
  trainerFullName: string
  trainerImageUrl: string | null
  status: AdminVerificationStatus
  submittedAt: string
  reviewedAt: string | null
  previousRejections: number
}

export interface AdminVerificationDetail extends AdminVerificationSummary {
  trainerEmail: string | null
  reviewedByName: string | null
  rejectionReason: string | null
  documentNumber: string
  legalFirstName: string
  legalLastName: string
  profile: { firstName: string | null; lastName: string | null; birthDate: string | null }
  mercadoPago: {
    connected: boolean
    identificationType: string | null
    identificationNumber: string | null
    firstName: string | null
    lastName: string | null
  }
  filesAvailable: boolean
}

export type VerificationSide = "front" | "back" | "selfie"

export const SIDES: { side: VerificationSide; label: string }[] = [
  { side: "front", label: "DNI, frente" },
  { side: "back", label: "DNI, dorso" },
  { side: "selfie", label: "Selfie con el DNI" },
]

/** Where a photo's bytes come from. Never a storage URL. */
export const verificationFileUrl = (id: number, side: VerificationSide): string =>
  `/api/verification-files/${id}/${side}`

export const ADMIN_STATUS_LABELS: Record<AdminVerificationStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
}

export const STATUS_FILTERS = [
  { value: "PENDING", label: "Pendientes" },
  { value: "APPROVED", label: "Aprobadas" },
  { value: "REJECTED", label: "Rechazadas" },
] as const satisfies readonly { value: AdminVerificationStatus; label: string }[]

export const isReviewable = (verification: Pick<AdminVerificationSummary, "status">): boolean =>
  verification.status === "PENDING"

/**
 * Canned reasons, in the order they come up. The trainer reads the reason and
 * has to know what to fix, so each one says it; "Otro" opens a text box.
 */
export const REJECTION_REASONS = [
  "Alguna foto está borrosa o no se lee el documento",
  "La persona de la selfie no parece ser la del DNI",
  "El nombre no coincide con el de tu perfil",
  "Falta una parte del documento en la foto",
] as const

export const OTHER_REASON = "Otro" as const

/**
 * Comparison outcome for one pair of values, painted next to them.
 *
 * `unknown` when either side is missing — a trainer without Mercado Pago, an
 * old profile without a last name — which is not a mismatch and must not
 * look like one.
 */
export type MatchResult = "match" | "mismatch" | "unknown"

/** Lowercase, no accents, single spaces: "GÓMEZ  Laura" and "gomez laura" are the same name. */
export const normalizeName = (value: string): string =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim()

/**
 * Whether two people's names plausibly belong to the same person.
 *
 * Every word of the shorter name has to appear in the longer one: a profile
 * says "Laura", the DNI says "Laura Beatriz", and that is a match. This is a
 * hint for the admin, never an approval, so it errs on the side of agreeing
 * and leaves the judgement to them.
 */
export function compareNames(a: string | null | undefined, b: string | null | undefined): MatchResult {
  const left = normalizeName(a ?? "")
  const right = normalizeName(b ?? "")
  if (!left || !right) return "unknown"

  const [shorter, longer] = left.length <= right.length ? [left, right] : [right, left]
  const words = new Set(longer.split(" "))
  return shorter.split(" ").every((word) => words.has(word)) ? "match" : "mismatch"
}

export const digitsOnly = (value: string | null | undefined): string => (value ?? "").replace(/\D/g, "")

export function compareDocuments(a: string | null | undefined, b: string | null | undefined): MatchResult {
  const left = digitsOnly(a)
  const right = digitsOnly(b)
  if (!left || !right) return "unknown"
  return left === right ? "match" : "mismatch"
}

/** Full name from first and last, tolerating either being absent. */
export const fullName = (first: string | null, last: string | null): string | null =>
  [first, last].filter((part) => part && part.trim()).join(" ") || null
