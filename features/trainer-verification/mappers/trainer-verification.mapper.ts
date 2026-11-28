import type { TrainerVerificationDTO } from "../dto/trainer-verification.dto"
import type { TrainerVerification } from "../model/trainer-verification.model"

export function toTrainerVerification(dto: TrainerVerificationDTO): TrainerVerification {
  return {
    status: dto.status,
    submittedAt: dto.submittedAt ?? null,
    reviewedAt: dto.reviewedAt ?? null,
    rejectionReason: dto.rejectionReason?.trim() || null,
    documentNumberLast3: dto.documentNumberLast3 ?? null,
  }
}
