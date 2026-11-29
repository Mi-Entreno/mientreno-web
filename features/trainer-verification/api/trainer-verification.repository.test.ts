import { HttpResponse, http } from "msw"
import { setupServer } from "msw/node"
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"

import { ApiError } from "@/core/http/errors"
import { isMissingFeature } from "@/core/http/user-message"
import { trainerVerificationRepository } from "./trainer-verification.repository"

const PENDING = {
  status: "PENDING",
  submittedAt: "2026-11-20T14:02:00Z",
  reviewedAt: null,
  rejectionReason: null,
  documentNumberLast3: "456",
}

const server = setupServer()
beforeAll(() => server.listen({ onUnhandledRequest: "error" }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

const photo = (name: string) => new File([new Uint8Array(64)], name, { type: "image/jpeg" })

const SUBMISSION = {
  documentNumber: "30.123.456",
  legalFirstName: " Laura Beatriz ",
  legalLastName: "Gómez",
  front: photo("front.jpg"),
  back: photo("back.jpg"),
  selfie: photo("selfie.jpg"),
}

describe("trainerVerificationRepository.get", () => {
  it("mapea el estado y trata un motivo vacío como ausente", async () => {
    server.use(
      http.get("*/api/backend/api/trainer/verification", () =>
        HttpResponse.json({ ...PENDING, status: "REJECTED", rejectionReason: "  " }),
      ),
    )

    const verification = await trainerVerificationRepository.get()

    expect(verification.status).toBe("REJECTED")
    expect(verification.rejectionReason).toBeNull()
  })

  it("un 404 es «todavía no existe», no un error para mostrar", async () => {
    server.use(http.get("*/api/backend/api/trainer/verification", () => new HttpResponse(null, { status: 404 })))

    const error = await trainerVerificationRepository.get().catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(isMissingFeature(error)).toBe(true)
  })
})

describe("trainerVerificationRepository.submit", () => {
  it("manda el DNI normalizado, el nombre recortado y las tres fotos a nuestro handler", async () => {
    // Read as text: jsdom's File is not undici's, so `request.formData()`
    // cannot rebuild the parts here. The multipart body is plain enough to check.
    let body = ""
    server.use(
      http.post("*/api/uploads/verification", async ({ request }) => {
        body = await request.text()
        return HttpResponse.json(PENDING, { status: 201 })
      }),
    )

    const verification = await trainerVerificationRepository.submit(SUBMISSION)

    expect(verification.status).toBe("PENDING")
    const field = (name: string, value: string) =>
      new RegExp(`name="${name}"\\r\\n\\r\\n${value}\\r\\n`)
    expect(body).toMatch(field("documentNumber", "30123456"))
    expect(body).toMatch(field("legalFirstName", "Laura Beatriz"))
    expect(body).toMatch(field("legalLastName", "Gómez"))
    // The interceptor renames the files to "blob" on the way, so only the
    // presence of each part as a file is checked.
    for (const name of ["front", "back", "selfie"]) {
      expect(body).toMatch(new RegExp(`name="${name}"; filename="[^"]+"\\r\\nContent-Type: image/jpeg`))
    }
  })

  it("un 409 llega como ApiError con el mensaje del backend", async () => {
    server.use(
      http.post("*/api/uploads/verification", () =>
        HttpResponse.json({ message: "Ya tenés una verificación en revisión" }, { status: 409 }),
      ),
    )

    const error = await trainerVerificationRepository.submit(SUBMISSION).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(409)
    expect((error as ApiError).message).toBe("Ya tenés una verificación en revisión")
  })
})
