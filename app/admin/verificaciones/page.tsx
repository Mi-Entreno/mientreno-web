import type { Metadata } from "next"

import { VerificationsScreen } from "@/features/trainer-verification-admin/components/verifications-screen"

export const metadata: Metadata = { title: "Verificaciones — Administración" }

export default function AdminVerificationsPage() {
  return <VerificationsScreen />
}
