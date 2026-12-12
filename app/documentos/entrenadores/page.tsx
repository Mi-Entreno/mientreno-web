import { legalDocument } from "@/components/legal/documents"
import { LegalDocumentPage } from "@/components/legal/legal-document-page"
import { TrainerTerms } from "@/components/legal/trainer-terms"

const DOCUMENT = legalDocument("entrenadores")

export const metadata = { title: DOCUMENT.title, description: DOCUMENT.description }

export default function TrainerTermsDocumentPage() {
  return (
    <LegalDocumentPage document={DOCUMENT}>
      <TrainerTerms />
    </LegalDocumentPage>
  )
}
