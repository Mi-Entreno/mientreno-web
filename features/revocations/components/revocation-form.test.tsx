import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { HttpResponse, http } from "msw"
import { setupServer } from "msw/node"
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest"

import { RevocationForm } from "./revocation-form"

/**
 * The withdrawal button's contract (Res. SCI 424/2020): it goes through the
 * unauthenticated proxy — no account may be required — and the person leaves
 * with a receipt code on screen, plus what happens next for their purchase.
 */

let sent: unknown = null

const server = setupServer(
  http.post("*/api/public/api/revocations", async ({ request }) => {
    sent = await request.json()
    return HttpResponse.json({ code: "ARR-7KQ2M9XP", createdAt: "2026-12-12T10:00:00" }, { status: 201 })
  }),
)

beforeAll(() => server.listen({ onUnhandledRequest: "error" }))
afterEach(() => {
  server.resetHandlers()
  sent = null
})
afterAll(() => server.close())

function renderForm() {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } })
  return render(
    <QueryClientProvider client={client}>
      <RevocationForm />
    </QueryClientProvider>,
  )
}

function fill() {
  fireEvent.change(screen.getByLabelText("Email con el que hiciste la compra"), {
    target: { value: "ana@ejemplo.com" },
  })
  fireEvent.change(screen.getByLabelText("Nombre y apellido"), { target: { value: "Ana Pérez" } })
  fireEvent.click(screen.getByLabelText("Plan Pro (pagado con Mercado Pago)"))
}

describe("RevocationForm", () => {
  it("manda el pedido sin sesión y muestra el código de constancia", async () => {
    renderForm()
    fill()
    fireEvent.click(screen.getByRole("button", { name: "Enviar pedido de arrepentimiento" }))

    expect(await screen.findByText("ARR-7KQ2M9XP")).toBeInTheDocument()
    expect(screen.getByText(/devolverte el total pagado/)).toBeInTheDocument()
    expect(sent).toEqual({
      email: "ana@ejemplo.com",
      fullName: "Ana Pérez",
      purchase: "PRO_MERCADO_PAGO",
      reference: null,
      details: null,
    })
  })

  it("no manda nada sin elegir qué compra se revoca", async () => {
    renderForm()
    fireEvent.change(screen.getByLabelText("Email con el que hiciste la compra"), {
      target: { value: "ana@ejemplo.com" },
    })
    fireEvent.change(screen.getByLabelText("Nombre y apellido"), { target: { value: "Ana" } })
    fireEvent.click(screen.getByRole("button", { name: "Enviar pedido de arrepentimiento" }))

    expect(await screen.findByText("Elegí qué compra querés revocar")).toBeInTheDocument()
    expect(sent).toBeNull()
  })

  it("ante el límite por IP explica qué hacer en vez de un error genérico", async () => {
    server.use(http.post("*/api/public/api/revocations", () => HttpResponse.json({}, { status: 429 })))
    renderForm()
    fill()
    fireEvent.click(screen.getByRole("button", { name: "Enviar pedido de arrepentimiento" }))

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Esperá unos minutos"))
  })
})
