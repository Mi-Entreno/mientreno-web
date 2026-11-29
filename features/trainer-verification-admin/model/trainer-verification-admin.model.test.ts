import { describe, expect, it } from "vitest"

import { compareDocuments, compareNames, fullName, isReviewable } from "./trainer-verification-admin.model"

describe("compareNames", () => {
  it("ignora mayúsculas, tildes y espacios de más", () => {
    expect(compareNames("Laura Gómez", "LAURA  GOMEZ")).toBe("match")
  })

  it("un segundo nombre de un solo lado sigue coincidiendo", () => {
    // El perfil dice «Laura», el DNI «Laura Beatriz».
    expect(compareNames("Laura Beatriz Gómez", "Laura Gómez")).toBe("match")
  })

  it("marca nombres distintos", () => {
    expect(compareNames("Laura Gómez", "Martín Pérez")).toBe("mismatch")
  })

  it("sin dato de un lado no es una discrepancia", () => {
    expect(compareNames("Laura Gómez", null)).toBe("unknown")
    expect(compareNames("", "Laura")).toBe("unknown")
  })
})

describe("compareDocuments", () => {
  it("compara sólo los dígitos", () => {
    expect(compareDocuments("30.123.456", "30123456")).toBe("match")
    expect(compareDocuments("30123456", "30123457")).toBe("mismatch")
    expect(compareDocuments("30123456", null)).toBe("unknown")
  })
})

describe("fullName", () => {
  it("tolera que falte una parte", () => {
    expect(fullName("Laura", null)).toBe("Laura")
    expect(fullName(null, " ")).toBeNull()
  })
})

describe("isReviewable", () => {
  it("sólo las pendientes se aprueban o rechazan", () => {
    expect(isReviewable({ status: "PENDING" })).toBe(true)
    expect(isReviewable({ status: "APPROVED" })).toBe(false)
    expect(isReviewable({ status: "REJECTED" })).toBe(false)
  })
})
