"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { SUPPORT_EMAIL } from "@/components/legal/documents"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { userMessage } from "@/core/http/user-message"
import { AuthField, AuthFieldFrame, FieldError } from "@/features/auth/components/auth-field"

import { isRateLimited, useCreateRevocation } from "../hooks/use-revocations"
import { NEXT_STEP, PURCHASE_LABELS, type RevocationPurchase } from "../model/revocation.model"

const PURCHASES = Object.keys(PURCHASE_LABELS) as RevocationPurchase[]

const schema = z.object({
  email: z.email("Ingresá un email válido"),
  fullName: z.string().trim().min(1, "Ingresá tu nombre").max(120),
  purchase: z.enum(PURCHASES as [RevocationPurchase, ...RevocationPurchase[]], {
    error: "Elegí qué compra querés revocar",
  }),
  reference: z.string().max(120),
  details: z.string().max(1000),
})

type FormValues = z.infer<typeof schema>

/**
 * The withdrawal button's form (Res. SCI 424/2020).
 *
 * No account, no login and no captcha: the rule forbids asking for prior
 * registration, so the only gate is the backend's per-IP limit. The receipt
 * code is shown here, in the same channel the request came from, and also
 * mailed — if the email bounces the person still leaves with the code.
 */
export function RevocationForm() {
  const create = useCreateRevocation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", fullName: "", reference: "", details: "" },
  })

  if (create.data) {
    // What was sent, not what the form holds now: the receipt is about that request.
    const purchase = create.variables?.purchase
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 text-foreground">
          <CheckCircle2 className="size-5 text-success" aria-hidden />
          <h2 className="font-heading text-subtitle font-semibold">Recibimos tu pedido</h2>
        </div>
        <p className="text-body text-foreground-secondary">
          Tu código de constancia es{" "}
          <strong className="font-mono text-foreground select-all">{create.data.code}</strong>. Guardalo:
          también te lo mandamos por email.
        </p>
        {purchase && <p className="text-body text-foreground-secondary">{NEXT_STEP[purchase]}</p>}
        <p className="text-caption text-muted-foreground">
          ¿Dudas? Escribinos a {SUPPORT_EMAIL} indicando el código.
        </p>
      </div>
    )
  }

  const submitError = create.error
    ? isRateLimited(create.error)
      ? `Recibimos muchos pedidos desde tu conexión. Esperá unos minutos o escribinos a ${SUPPORT_EMAIL}.`
      : userMessage(create.error)
    : null

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => create.mutate(values))}
      className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6"
    >
      <AuthField
        id="revocation-email"
        label="Email con el que hiciste la compra"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />

      <AuthField
        id="revocation-name"
        label="Nombre y apellido"
        autoComplete="name"
        error={errors.fullName?.message}
        {...register("fullName")}
      />

      <fieldset className="flex flex-col gap-2" aria-describedby={errors.purchase ? "revocation-purchase-error" : undefined}>
        <legend className="mb-1 text-body font-medium text-foreground">¿Qué compra querés revocar?</legend>
        {PURCHASES.map((purchase) => (
          <label key={purchase} className="flex items-center gap-2.5 text-body text-foreground-secondary">
            <input type="radio" value={purchase} className="size-4 accent-primary" {...register("purchase")} />
            {PURCHASE_LABELS[purchase]}
          </label>
        ))}
        {errors.purchase?.message && <FieldError id="revocation-purchase-error" message={errors.purchase.message} />}
      </fieldset>

      <AuthField
        id="revocation-reference"
        label="Número de operación o de pedido (opcional)"
        hint="Lo encontrás en el email de Mercado Pago, Apple o Google. Nos ayuda a ubicar tu compra."
        error={errors.reference?.message}
        {...register("reference")}
      />

      <AuthFieldFrame id="revocation-details" label="Comentario (opcional)" error={errors.details?.message}>
        <Textarea id="revocation-details" rows={3} {...register("details")} />
      </AuthFieldFrame>

      {submitError && (
        <p role="alert" className="text-caption text-destructive">
          {submitError}
        </p>
      )}

      <Button type="submit" size="lg" disabled={create.isPending}>
        {create.isPending ? "Enviando…" : "Enviar pedido de arrepentimiento"}
      </Button>

      <p className="text-caption text-muted-foreground">
        Tenés 10 días corridos desde la contratación (Ley 24.240, art. 34). Más información en los{" "}
        <Link href="/documentos/terminos" className="underline underline-offset-4">
          Términos y Condiciones
        </Link>
        .
      </p>
    </form>
  )
}
