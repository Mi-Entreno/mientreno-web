import Link from "next/link"

import { SUPPORT_EMAIL } from "@/components/legal/documents"
import { LegalContact, LegalSection } from "@/components/legal/legal-prose"

const LINK = "font-medium text-foreground underline underline-offset-4"

/**
 * Las condiciones particulares para entrenadores, sin encabezado ni chrome.
 *
 * Existen porque la relación con un entrenador no es sólo de consumo: cobra a
 * sus alumnos a través de la plataforma, y eso necesita reglas propias —quién
 * cobra, quién factura, qué comisión hay— que los Términos generales no tienen
 * por qué contarle a un alumno. Sin este documento, una comisión cobrada sería
 * una comisión no pactada (auditoría legal, 2026-12).
 *
 * Atado al código:
 *
 * - Comisión: `mercadopago.application-fee-percent` y el límite
 *   `TRAINER_MARKETPLACE_FEE_PERCENT` de cada plan, hoy 0. Volver a cobrarla
 *   exige cambiar este texto antes, con el preaviso que dice abajo.
 * - Mercado Pago: OAuth por entrenador; el cobro se acredita en su cuenta
 *   (`PaymentService`, `MercadoPagoGateway.createPreferenceForTrainer`).
 * - Transferencias: el entrenador confirma el pago (`BankTransferPaymentService`).
 */
export function TrainerTerms() {
  return (
    <>
      <LegalSection title="A quién se aplican">
        <p>
          Estas condiciones se aplican a quienes usan Mi Entreno como entrenadores y complementan los{" "}
          <Link href="/documentos/terminos" className={LINK}>
            Términos y Condiciones
          </Link>{" "}
          y la{" "}
          <Link href="/documentos/privacidad" className={LINK}>
            Política de Privacidad
          </Link>
          . Si algo de acá contradice los Términos generales, para entrenadores rige esto.
        </p>
      </LegalSection>

      <LegalSection title="Tu actividad profesional">
        <p>
          Prestás tus servicios de entrenamiento por tu cuenta, de forma independiente. Mi Entreno te da
          las herramientas para hacerlo, pero no es tu empleador, no te contrata, no fija tus precios y
          no dirige cómo entrenás a tus alumnos.
        </p>
        <p>
          Sos responsable de contar con la formación, las certificaciones y las habilitaciones que exija
          tu actividad, de que la información de tu perfil sea verdadera, de las indicaciones que das y de
          cumplir tus obligaciones fiscales y previsionales.
        </p>
      </LegalSection>

      <LegalSection title="Cómo cobrás a tus alumnos">
        <p>
          Podés cobrar los planes que ofrecés con Mercado Pago, vinculando tu propia cuenta, o por
          transferencia bancaria a la cuenta que cargues.
        </p>
        <ul>
          <li>
            <strong>Mercado Pago:</strong> el pago del alumno se acredita directamente en tu cuenta de
            Mercado Pago. Mercado Pago te descuenta sus propios costos de procesamiento según tus
            condiciones con ellos.
          </li>
          <li>
            <strong>Transferencia:</strong> el alumno te transfiere directamente. Vos confirmás el pago
            en la plataforma y sos responsable de que tus datos bancarios sean correctos.
          </li>
        </ul>
        <p>
          En los dos casos, el dinero es tuyo y Mi Entreno no lo recibe ni lo retiene. Sos quien le
          presta el servicio al alumno y quien debe emitirle el comprobante que corresponda.
        </p>
      </LegalSection>

      <LegalSection title="Comisión de Mi Entreno">
        <p>
          Hoy Mi Entreno <strong>no cobra comisión</strong> sobre lo que tus alumnos te pagan.
        </p>
        <p>
          Si en el futuro decidiéramos cobrarla, te vamos a avisar por email con al menos 30 días de
          anticipación, indicando el porcentaje, desde cuándo rige y si cambia según tu plan. Sólo se
          aplicará a los cobros que se generen después de esa fecha, y Mi Entreno te emitirá el
          comprobante por la comisión. Si no estás de acuerdo, podés desvincular Mercado Pago, cobrar por
          transferencia o dar de baja tu cuenta antes de que rija.
        </p>
      </LegalSection>

      <LegalSection title="Plan Pro">
        <p>
          Pro es la suscripción que le pagás a Mi Entreno por más capacidad y herramientas. Su precio,
          renovación, baja y derecho de arrepentimiento siguen las reglas de los{" "}
          <Link href="/documentos/terminos" className={LINK}>
            Términos y Condiciones
          </Link>
          . Si te das de baja, conservás a los alumnos que ya tenías, pero no podés sumar más allá de los
          límites del plan gratuito.
        </p>
      </LegalSection>

      <LegalSection title="Los datos de tus alumnos">
        <p>
          Accedés a datos de tus alumnos, algunos de ellos sensibles, como peso, medidas, fotos de
          progreso y alergias. Los podés usar sólo para prestarles tu servicio dentro de Mi Entreno: no
          los podés copiar a otras bases, compartir con terceros ni usar para otros fines, y tenés que
          cuidar que nadie más acceda a tu cuenta.
        </p>
        <p>
          Si un alumno te pide algo sobre sus datos (verlos, corregirlos o borrarlos), derivalo a{" "}
          <a href={`mailto:${SUPPORT_EMAIL}`} className={LINK}>
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Suspensión">
        <p>
          Podemos suspender o dar de baja una cuenta de entrenador si se atribuye títulos que no tiene,
          pone en riesgo la salud de sus alumnos, usa sus datos para otros fines o incumple estas
          condiciones. Antes de hacerlo te pedimos explicaciones, salvo que la urgencia no lo permita.
        </p>
      </LegalSection>

      <LegalContact />
    </>
  )
}
