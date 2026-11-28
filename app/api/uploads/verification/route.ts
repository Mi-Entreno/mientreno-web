import { type NextRequest, NextResponse } from "next/server"

import { rejectImage, rejectionMessage } from "@/core/media/image"
import { serverEnv } from "@/core/config/env"
import { ensureFreshSession } from "@/server/upstream"

/**
 * Identity-verification upload: a DNI front, back and selfie, plus the
 * document number and legal name (`BACKEND_REQUIREMENTS.md` §12.3).
 *
 * A handler rather than `apiFetch` to the generic proxy for two reasons, the
 * same as `app/api/uploads/avatar`:
 *
 *  - The three images are checked here, at the boundary, before they leave.
 *    These are ID photos; a rejected one should never reach storage at all.
 *  - The app talks to one stable endpoint of ours. `UPSTREAM_PATH` is the
 *    whole seam if the backend lands it somewhere else.
 *
 * Unlike the avatar route this passes the upstream body through verbatim:
 * the trainer card reads the 201 as the new status, and a 409 or a field map
 * from bean validation reaches `core/http/errors.ts` untouched. A 404 also
 * stays a 404, which is what `isMissingFeature` keys on while §12 is not
 * deployed.
 */
const UPSTREAM_PATH = "/api/trainer/verification"

const IMAGE_PARTS = ["front", "back", "selfie"] as const
const TEXT_PARTS = ["documentNumber", "legalFirstName", "legalLastName"] as const

const PART_LABELS: Record<(typeof IMAGE_PARTS)[number], string> = {
  front: "el frente del DNI",
  back: "el dorso del DNI",
  selfie: "la selfie",
}

export async function POST(req: NextRequest) {
  const session = await ensureFreshSession()
  if (!session) {
    return NextResponse.json({ message: "Tu sesión expiró" }, { status: 401 })
  }

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ message: "No pudimos leer los archivos. Volvé a intentarlo." }, { status: 400 })
  }

  const body = new FormData()

  for (const name of TEXT_PARTS) {
    const value = form.get(name)
    if (typeof value !== "string" || value.trim() === "") {
      return NextResponse.json({ message: "Faltan datos del documento." }, { status: 400 })
    }
    body.append(name, value.trim())
  }

  for (const name of IMAGE_PARTS) {
    const part = form.get(name)
    if (!(part instanceof File)) {
      return NextResponse.json({ message: `Falta ${PART_LABELS[name]}.` }, { status: 400 })
    }

    // The browser checked too; a handler never trusts its client.
    const rejection = rejectImage(part)
    if (rejection) {
      return NextResponse.json(
        { message: `Revisá ${PART_LABELS[name]}: ${rejectionMessage(rejection)}` },
        { status: rejection.reason === "size" ? 413 : 415 },
      )
    }
    body.append(name, part, part.name)
  }

  let url: string
  try {
    url = `${serverEnv().API_URL}${UPSTREAM_PATH}`
  } catch (error) {
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Configuración de entorno inválida" },
      { status: 500 },
    )
  }

  let upstream: Response
  try {
    upstream = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${session.accessToken}` },
      body,
      cache: "no-store",
    })
  } catch {
    return NextResponse.json(
      { message: "Estamos teniendo un pequeño inconveniente. Intentá nuevamente en unos minutos." },
      { status: 502 },
    )
  }

  // 405 is Spring's answer when only the GET exists: the same "not built yet".
  const status = upstream.status === 405 ? 404 : upstream.status
  const text = await upstream.text().catch(() => "")

  return new NextResponse(text || null, {
    status,
    headers: { "content-type": upstream.headers.get("content-type") ?? "application/json" },
  })
}

export const maxDuration = 30
