"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { BadgeCheck, Clock, ShieldCheck, ShieldX } from "lucide-react"
import Link from "next/link"
import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"

import { ErrorState } from "@/components/dashboard/error-state"
import { BarsLoader } from "@/components/ui/bars-loader"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { StatusPill } from "@/features/brand/components/status-pill"
import { formatDate } from "@/lib/format"

import { useSubmitVerification, useTrainerVerification } from "../hooks/use-trainer-verification"
import {
  VERIFICATION_STATUS_LABELS,
  canSubmit,
  isValidDocumentNumber,
  verificationTone,
  type TrainerVerification,
} from "../model/trainer-verification.model"
import { DocumentPhotoField } from "./document-photo-field"

/**
 * "Verificación de identidad" on `/dashboard/profile`.
 *
 * Verifying is optional and blocks nothing: a verified trainer gets a badge in
 * front of students, which is the whole incentive. So the card explains what it
 * is for before it asks for a document, and says who sees the photos and for
 * how long — a selfie with a DNI is the most sensitive thing this panel asks
 * for (`BACKEND_REQUIREMENTS.md` §12.6).
 */
export function VerificationCard() {
  const verification = useTrainerVerification()

  return (
    <section className="flex flex-col gap-4" aria-labelledby="verification-title">
      <div>
        <h2 id="verification-title" className="font-heading text-subtitle font-semibold tracking-tight">
          Verificación de identidad
        </h2>
        <p className="mt-1 text-body text-muted-foreground text-pretty">
          Confirmá que sos quien decís ser. Tus alumnos van a ver la insignia «Verificado» en tu perfil.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        {verification.isLoading ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : verification.isUnavailable ? (
          <p className="text-body text-muted-foreground text-pretty">
            La verificación de identidad todavía no está disponible. Muy pronto vas a poder hacerla desde acá.
          </p>
        ) : verification.isError ? (
          <ErrorState error={verification.error} inline onRetry={() => verification.refetch()} />
        ) : verification.data ? (
          <VerificationBody verification={verification.data} />
        ) : null}
      </div>
    </section>
  )
}

function VerificationBody({ verification }: { verification: TrainerVerification }) {
  // A rejected trainer reads the reason first and opens the form on purpose.
  const [resubmitting, setResubmitting] = useState(false)
  const showForm = verification.status === "NOT_SUBMITTED" || (verification.status === "REJECTED" && resubmitting)

  return (
    <div className="flex flex-col gap-6">
      <StatusSummary verification={verification} />

      {verification.status === "REJECTED" && !resubmitting && canSubmit(verification.status) && (
        <Button className="self-start" onClick={() => setResubmitting(true)}>
          Volver a enviar
        </Button>
      )}

      {showForm && <VerificationForm />}
    </div>
  )
}

function StatusSummary({ verification }: { verification: TrainerVerification }) {
  const { status } = verification
  const Icon =
    status === "APPROVED" ? BadgeCheck : status === "PENDING" ? Clock : status === "REJECTED" ? ShieldX : ShieldCheck

  const text = {
    NOT_SUBMITTED:
      "Subí una foto de tu DNI de los dos lados y una selfie sosteniéndolo. Lo revisa una persona del equipo de Mi Entreno.",
    PENDING: `Recibimos tus datos${verification.submittedAt ? ` el ${formatDate(verification.submittedAt)}` : ""}. Los revisamos en general en uno o dos días hábiles y te avisamos.`,
    APPROVED: `Tu identidad está verificada${verification.documentNumberLast3 ? ` (DNI terminado en ${verification.documentNumberLast3})` : ""}. Tus alumnos ven la insignia en tu perfil.`,
    REJECTED: "No pudimos verificar tu identidad con lo que enviaste. Podés volver a intentarlo.",
  }[status]

  return (
    <div className="flex items-start gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
        <Icon className="size-5" />
      </div>
      <div className="flex min-w-0 flex-col gap-1.5">
        <StatusPill tone={verificationTone(status)}>{VERIFICATION_STATUS_LABELS[status]}</StatusPill>
        <p className="max-w-prose text-body text-muted-foreground text-pretty">{text}</p>
        {status === "REJECTED" && verification.rejectionReason && (
          <p className="max-w-prose rounded-lg border border-border bg-secondary/40 p-3 text-body text-pretty">
            <span className="font-medium">Motivo: </span>
            {verification.rejectionReason}
          </p>
        )}
      </div>
    </div>
  )
}

