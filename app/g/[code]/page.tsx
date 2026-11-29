import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PublicHeader } from "@/components/marketing/public-header"
import { SiteFooter } from "@/components/marketing/site-footer"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { groupInviteAppUrl, parseGroupInviteCode, STUDENT_APP } from "@/lib/student-app-links"

export const metadata: Metadata = {
  title: "Invitación a un grupo — Mi Entreno",
  description: "Te invitaron a competir en un ranking de amigos en Mi Entreno.",
  // The code is enough to join the group; it must not end up in a search index.
  robots: { index: false, follow: false },
}

/**
 * Friend-group invite link, shared from the student app.
 *
 * With the app installed and the `.well-known` files in place, iOS and Android
 * open this URL in the app and the page is never seen. It is what shows when
 * they did not: no app, a browser that ignores app links, or a link opened from
 * inside an in-app browser. So it only gets the code to the app — the button
 * deep-links, and the code is printed for the "Unirme con código" fallback.
 *
 * It never calls the API: the group name would need an endpoint that answers
 * to anyone holding a code, and joining is done in the app anyway.
 */
export default async function GroupInvitePage({ params }: { params: Promise<{ code: string }> }) {
  const code = parseGroupInviteCode((await params).code)
  if (!code) notFound()

  return (
    <div className="flex min-h-svh flex-col">
      <PublicHeader link={{ href: "/soporte", label: "Soporte" }} />

      <main className="flex-1">
        <div className="mx-auto flex max-w-prose flex-col gap-8 px-5 py-12 sm:px-8 lg:py-16">
          <div>
            <h1 className="font-heading text-headline font-semibold tracking-tight uppercase text-balance">
              Te invitaron a un grupo
            </h1>
            <p className="mt-2 text-body-lg text-muted-foreground text-pretty">
              Sumate al ranking con tus amigos en Mi Entreno: kilos, entrenamientos, racha y más, semana a
              semana.
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-6 text-center">
            <p className="text-caption text-muted-foreground">Código del grupo</p>
            <p className="font-heading text-headline font-semibold tracking-[0.3em] select-all">{code}</p>
          </div>

          <div className="flex flex-col gap-3">
            <a href={groupInviteAppUrl(code)} className={cn(buttonVariants({ size: "lg" }), "h-11 px-5")}>
              Abrir en Mi Entreno
            </a>
            <p className="text-body text-muted-foreground text-pretty">
              Si no se abre, entrá a la app y andá a Progreso → Rankings con amigos → Unirme con código.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-body font-semibold">¿Todavía no tenés la app?</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href={STUDENT_APP.appStoreUrl}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 flex-1 px-5")}
              >
                App Store
              </a>
              <a
                href={STUDENT_APP.playStoreUrl}
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 flex-1 px-5")}
              >
                Google Play
              </a>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
