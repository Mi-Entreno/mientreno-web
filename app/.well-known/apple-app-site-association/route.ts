import { appleAppSiteAssociation } from "@/lib/student-app-links"

/**
 * A route handler rather than a file in `public/`: the name has no extension,
 * so a static file would be served as `application/octet-stream`, and iOS only
 * accepts the file as JSON. Public because it is not in the `proxy.ts` matcher.
 */
export const dynamic = "force-static"

export function GET() {
  return Response.json(appleAppSiteAssociation())
}
