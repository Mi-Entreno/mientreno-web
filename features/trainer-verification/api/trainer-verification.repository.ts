import { apiFetch } from "@/core/http/client"
import { ApiError, networkError, normalizeError } from "@/core/http/errors"
import { downscaleImage } from "@/core/media/downscale-image"
import { formatBytes } from "@/core/media/image"

import type { TrainerVerificationDTO } from "../dto/trainer-verification.dto"
import { toTrainerVerification } from "../mappers/trainer-verification.mapper"
import {
  normalizeDocumentNumber,
  type TrainerVerification,
  type VerificationSubmission,
} from "../model/trainer-verification.model"

/** Our handler in front of `POST /api/trainer/verification`. See its route file. */
export const VERIFICATION_UPLOAD_PATH = "/api/uploads/verification"

/**
 * Under the 10 MB Next buffers behind `proxy.ts` (see `downscale-image.ts`),
 * with room for the multipart framing and the text fields. Only reachable when
 * the browser could not shrink the photos.
 */
export const MAX_VERIFICATION_BYTES = 9 * 1024 * 1024

/**
 * Identity verification, the trainer's side (`BACKEND_REQUIREMENTS.md` §12.3).
 *
 * Until the backend ships it, both calls answer 404 and the card says the
 * feature is not available yet (`isMissingFeature`). Nothing here needs to
 * change when it does.
 */
export const trainerVerificationRepository = {
  async get(signal?: AbortSignal): Promise<TrainerVerification> {
    return toTrainerVerification(await apiFetch<TrainerVerificationDTO>("/api/trainer/verification", { signal }))
  },

  /**
   * The photos are shrunk first, then sent together with upload progress —
   * `XMLHttpRequest`, for the same reason as `core/media/upload-avatar.ts`.
   */
  async submit(submission: VerificationSubmission, onProgress?: (percent: number) => void): Promise<TrainerVerification> {
    const [front, back, selfie] = await Promise.all(
      [submission.front, submission.back, submission.selfie].map((file) => downscaleImage(file)),
    )

    const total = front.size + back.size + selfie.size
    if (total > MAX_VERIFICATION_BYTES) {
      throw new ApiError({
        kind: "business",
        status: 413,
        message: `Las tres fotos pesan ${formatBytes(total)} y el máximo son ${formatBytes(MAX_VERIFICATION_BYTES)}. Probá con fotos más livianas.`,
      })
    }

    const body = new FormData()
    body.append("documentNumber", normalizeDocumentNumber(submission.documentNumber))
    body.append("legalFirstName", submission.legalFirstName.trim())
    body.append("legalLastName", submission.legalLastName.trim())
    body.append("front", front)
    body.append("back", back)
    body.append("selfie", selfie)

    return new Promise((resolve, reject) => {
      const request = new XMLHttpRequest()
      request.open("POST", VERIFICATION_UPLOAD_PATH)
      request.withCredentials = true

      request.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) onProgress?.(Math.round((event.loaded / event.total) * 100))
      })

      request.addEventListener("load", () => {
        let parsed: unknown
        try {
          parsed = request.responseText ? JSON.parse(request.responseText) : undefined
        } catch {
          parsed = undefined
        }

        if (request.status >= 200 && request.status < 300 && parsed) {
          resolve(toTrainerVerification(parsed as TrainerVerificationDTO))
        } else {
          reject(new ApiError(normalizeError(request.status, parsed)))
        }
      })

      request.addEventListener("error", () => reject(new ApiError(networkError())))
      request.addEventListener("abort", () => reject(new ApiError(networkError())))

      request.send(body)
    })
  },
}
