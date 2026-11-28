import { toMediaUrl } from "@/core/http/media"

import type {
  AdminVerificationDetailDTO,
  AdminVerificationSummaryDTO,
} from "../dto/trainer-verification-admin.dto"
import type {
  AdminVerificationDetail,
  AdminVerificationSummary,
} from "../model/trainer-verification-admin.model"

export function toAdminVerificationSummary(dto: AdminVerificationSummaryDTO): AdminVerificationSummary {
  return {
    id: dto.id,
    trainerId: dto.trainerId,
    trainerFullName: dto.trainerFullName,
    trainerImageUrl: toMediaUrl(dto.trainerImageUrl),
    status: dto.status,
    submittedAt: dto.submittedAt,
    reviewedAt: dto.reviewedAt ?? null,
    previousRejections: dto.previousRejections ?? 0,
  }
}

export function toAdminVerificationDetail(dto: AdminVerificationDetailDTO): AdminVerificationDetail {
  return {
    ...toAdminVerificationSummary(dto),
    trainerEmail: dto.trainerEmail ?? null,
    reviewedByName: dto.reviewedByName ?? null,
    rejectionReason: dto.rejectionReason ?? null,
    documentNumber: dto.documentNumber,
    legalFirstName: dto.legalFirstName,
    legalLastName: dto.legalLastName,
    profile: {
      firstName: dto.profile?.firstName ?? null,
      lastName: dto.profile?.lastName ?? null,
      birthDate: dto.profile?.birthDate ?? null,
    },
    mercadoPago: {
      connected: dto.mercadoPago?.connected ?? false,
      identificationType: dto.mercadoPago?.identificationType ?? null,
      identificationNumber: dto.mercadoPago?.identificationNumber ?? null,
      firstName: dto.mercadoPago?.firstName ?? null,
      lastName: dto.mercadoPago?.lastName ?? null,
    },
    filesAvailable: dto.filesAvailable ?? true,
  }
}
