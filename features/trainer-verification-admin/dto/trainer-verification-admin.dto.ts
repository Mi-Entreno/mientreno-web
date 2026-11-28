/**
 * Literal mirror of the admin side of identity verification.
 *
 * Contract: `BACKEND_REQUIREMENTS.md` §12.4. Not shipped yet; cite the Java
 * classes here once they exist.
 *
 * No storage URL anywhere, on purpose: the photos come from
 * `GET /api/admin/trainer-verifications/{id}/files/{side}`, through
 * `app/api/verification-files/[id]/[side]`.
 */

/** A submission's own state. `NOT_SUBMITTED` only exists on the trainer side. */
export type AdminVerificationStatusDTO = "PENDING" | "APPROVED" | "REJECTED"

/** One row of `GET /api/admin/trainer-verifications?status&page&size`. */
export interface AdminVerificationSummaryDTO {
  id: number
  trainerId: number
  trainerFullName: string
  trainerImageUrl: string | null
  status: AdminVerificationStatusDTO
  submittedAt: string
  reviewedAt: string | null
  /** Earlier rejected submissions of the same trainer. */
  previousRejections: number
}

/** `GET /api/admin/trainer-verifications/{id}`, and the answer to approve/reject. */
export interface AdminVerificationDetailDTO extends AdminVerificationSummaryDTO {
  trainerEmail: string | null
  reviewedByName: string | null
  rejectionReason: string | null
  documentNumber: string
  legalFirstName: string
  legalLastName: string
  /** What the trainer typed at onboarding (`UserDetailDb`). */
  profile: {
    firstName: string | null
    lastName: string | null
    birthDate: string | null
  }
  /** From Mercado Pago's `GET /users/me`, stored when the trainer linked the account. */
  mercadoPago: {
    connected: boolean
    identificationType: string | null
    identificationNumber: string | null
    firstName: string | null
    lastName: string | null
  }
  /** `false` once the photos were purged (90 days after review). */
  filesAvailable: boolean
}

/** `POST /api/admin/trainer-verifications/{id}/reject`. */
export interface RejectVerificationRequestDTO {
  reason: string
}
