import { apiFetch } from "@/core/http/client"
import { mapPage, pageQuery, type PageResponse, type SpringPage } from "@/core/http/pagination"

import type {
  AdminVerificationDetailDTO,
  AdminVerificationSummaryDTO,
  RejectVerificationRequestDTO,
} from "../dto/trainer-verification-admin.dto"
import {
  toAdminVerificationDetail,
  toAdminVerificationSummary,
} from "../mappers/trainer-verification-admin.mapper"
import type {
  AdminVerificationDetail,
  AdminVerificationStatus,
  AdminVerificationSummary,
} from "../model/trainer-verification-admin.model"

const BASE = "/api/admin/trainer-verifications"

/**
 * The identity-verification review queue (`BACKEND_REQUIREMENTS.md` §12.4).
 *
 * Approve and reject answer 409 when the submission is no longer pending —
 * another admin got there first — exactly like the bank-transfer review.
 */
export const trainerVerificationAdminRepository = {
  async list(
    status: AdminVerificationStatus,
    page?: number,
    signal?: AbortSignal,
  ): Promise<PageResponse<AdminVerificationSummary>> {
    const dto = await apiFetch<SpringPage<AdminVerificationSummaryDTO>>(BASE, {
      signal,
      query: { ...pageQuery({ page }), status },
    })
    return mapPage(dto, toAdminVerificationSummary)
  },

  async detail(id: number, signal?: AbortSignal): Promise<AdminVerificationDetail> {
    return toAdminVerificationDetail(await apiFetch<AdminVerificationDetailDTO>(`${BASE}/${id}`, { signal }))
  },

  async approve(id: number): Promise<AdminVerificationDetail> {
    return toAdminVerificationDetail(
      await apiFetch<AdminVerificationDetailDTO>(`${BASE}/${id}/approve`, { method: "POST" }),
    )
  },

  async reject(id: number, reason: string): Promise<AdminVerificationDetail> {
    const body: RejectVerificationRequestDTO = { reason }
    return toAdminVerificationDetail(
      await apiFetch<AdminVerificationDetailDTO>(`${BASE}/${id}/reject`, { method: "POST", body }),
    )
  },
}
