import type { Metadata } from "next"

import { PublicHeader } from "@/components/marketing/public-header"
import { SiteFooter } from "@/components/marketing/site-footer"
import { RevocationForm } from "@/features/revocations/components/revocation-form"

export const metadata: Metadata = {
  title: "Botón de arrepentimiento — Mi Entreno",
  description: "Revocá una compra de Mi Entreno dentro de los 10 días, sin iniciar sesión.",
}

/**
 * The withdrawal button (Res. SCI 424/2020), public on purpose.
 *
 * Outside `/dashboard` and absent from the guard's matcher in `proxy.ts`: the
 * rule forbids asking for prior registration or login, and it has to be one
 * click from the home page — the footer links here on every public page.
 */
export default function RevocationPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader link={{ href: "/documentos", label: "Documentos" }} />

      <main className="flex-1">
        <div className="mx-auto flex max-w-prose flex-col gap-6 px-5 py-12 sm:px-8 lg:py-16">
          <div>
            <h1 className="font-heading text-headline font-semibold tracking-tight uppercase text-balance">
              Botón de arrepentimiento
            </h1>
            <p className="mt-2 text-body-lg text-muted-foreground text-pretty">
              Si contrataste Premium o Pro hace 10 días corridos o menos, podés revocar la compra sin dar
              motivos y sin costo. No hace falta iniciar sesión: completá el formulario y te damos un
              código de constancia en el momento.
            </p>
          </div>

          <RevocationForm />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
