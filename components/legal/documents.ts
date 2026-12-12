import { BriefcaseBusiness, Cookie, FileText, ShieldCheck, Store, UserX, type LucideIcon } from "lucide-react"

import { isBrandSignupEnabled } from "@/core/config/features"

/**
 * El índice de los documentos legales.
 *
 * Vive en un solo lugar porque las mismas tres entradas se listan en tres
 * sitios distintos —la sección `/documentos`, el pie de la portada y el nav
 * lateral de cada documento— y tenerlas repetidas garantizaba que tarde o
 * temprano una quedara con el título viejo o apuntando a una ruta muerta.
 *
 * El texto de cada documento no está acá sino en su propio componente
 * (`privacy-policy.tsx`, `terms-of-service.tsx`, `cookie-policy.tsx`): esto es
 * la tabla de contenidos, no el contenido.
 */
export interface LegalDocument {
  slug: string
  href: string
  icon: LucideIcon
  /** Título completo, el que encabeza la página y el `<title>`. */
  title: string
  /** Etiqueta corta para el pie y la navegación entre documentos. */
  shortTitle: string
  /** Una línea que dice de qué trata, para la tarjeta del índice. */
  description: string
}

/**
 * El único canal de contacto que publican los documentos: consultas, ejercicio
 * de derechos y pedidos de eliminación de cuenta sin la app.
 *
 * Vive acá porque lo citan la política de privacidad, la página de eliminación
 * y el pie de cada documento; repetido, el día que cambie quedaría uno viejo.
 * Same mailbox as `BRAND.supportEmail` in the student app (`../fitness_app`).
 */
export const SUPPORT_EMAIL = "soporte@mientrenoapp.com"

/**
 * La fecha que se muestra al pie de cada documento.
 *
 * Es una sola para todos a propósito: se escribieron juntos y se van a
 * revisar juntos. Cuando alguno cambie por separado, esto pasa a ser un campo
 * de `LegalDocument`.
 */
export const LEGAL_UPDATED_AT = "12 de diciembre de 2026"

/**
 * La misma fecha en ISO, que es la forma que viaja al backend.
 *
 * El registro manda esta versión dentro del bloque `legal` y el backend la
 * guarda tal cual en cada asiento de consentimiento: lo que hay que poder
 * probar es qué texto tuvo delante la persona, no cuál creía el servidor que
 * estaba publicado. Tiene que coincidir con `legal.documents.version` del
 * backend — si no, el alta funciona igual pero queda un WARN diciendo que el
 * cliente mostró otra cosa.
 *
 * Al editar cualquiera de los tres documentos hay que mover las dos: la de
 * arriba es la que lee el usuario, ésta es la que queda en la auditoría.
 */
export const LEGAL_DOCUMENTS_VERSION = "2026-12-12"

export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: "privacidad",
    href: "/documentos/privacidad",
    icon: ShieldCheck,
    title: "Política de privacidad",
    shortTitle: "Privacidad",
    description:
      "Qué datos recogemos, para qué los usamos, con quién los compartimos y qué podés hacer con ellos.",
  },
  {
    slug: "terminos",
    href: "/documentos/terminos",
    icon: FileText,
    title: "Términos y condiciones",
    shortTitle: "Términos y condiciones",
    description:
      "Las reglas de uso de Mi Entreno: qué ofrecemos, qué esperamos de vos y cómo funcionan las cuentas, los cobros y los desafíos con recompensa.",
  },
  {
    slug: "entrenadores",
    href: "/documentos/entrenadores",
    icon: BriefcaseBusiness,
    title: "Términos para entrenadores",
    shortTitle: "Entrenadores",
    description:
      "Cómo cobrás a tus alumnos, qué comisión hay (hoy ninguna) y qué podés hacer con sus datos.",
  },
  {
    slug: "comercios",
    href: "/documentos/comercios",
    icon: Store,
    title: "Términos para comercios",
    shortTitle: "Comercios",
    description:
      "Qué se compromete a entregar un comercio que ofrece recompensas y cómo puede usar los datos que recibe.",
  },
  {
    slug: "cookies",
    href: "/documentos/cookies",
    icon: Cookie,
    title: "Política de cookies",
    shortTitle: "Cookies",
    description:
      "Qué guardamos en tu navegador, por qué hace falta para mantener la sesión y qué pasa si lo bloqueás.",
  },
  {
    // No es un documento legal sino un procedimiento, pero vive acá porque
    // Google Play exige una URL pública, sin instalar la app, para pedir la
    // eliminación de la cuenta, y la política de privacidad la enlaza.
    slug: "eliminar-cuenta",
    href: "/documentos/eliminar-cuenta",
    icon: UserX,
    title: "Eliminar tu cuenta",
    shortTitle: "Eliminar cuenta",
    description:
      "Cómo pedir que borremos tu cuenta, con o sin la app, qué se borra y qué conservamos.",
  },
]

/**
 * Whether a document is published in this deploy.
 *
 * The merchants' terms only make sense while third-party merchants can sign up
 * (`isBrandSignupEnabled`). With sign-up closed the only merchant is Mi Entreno
 * itself, publishing its own rewards, and there is nobody to hold to them — so
 * the page is a 404 and no index, footer or form links to it.
 */
export function isPublished(document: LegalDocument): boolean {
  return document.slug !== "comercios" || isBrandSignupEnabled()
}

/** The documents to list: index, footer and the "seguí leyendo" nav. */
export function publishedLegalDocuments(): LegalDocument[] {
  return LEGAL_DOCUMENTS.filter(isPublished)
}

export function legalDocument(slug: string): LegalDocument {
  const found = LEGAL_DOCUMENTS.find((document) => document.slug === slug)
  if (!found) throw new Error(`Documento legal desconocido: ${slug}`)
  return found
}
