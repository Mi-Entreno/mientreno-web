/**
 * Literal mirror of the trainer's side of identity verification.
 *
 * Contract: `BACKEND_REQUIREMENTS.md` §12.3. The backend has not shipped it
 * yet; there is no Java class to cite until it does.
 *
 * Note what is **not** here: the document number in full and the images. The
 * trainer already has them, and this response travels further than the admin
 * panel does.
 */

/** Derived upstream from the latest submission; `NOT_SUBMITTED` when there is none. */
export type VerificationStatusDTO = "NOT_SUBMITTED" | "PENDING" | "APPROVED" | "REJECTED"

/** `GET /api/trainer/verification` and the 201 of the `POST`. */
export interface TrainerVerificationDTO {
  status: VerificationStatusDTO
  submittedAt: string | null
  reviewedAt: string | null
  /** Written by the admin, shown to the trainer as is. */
  rejectionReason: string | null
  documentNumberLast3: string | null
}
