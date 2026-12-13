import Link from "next/link"

import { LegalContact, LegalSection } from "@/components/legal/legal-prose"

const LINK = "font-medium text-foreground underline underline-offset-4"

/**
 * Las condiciones particulares para comercios, sin encabezado ni chrome.
 *
 * Un comercio que aporta premios a los desafíos queda, frente al alumno, en la
 * misma cadena que Mi Entreno (Ley 24.240, art. 40), y recibe datos de alumnos
 * al canjear. Sin reglas escritas sobre entrega, stock y uso de esos datos, Mi
 * Entreno respondería por cosas que no controla (auditoría legal, 2026-12).
 *
 * Atado al código:
 *
 * - Datos: nombre de pila al aceptar y email al canjear
 *   (`ChallengeParticipantResponseDTO`, `BrandRedemptionResponseDTO`).
 * - Cancelar un desafío reintegra las repes (`RepEntryType.CHALLENGE_REFUND`).
 * - Hoy no hay cobro a comercios; el CUIT se guarda para el día que lo haya.
 */
export function BrandTerms() {
  return (
    <>
      <LegalSection title="A quién se aplican">
        <p>
          Estas condiciones se aplican a los comercios y marcas que ofrecen recompensas en los desafíos
          de Mi Entreno, y complementan los{" "}
          <Link href="/documentos/terminos" className={LINK}>
            Términos y Condiciones
          </Link>
          .
        </p>
      </LegalSection>

      <LegalSection title="Qué ofrecés y qué te comprometés a cumplir">
        <ul>
          <li>
            Cada recompensa que publicás tiene que existir, estar descripta con exactitud (qué es, cuántas
            unidades hay, dónde y hasta cuándo se retira) y poder entregarse en esas condiciones.
          </li>
          <li>
            Las unidades que publicás quedan reservadas para los alumnos que aceptan el desafío. Tenés que
            entregar cada recompensa canjeada, sin costo para el alumno, en el lugar y el plazo indicados.
          </li>
          <li>
            Respondés por la calidad, la garantía y la seguridad de lo que entregás, como cualquier
            proveedor frente a un consumidor.
          </li>
          <li>
            Si cancelás un desafío, a los alumnos que lo habían desbloqueado se les devuelven las repes.
            Las recompensas ya canjeadas se entregan igual.
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="Los datos que recibís">
        <p>
          Cuando un alumno acepta tu desafío ves su nombre de pila, y cuando canjea la recompensa,
          también su email. Los recibís sólo para contactarlo y entregarle esa recompensa. No los podés
          usar para enviarle publicidad, sumarlo a listas, cederlos ni usarlos para otros fines, salvo que
          esa persona te lo autorice aparte. Sos responsable de cuidarlos y de borrarlos cuando ya no los
          necesites para la entrega.
        </p>
      </LegalSection>

      <LegalSection title="Costo">
        <p>
          Publicar desafíos no tiene costo para el comercio y Mi Entreno no te pide nada a cambio de la
          exposición en la app. Si eso cambiara, te lo vamos a informar con anticipación y por escrito, y
          no se aplicará a desafíos ya publicados.
        </p>
      </LegalSection>

      <LegalSection title="Suspensión">
        <p>
          Podemos pausar o dar de baja desafíos y cuentas de comercios que no entreguen lo prometido,
          publiquen información falsa o usen indebidamente los datos de los alumnos.
        </p>
      </LegalSection>

      <LegalContact />
    </>
  )
}
