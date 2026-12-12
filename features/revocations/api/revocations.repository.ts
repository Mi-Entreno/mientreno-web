import { apiFetch, publicApiFetch } from "@/core/http/client"
import { mapPage, pageQuery, type PageResponse, type SpringPage } from "@/core/http/pagination"

import type {
  ResolveRevocationRequestDTO,
  RevocationCreatedResponseDTO,
  RevocationResponseDTO,
} from "../dto/revocation.dto"
import { toCreateRevocationRequest, toRevocation, toRevocationReceipt } from "../mappers/revocation.mapper"
import type { Revocation, RevocationInput, RevocationReceipt, RevocationStatus } from "../model/revocation.model"

/**
 * The withdrawal requests. `create` goes through `/api/public/*` — the rule
 * forbids asking for an account — and is allowlisted in `server/public-routes.ts`;
 * the admin side is a regular authenticated call.
 */
export const revocationsRepository = {
  async create(input: RevocationInput): Promise<RevocationReceipt> {
    const dto = await publicApiFetch<RevocationCreatedResponseDTO>("/api/revocations", {
      method: "POST",
      body: toCreateRevocationRequest(input),
    })
    return toRevocationReceipt(dto)
  },

  async list(status: RevocationStatus | null, page?: number, signal?: AbortSignal): Promise<PageResponse<Revocation>> {
    const dto = await apiFetch<SpringPage<RevocationResponseDTO>>("/api/admin/revocations", {
      signal,
      query: { ...pageQuery({ page }), ...(status ? { status } : {}) },
    })
    return mapPage(dto, toRevocation)
  },

  async resolve(id: number, request: ResolveRevocationRequestDTO): Promise<Revocation> {
    return toRevocation(
      await apiFetch<RevocationResponseDTO>(`/api/admin/revocations/${id}`, { method: "PUT", body: request }),
    )
  },
}
