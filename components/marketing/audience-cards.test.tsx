import { render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { AudienceCards } from "./audience-cards"
import { SiteFooter } from "./site-footer"

/**
 * Los comercios sólo aparecen en la portada con `NEXT_PUBLIC_BRANDS_ENABLED`
 * prendido, y aun así `NEXT_PUBLIC_BRAND_SIGNUP_ENABLED=false` tiene que
 * borrarlos —tarjeta y enlace del pie— sin tocar a los entrenadores.
 */
describe("los comercios en la portada", () => {
  afterEach(() => vi.unstubAllEnvs())

  function hrefs(container: HTMLElement) {
    return [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"))
  }

  it("no aparecen mientras los comercios estén apagados, que es el default", () => {
    const { container } = render(<AudienceCards />)

    expect(hrefs(container)).toEqual(["/login", "/register"])
    expect(screen.queryByText(/comercio/i)).not.toBeInTheDocument()
    expect(hrefs(render(<SiteFooter />).container)).not.toContain("/comercio/login")
  })

  it("muestran su tarjeta con los comercios prendidos", () => {
    vi.stubEnv("NEXT_PUBLIC_BRANDS_ENABLED", "true")
    const { container } = render(<AudienceCards />)

    expect(hrefs(container)).toEqual(
      expect.arrayContaining(["/comercio/login", "/comercio/register"]),
    )
    expect(screen.getByRole("heading", { name: /desde dónde entrás/i })).toBeInTheDocument()
  })

  it("desaparecen de las tarjetas con el registro apagado", () => {
    vi.stubEnv("NEXT_PUBLIC_BRANDS_ENABLED", "true")
    vi.stubEnv("NEXT_PUBLIC_BRAND_SIGNUP_ENABLED", "false")
    const { container } = render(<AudienceCards />)

    expect(hrefs(container)).toEqual(["/login", "/register"])
    expect(screen.queryByText(/para comercios/i)).not.toBeInTheDocument()
    expect(screen.queryByRole("heading", { name: /desde dónde entrás/i })).not.toBeInTheDocument()
  })

  it("desaparecen del pie con el registro apagado", () => {
    vi.stubEnv("NEXT_PUBLIC_BRANDS_ENABLED", "true")
    expect(hrefs(render(<SiteFooter />).container)).toContain("/comercio/login")

    vi.stubEnv("NEXT_PUBLIC_BRAND_SIGNUP_ENABLED", "false")
    expect(hrefs(render(<SiteFooter />).container)).not.toContain("/comercio/login")
  })
})
