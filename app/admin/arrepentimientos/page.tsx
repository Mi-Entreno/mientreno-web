import type { Metadata } from "next"

import { RevocationsScreen } from "@/features/revocations/components/revocations-screen"

export const metadata: Metadata = { title: "Arrepentimientos — Administración" }

export default function AdminRevocationsPage() {
  return <RevocationsScreen />
}
