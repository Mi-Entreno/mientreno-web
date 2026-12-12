import { afterEach, describe, expect, it, vi } from "vitest"

import { isPublished, legalDocument, publishedLegalDocuments } from "./documents"

const slugs = () => publishedLegalDocuments().map((document) => document.slug)

describe("published legal documents", () => {
  afterEach(() => vi.unstubAllEnvs())

  it("hides the merchant terms while merchants are off", () => {
    vi.stubEnv("NEXT_PUBLIC_BRANDS_ENABLED", "false")
    expect(slugs()).not.toContain("comercios")
    expect(isPublished(legalDocument("comercios"))).toBe(false)
    expect(slugs()).toContain("entrenadores")
  })

  it("hides them too when the only merchant is Mi Entreno (sign-up closed)", () => {
    vi.stubEnv("NEXT_PUBLIC_BRANDS_ENABLED", "true")
    vi.stubEnv("NEXT_PUBLIC_BRAND_SIGNUP_ENABLED", "false")
    expect(slugs()).not.toContain("comercios")
  })

  it("publishes them once third-party merchants can sign up", () => {
    vi.stubEnv("NEXT_PUBLIC_BRANDS_ENABLED", "true")
    vi.stubEnv("NEXT_PUBLIC_BRAND_SIGNUP_ENABLED", "true")
    expect(slugs()).toContain("comercios")
  })
})
