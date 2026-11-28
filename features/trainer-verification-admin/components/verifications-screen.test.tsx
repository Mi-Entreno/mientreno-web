import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { HttpResponse, http } from "msw"
import { setupServer } from "msw/node"
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"

import type { AdminVerificationDetailDTO } from "../dto/trainer-verification-admin.dto"
import { VerificationsScreen } from "./verifications-screen"

/**
 * The review queue's contract: a pending submission opens with its photos and
 * the comparisons, approving posts once, a rejection cannot go out without a
 * reason, and a 409 (another admin decided first) closes the dialog.
 */

const DETAIL: AdminVerificationDetailDTO = {
  id: 31,
  trainerId: 12,
  trainerFullName: "Laura Gómez",
  trainerImageUrl: null,
  status: "PENDING",
  submittedAt: "2026-11-20T14:02:00Z",
  reviewedAt: null,
  previousRejections: 0,
  trainerEmail: "laura@example.com",
  reviewedByName: null,
  rejectionReason: null,
  documentNumber: "30123456",
  legalFirstName: "Laura Beatriz",
  legalLastName: "Gómez",
  profile: { firstName: "Laura", lastName: "Gómez", birthDate: "1990-04-12" },
  mercadoPago: {
    connected: true,
    identificationType: "DNI",
    identificationNumber: "30123457",
    firstName: "LAURA BEATRIZ",
    lastName: "GOMEZ",
  },
  filesAvailable: true,
}

const page = (content: unknown[]) => ({
  content,
  number: 0,
  size: 20,
  totalElements: content.length,
  totalPages: 1,
  first: true,
  last: true,
  numberOfElements: content.length,
  empty: content.length === 0,
})

let approved = 0
let rejectBody: unknown = null

const server = setupServer(
  http.get("*/api/backend/api/admin/trainer-verifications", () => HttpResponse.json(page([DETAIL]))),
  http.get("*/api/backend/api/admin/trainer-verifications/31", () => HttpResponse.json(DETAIL)),
  http.post("*/api/backend/api/admin/trainer-verifications/31/approve", () => {
    approved += 1
    return HttpResponse.json({ ...DETAIL, status: "APPROVED" })
  }),
  http.post("*/api/backend/api/admin/trainer-verifications/31/reject", async ({ request }) => {
    rejectBody = await request.json()
    return HttpResponse.json({ ...DETAIL, status: "REJECTED" })
  }),
)

beforeAll(() => server.listen({ onUnhandledRequest: "bypass" }))
afterEach(() => {
  server.resetHandlers()
  approved = 0
  rejectBody = null
})
afterAll(() => server.close())

function renderScreen() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <VerificationsScreen />
    </QueryClientProvider>,
  )
}

async function openReview() {
  renderScreen()
  fireEvent.click(await screen.findByRole("button", { name: "Revisar" }))
  return screen.findByRole("dialog")
}

describe("VerificationsScreen", () => {
  it("abre la revisión con las tres fotos por nuestra ruta y marca lo que no coincide", async () => {
    const dialog = await openReview()

    expect(await screen.findByAltText("DNI, frente")).toHaveAttribute("src", "/api/verification-files/31/front")
    expect(screen.getByAltText("Selfie con el DNI")).toHaveAttribute("src", "/api/verification-files/31/selfie")
    expect(dialog).toHaveTextContent("30123456")
    // Same name with accents and case aside, different document number.
    expect(screen.getAllByLabelText("Coincide").length).toBeGreaterThan(0)
    expect(screen.getByLabelText("No coincide")).toBeInTheDocument()
  })

  it("aprueba con un solo POST y cierra", async () => {
    await openReview()
    fireEvent.click(await screen.findByRole("button", { name: "Aprobar identidad" }))

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
    expect(approved).toBe(1)
  })

  it("no deja rechazar con «Otro» sin escribir el motivo", async () => {
    await openReview()
    fireEvent.click(await screen.findByRole("button", { name: "Rechazar" }))
    fireEvent.click(screen.getByLabelText("Otro"))

    const send = screen.getByRole("button", { name: "Rechazar verificación" })
    expect(send).toBeDisabled()

    fireEvent.change(screen.getByLabelText("Contale qué tiene que corregir"), {
      target: { value: "El DNI está vencido" },
    })
    expect(send).toBeEnabled()
    fireEvent.click(send)

    await waitFor(() => expect(rejectBody).toEqual({ reason: "El DNI está vencido" }))
  })

  it("si otra persona ya la revisó (409), cierra el diálogo", async () => {
    server.use(
      http.post("*/api/backend/api/admin/trainer-verifications/31/approve", () =>
        HttpResponse.json({ message: "La verificación ya fue revisada" }, { status: 409 }),
      ),
    )

    await openReview()
    fireEvent.click(await screen.findByRole("button", { name: "Aprobar identidad" }))

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument())
  })

  it("con el backend sin desplegar explica que todavía no está disponible", async () => {
    server.use(
      http.get("*/api/backend/api/admin/trainer-verifications", () => new HttpResponse(null, { status: 404 })),
    )

    renderScreen()

    expect(await screen.findByText("La verificación todavía no está disponible")).toBeInTheDocument()
  })
})
