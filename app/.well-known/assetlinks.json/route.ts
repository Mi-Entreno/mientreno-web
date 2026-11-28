import { assetLinks } from "@/lib/student-app-links"

/**
 * Read per request, not at build time: the fingerprint is server-only config
 * and changing it in Vercel should not need a rebuild. 404 while it is unset —
 * Android then just opens `/g/CODE` in the browser, which still works.
 */
export const dynamic = "force-dynamic"

export function GET() {
  const statements = assetLinks(process.env.ANDROID_CERT_SHA256)
  if (!statements) return new Response(null, { status: 404 })
  return Response.json(statements)
}