const photo = (message: string) =>
  z.custom<File | null>((value) => value instanceof File, { message })

const schema = z.object({
  documentNumber: z
    .string()
    .trim()
    .refine(isValidDocumentNumber, "Revisá el número: el DNI tiene 7 u 8 dígitos"),
  legalFirstName: z.string().trim().min(1, "Escribí tu nombre como figura en el DNI").max(100),
  legalLastName: z.string().trim().min(1, "Escribí tu apellido como figura en el DNI").max(100),
  front: photo("Falta la foto del frente"),
  back: photo("Falta la foto del dorso"),
  selfie: photo("Falta la selfie con el DNI"),
})

type FormValues = z.infer<typeof schema>

const EMPTY: FormValues = {
  documentNumber: "",
  legalFirstName: "",
  legalLastName: "",
  front: null,
  back: null,
  selfie: null,
}

function VerificationForm() {
  const submit = useSubmitVerification()
  const { register, handleSubmit, control, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: EMPTY,
  })
  const { errors } = formState
  const busy = submit.isPending

  const onSubmit = handleSubmit((values) => {
    // The schema already guarantees all three; this narrows the type.
    if (!values.front || !values.back || !values.selfie) return
    submit.mutate({
      documentNumber: values.documentNumber,
      legalFirstName: values.legalFirstName,
      legalLastName: values.legalLastName,
      front: values.front,
      back: values.back,
      selfie: values.selfie,
    })
  })

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <TextField id="documentNumber" label="Número de DNI" error={errors.documentNumber?.message}>
          <Input
            id="documentNumber"
            inputMode="numeric"
            autoComplete="off"
            placeholder="30123456"
            disabled={busy}
            aria-invalid={Boolean(errors.documentNumber)}
            {...register("documentNumber")}
          />
        </TextField>
        <TextField id="legalFirstName" label="Nombres (como en el DNI)" error={errors.legalFirstName?.message}>
          <Input
            id="legalFirstName"
            autoComplete="given-name"
            disabled={busy}
            aria-invalid={Boolean(errors.legalFirstName)}
            {...register("legalFirstName")}
          />
        </TextField>
        <TextField id="legalLastName" label="Apellidos (como en el DNI)" error={errors.legalLastName?.message}>
          <Input
            id="legalLastName"
            autoComplete="family-name"
            disabled={busy}
            aria-invalid={Boolean(errors.legalLastName)}
            {...register("legalLastName")}
          />
        </TextField>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Controller
          control={control}
          name="front"
          render={({ field, fieldState }) => (
            <DocumentPhotoField
              id="verification-front"
              label="DNI, frente"
              hint="Que se lean el nombre y el número, sin reflejos."
              capture="environment"
              file={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              disabled={busy}
            />
          )}
        />
        <Controller
          control={control}
          name="back"
          render={({ field, fieldState }) => (
            <DocumentPhotoField
              id="verification-back"
              label="DNI, dorso"
              hint="Con el código de barras completo dentro de la foto."
              capture="environment"
              file={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              disabled={busy}
            />
          )}
        />
        <Controller
          control={control}
          name="selfie"
          render={({ field, fieldState }) => (
            <DocumentPhotoField
              id="verification-selfie"
              label="Selfie con tu DNI"
              hint="Tu cara y el frente del DNI, los dos bien visibles."
              capture="user"
              file={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
              disabled={busy}
            />
          )}
        />
      </div>

      <p className="max-w-prose rounded-lg border border-border bg-secondary/40 p-3 text-caption text-muted-foreground text-pretty">
        Las fotos las ve sólo el equipo de Mi Entreno, únicamente para verificar tu identidad. Las borramos 90
        días después de revisarlas; guardamos el resultado y tu número de DNI. Más detalles en la{" "}
        <Link href="/documentos/privacidad" className="underline underline-offset-2" target="_blank">
          política de privacidad
        </Link>
        .
      </p>

      <Button type="submit" className="self-start" disabled={busy}>
        {busy && <BarsLoader />}
        {busy ? `Enviando… ${submit.progress}%` : "Enviar para revisión"}
      </Button>
    </form>
  )
}

function TextField({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-caption text-error-text">
          {error}
        </p>
      )}
    </div>
  )
}
