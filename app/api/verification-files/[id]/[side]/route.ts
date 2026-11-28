import type { NextRequest } from "next/server"

import { proxyToUpstream } from "@/server/upstream"

/**
 * Authenticated proxy for one identity-verification photo, for the admin
 * review dialog (`BACKEND_REQUIREMENTS.md` §12.4).
 *
 * Same reasoning as `app/api/proofs/[id]`: the backend never publishes a
 * storage URL for these, and an `<img src>` sends no `Authorization`. The
 * backend checks `ROLE_ADMIN`; this route only narrows what can be asked for
 * — one numeric id and one of three sides — so it cannot be used to reach a
 * different endpoint.
 *
 * `no-store` rather than the proof's `max-age=300`: these are ID documents and
 * selfies, and an admin's browser cache is not a place to keep them.
 */
const SIDES = new Set(["front", "back", "selfie"])

async function handler(req: NextRequest, ctx: { params: Promise<{ id: string; side: string }> }) {
  const { id, side } = await ctx.params

  if (!/^\d+$/.test(id) || !SIDES.has(side)) {
    return new Response(JSON.stringify({ message: "Archivo no encontrado" }), {
      status: 404,
      headers: { "content-type": "application/json" },
    })
  }

  const response = await proxyToUpstream(req, `/api/admin/trainer-verifications/${id}/files/${side}`)
  response.headers.set("Cache-Control", "private, no-store")
  return response
}

export { handler as GET, handler as HEAD }
