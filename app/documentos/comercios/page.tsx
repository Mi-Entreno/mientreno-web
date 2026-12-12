import { notFound } from "next/navigation"

import { isPublished, legalDocument } from "@/components/legal/documents"
import { LegalDocumentPage } from "@/components/legal/legal-document-page"
import { BrandTerms } from "@/components/legal/brand-terms"

const DOCUMENT = legalDocument("comercios")

export const metadata = { title: DOCUMENT.title, description: DOCUMENT.description }

export default function BrandTermsDocumentPage() {
  // Hidden while merchant sign-up is closed: see `isPublished`.
  if (!isPublished(DOCUMENT)) notFound()

  return (
    <LegalDocumentPage document={DOCUMENT}>
      <BrandTerms />
    </LegalDocumentPage>
  )
}
