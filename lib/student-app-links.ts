/**
 * Links into the student app (`../fitness_app`): the friend-group invite page
 * at `/g/CODE` and the two `.well-known` files that let iOS and Android open
 * that URL straight in the app instead of the browser.
 *
 * The identifiers mirror `fitness_app/app.json`. If the bundle id or the
 * Android package ever changes there, it changes here, or the OS stops handing
 * the link to the app — silently, the page still loads.
 */

export const STUDENT_APP = {
  appleTeamId: "4ZTPWTG9TB",
  iosBundleId: "com.jjtech.mientreno",
  androidPackage: "com.jjtech.mientreno.app",
  appStoreUrl: "https://apps.apple.com/app/id6801917665",
  playStoreUrl: "https://play.google.com/store/apps/details?id=com.jjtech.mientreno.app",
  scheme: "mientreno",
} as const

/** Paths the app claims. Everything else on the domain stays in the browser. */
export const APP_LINK_PATHS = ["/g/*"] as const

/**
 * Same alphabet as the backend's `InviteCodeGenerator` (no 0/O, no 1/I/L) and
 * `fitness_app/src/domain/groupInviteCode.ts`.
 */
const INVITE_CODE_PATTERN = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/

/** The code from the URL segment, or `null` when it cannot be one. */
export function parseGroupInviteCode(raw: string): string | null {
  const code = decodeURIComponent(raw).trim().toUpperCase().replace(/[\s-]/g, "")
  return INVITE_CODE_PATTERN.test(code) ? code : null
}

/** What the "Abrir en Mi Entreno" button opens when the OS did not already. */
export const groupInviteAppUrl = (code: string) => `${STUDENT_APP.scheme}://grupos/${code}`

/** `/.well-known/apple-app-site-association` — Universal Links. */
export function appleAppSiteAssociation() {
  return {
    applinks: {
      details: [
        {
          appIDs: [`${STUDENT_APP.appleTeamId}.${STUDENT_APP.iosBundleId}`],
          components: APP_LINK_PATHS.map((path) => ({ "/": path })),
        },
      ],
    },
  }
}

/**
 * `/.well-known/assetlinks.json` — Android App Links.
 *
 * The fingerprints come from `ANDROID_CERT_SHA256` (comma-separated) and not
 * from this file: the one that matters is the Play App Signing key, which lives
 * in the Play Console, and a made-up value here would fail verification with no
 * error anywhere. Without fingerprints there is nothing to publish.
 */
export function assetLinks(fingerprintsEnv: string | undefined) {
  const fingerprints = (fingerprintsEnv ?? "")
    .split(",")
    .map((value) => value.trim().toUpperCase())
    .filter(Boolean)

  if (fingerprints.length === 0) return null

  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: STUDENT_APP.androidPackage,
        sha256_cert_fingerprints: fingerprints,
      },
    },
  ]
}
