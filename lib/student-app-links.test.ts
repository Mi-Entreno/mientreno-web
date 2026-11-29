import { describe, expect, it } from "vitest"

import {
  appleAppSiteAssociation,
  assetLinks,
  groupInviteAppUrl,
  parseGroupInviteCode,
} from "./student-app-links"

describe("parseGroupInviteCode", () => {
  it("normalises case, spaces and dashes", () => {
    expect(parseGroupInviteCode("k7p-2qx")).toBe("K7P2QX")
    expect(parseGroupInviteCode("K7P%202QX")).toBe("K7P2QX")
  })

  it("rejects characters the backend never generates", () => {
    expect(parseGroupInviteCode("K7P2Q0")).toBeNull()
    expect(parseGroupInviteCode("ILOILO")).toBeNull()
  })

  it("rejects the wrong length", () => {
    expect(parseGroupInviteCode("K7P2Q")).toBeNull()
    expect(parseGroupInviteCode("K7P2QXA")).toBeNull()
  })
})

describe("groupInviteAppUrl", () => {
  it("is the deep link the student app handles", () => {
    expect(groupInviteAppUrl("K7P2QX")).toBe("mientreno://grupos/K7P2QX")
  })
})

describe("appleAppSiteAssociation", () => {
  it("claims only the invite paths for the student app", () => {
    expect(appleAppSiteAssociation()).toEqual({
      applinks: {
        details: [
          {
            appIDs: ["4ZTPWTG9TB.com.jjtech.mientreno"],
            components: [{ "/": "/g/*" }],
          },
        ],
      },
    })
  })
})

describe("assetLinks", () => {
  it("publishes nothing without fingerprints", () => {
    expect(assetLinks(undefined)).toBeNull()
    expect(assetLinks(" , ")).toBeNull()
  })

  it("lists every configured fingerprint for the student app", () => {
    const [statement] = assetLinks("aa:bb, CC:DD") ?? []
    expect(statement.target).toEqual({
      namespace: "android_app",
      package_name: "com.jjtech.mientreno.app",
      sha256_cert_fingerprints: ["AA:BB", "CC:DD"],
    })
  })
})
