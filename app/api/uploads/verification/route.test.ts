// @vitest-environment node
import { http, HttpResponse } from "msw"
import { setupServer } from "msw/node"
import { NextRequest } from "next/server"
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

const upstream = vi.hoisted(() => ({ ensureFreshSession: vi.fn() }))
vi.mock("@/server/upstream", () => upstream)

import { POST } from "./route"

const UPSTREAM_URL = "http://backend.test/api/trainer/verification"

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

beforeEach(() => {
  upstream.ensureFreshSession.mockReset()
  upstream.ensureFreshSession.mockResolvedValue({ accessToken: "token" })
})

const photo = (type = "image/jpeg", name = "dni.jpg", bytes = 64) =>
  new File([new Uint8Array(bytes)], name, { type })

function request(overrides: Partial<Record<string, string | File | null>> = {}) {
  const parts: Record<string, string | File | null> = {
    documentNumber: "30123456",
    legalFirstName: "Laura",
    legalLastName: "Gómez",
    front: photo(),
    back: photo(),
    selfie: photo(),
    ...overrides,
  }
  const form = new FormData()
  for (const [name, value] of Object.entries(parts)) {
    if (value !== null) form.append(name, value)
  }
  return new NextRequest("http://dashboard.test/api/uploads/verification", { method: "POST", body: form } as never)
}

describe("verification upload", () => {
  it("reenvía los seis campos con el token y devuelve el 201 tal cual", async () => {
    let seen: { auth: string | null; names: string[] } | undefined
    server.use(
      http.post(UPSTREAM_URL, async ({ request: upstreamRequest }) => {
        const form = await upstreamRequest.formData()
        seen = { auth: upstreamRequest.headers.get("authorization"), names: [...form.keys()].sort() }
        return HttpResponse.json(PENDING, { status: 201 })
      }),
    )

    const response = await POST(request())

    expect(response.status).toBe(201)
    expect(await response.json()).toEqual(PENDING)
    expect(seen).toEqual({
      auth: "Bearer token",
      names: ["back", "documentNumber", "front", "legalFirstName", "legalLastName", "selfie"],
    })
  })

  it("rechaza un formato no permitido sin llegar al backend", async () => {
    const response = await POST(request({ back: photo("application/pdf", "dni.pdf") }))

    expect(response.status).toBe(415)
    expect((await response.json()).message).toMatch(/dorso/)
  })

  it("rechaza una foto demasiado grande", async () => {
    const response = await POST(request({ selfie: photo("image/jpeg", "big.jpg", 5 * 1024 * 1024 + 1) }))

    expect(response.status).toBe(413)
    expect((await response.json()).message).toMatch(/selfie/)
  })

  it("exige las tres fotos y los datos del documento", async () => {
    expect((await POST(request({ selfie: null }))).status).toBe(400)
    expect((await POST(request({ documentNumber: " " }))).status).toBe(400)
  })

  it("un 405 del backend se informa como 404: el endpoint todavía no existe", async () => {
    server.use(http.post(UPSTREAM_URL, () => new HttpResponse(null, { status: 405 })))

    expect((await POST(request())).status).toBe(404)
  })

  it("pasa el 409 con el mensaje del backend", async () => {
    server.use(
      http.post(UPSTREAM_URL, () => HttpResponse.json({ message: "Ya tenés una verificación en revisión" }, { status: 409 })),
    )

    const response = await POST(request())

    expect(response.status).toBe(409)
    expect((await response.json()).message).toBe("Ya tenés una verificación en revisión")
  })

  it("sin sesión responde 401", async () => {
    upstream.ensureFreshSession.mockResolvedValue(null)

    expect((await POST(request())).status).toBe(401)
  })
})
