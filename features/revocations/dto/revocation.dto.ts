/**
 * Literal mirror of the backend DTOs in `fitness-backend/.../revocation/dto`:
 * `CreateRevocationRequestDTO`, `RevocationCreatedResponseDTO`,
 * `RevocationResponseDTO` and `ResolveRevocationRequestDTO`.
 */
export type RevocationPurchaseDTO = "PRO_MERCADO_PAGO" | "PREMIUM_APP_STORE" | "PREMIUM_GOOGLE_PLAY" | "OTHER"

export type RevocationStatusDTO = "PENDING" | "PROCESSED" | "REJECTED"

export interface CreateRevocationRequestDTO {
  email: string
  fullName: string
  purchase: RevocationPurchaseDTO
  reference: string | null
  details: string | null
}

export interface RevocationCreatedResponseDTO {
  code: string
  createdAt: string
}

export interface RevocationResponseDTO {
  id: number
  code: string
  email: string
  fullName: string
  purchase: RevocationPurchaseDTO
  reference: string | null
  details: string | null
  status: RevocationStatusDTO
  createdAt: string
  resolvedAt: string | null
  resolutionNote: string | null
}

export interface ResolveRevocationRequestDTO {
  status: Exclude<RevocationStatusDTO, "PENDING">
  note: string | null
}
