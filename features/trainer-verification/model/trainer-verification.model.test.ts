import { describe, expect, it } from "vitest"

import { canSubmit, isValidDocumentNumber, normalizeDocumentNumber } from "./trainer-verification.model"

describe("canSubmit", () => {
  it("ofrece el formulario a quien nunca envió ni a quien fue rechazado", () => {
    expect(canSubmit("NOT_SUBMITTED")).toBe(true)
    expect(canSubmit("REJECTED")).toBe(true)
  })

  it("no con uno en revisión ni con uno aprobado: el backend responde 409", () => {
    expect(canSubmit("PENDING")).toBe(false)
    expect(canSubmit("APPROVED")).toBe(false)
  })
})

describe("documento", () => {
  it("acepta el DNI tal como viene impreso, con puntos", () => {
    expect(normalizeDocumentNumber("30.123.456")).toBe("30123456")
    expect(isValidDocumentNumber("30.123.456")).toBe(true)
  })

  it("acepta los DNI viejos de 7 dígitos", () => {
    expect(isValidDocumentNumber("5123456")).toBe(true)
  })

  it("rechaza letras y longitudes imposibles", () => {
    expect(isValidDocumentNumber("30A23456")).toBe(false)
    expect(isValidDocumentNumber("123456")).toBe(false)
    expect(isValidDocumentNumber("301234567")).toBe(false)
  })
})
