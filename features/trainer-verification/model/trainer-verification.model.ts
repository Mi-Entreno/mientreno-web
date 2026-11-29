import type { VerificationStatusDTO } from "../dto/trainer-verification.dto"

export type VerificationStatus = VerificationStatusDTO

export interface TrainerVerification {
  status: VerificationStatus
  submittedAt: string | null
  reviewedAt: string | null
  rejectionReason: string | null
  documentNumberLast3: string | null
}

/** What the trainer types and picks. The three images are required. */
export interface VerificationSubmission {
  documentNumber: string
  legalFirstName: string
  legalLastName: string
  front: File
  back: File
  selfie: File
}

export const VERIFICATION_STATUS_LABELS: Record<VerificationStatus, string> = {
  NOT_SUBMITTED: "Sin verificar",
  PENDING: "En revisión",
  APPROVED: "Verificado",
  REJECTED: "Rechazada",
}

export type VerificationTone = "neutral" | "warning" | "success" | "error"

export const verificationTone = (status: VerificationStatus): VerificationTone => {
  switch (status) {
    case "APPROVED":
      return "success"
    case "PENDING":
      return "warning"
    case "REJECTED":
      return "error"
    default:
      return "neutral"
  }
}

/**
 * Whether the form is offered.
 *
 * Mirrors the backend's 409: a pending submission is being looked at and a
 * second one would only queue a duplicate, and an approved one is final from
 * this side. Revoking a verification is a support case.
 */
export const canSubmit = (status: VerificationStatus): boolean =>
  status === "NOT_SUBMITTED" || status === "REJECTED"

/**
 * The DNI as the backend stores it: digits only.
 *
 * People type it the way it is printed ("30.123.456"), and rejecting the dots
 * would be rejecting the document itself.
 */
export const normalizeDocumentNumber = (value: string): string => value.replace(/[\s.\-]/g, "")

/** Argentine DNI: 7 digits for older documents, 8 for everyone else. */
export const isValidDocumentNumber = (value: string): boolean =>
  /^\d{7,8}$/.test(normalizeDocumentNumber(value))
