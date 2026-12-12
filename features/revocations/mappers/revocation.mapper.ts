import type {
  CreateRevocationRequestDTO,
  RevocationCreatedResponseDTO,
  RevocationResponseDTO,
} from "../dto/revocation.dto"
import type { Revocation, RevocationInput, RevocationReceipt } from "../model/revocation.model"

const blankToNull = (value: string): string | null => (value.trim() === "" ? null : value.trim())

export function toCreateRevocationRequest(input: RevocationInput): CreateRevocationRequestDTO {
  return {
    email: input.email.trim(),
    fullName: input.fullName.trim(),
    purchase: input.purchase,
    reference: blankToNull(input.reference),
    details: blankToNull(input.details),
  }
}

export function toRevocationReceipt(dto: RevocationCreatedResponseDTO): RevocationReceipt {
  return { code: dto.code, createdAt: dto.createdAt }
}

export function toRevocation(dto: RevocationResponseDTO): Revocation {
  return { ...dto }
}
