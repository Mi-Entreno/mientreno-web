"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Mail, Phone } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"

import { ApiError } from "@/core/http/errors"
import { useRegister } from "../hooks/use-auth-actions"
import { useFinishSignIn } from "../hooks/use-finish-sign-in"
import { registerSchema, type RegisterFormValues } from "../model/password"
import { AuthField } from "./auth-field"
import { AUDIENCES, TRAINER_AUDIENCE, type AudienceId } from "../model/audience"
import { AuthShell } from "./auth-shell"
import { AuthSubmitButton } from "./auth-submit-button"
import { LegalConsentField } from "./legal-consent-field"
import { PasswordField } from "./password-field"
import { SocialSignIn } from "./social-sign-in"

/**
 * Registration for either audience — `POST /auth/{trainer,brand}/register`.
 *
 * Both endpoints answer `AuthResponseDTO.noToken(...)`: no JWT, no refresh
 * token. So this never logs the user in; it hands off to email verification and
 * then to the login screen of the audience they came from.
 *
 * Takes the audience **id** and not the copy object, for the same reason as
 * {@link LoginForm}: the copy carries Lucide icons and the pages rendering this
 * are server components.
 */
export function RegisterForm({ audience: audienceId = "trainer" }: { audience?: AudienceId }) {
  const audience = AUDIENCES[audienceId] ?? TRAINER_AUDIENCE
  const router = useRouter()
  const register = useRegister()
  const finishSignIn = useFinishSignIn(audience)

  const {
    register: field,
    handleSubmit,
    control,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
      phone: "",
      acceptedLegal: false,
    },
  })

  function onSubmit(values: RegisterFormValues) {
    register.mutate(
      {
        email: values.email,
        password: values.password,
        phone: values.phone,
        acceptedLegal: values.acceptedLegal,
        endpoint: audience.registerEndpoint,
      },
      {
        onSuccess: (result) => {
          if (result.verificationCodeSent) {
            toast.success("Cuenta creada. Te enviamos un código de verificación.")
          } else {
            // Registration succeeded but the code did not go out; the OTP screen
            // exposes a resend button for exactly this.
            toast.warning("Cuenta creada, pero no pudimos enviarte el código. Pedilo de nuevo.")
          }
          // `next` carries the login screen to return to after verifying, so a
          // merchant does not land on the trainer door.
          router.push(
            `/verify-otp?email=${encodeURIComponent(result.email)}&next=${encodeURIComponent(audience.loginHref)}`,
          )
        },
        onError: (error) => {
          if (!(error instanceof ApiError)) {
            toast.error("Estamos teniendo un pequeño inconveniente. Intentá nuevamente en unos minutos.")
            return
          }

          // Bean-validation 400s map straight onto the fields.
          const fields = error.fieldErrors
          let matched = false
          for (const [name, message] of Object.entries(fields)) {
            if (name === "email" || name === "password" || name === "phone") {
              setError(name, { message })
              matched = true
            }
          }
          if (matched) return

          // "El email ya se encuentra registrado" arrives as a 400 business error.
          if (/email/i.test(error.message)) {
            setError("email", { message: error.message })
            return
          }

          toast.error(error.message)
        },
      },
    )
  }

  return (
    <AuthShell
      brand={audience.brand}
      title={audience.registerTitle}
      description={audience.registerDescription}
      footer={
        <>
          ¿Ya tenés cuenta?{" "}
          <Link
            href={audience.loginHref}
            className="font-semibold text-primary-text underline underline-offset-4 hover:text-foreground"
          >
            Iniciá sesión
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-5" noValidate>
        <AuthField
          id="email"
          label="Correo electrónico"
          icon={Mail}
          type="email"
          autoComplete="email"
          placeholder="tu@gimnasio.com"
          disabled={register.isPending}
          error={errors.email?.message}
          {...field("email")}
        />

        <AuthField
          id="phone"
          label="Teléfono (opcional)"
          icon={Phone}
          type="tel"
          autoComplete="tel"
          placeholder="+34600111222"
          disabled={register.isPending}
          error={errors.phone?.message}
          {...field("phone")}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { value, onChange } }) => (
            <PasswordField
              id="password"
              label="Contraseña"
              value={value}
              onChange={onChange}
              error={errors.password?.message}
              disabled={register.isPending}
              showRules
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { value, onChange } }) => (
            <PasswordField
              id="confirmPassword"
              label="Repetí la contraseña"
              value={value}
              onChange={onChange}
              error={errors.confirmPassword?.message}
              disabled={register.isPending}
            />
          )}
        />

        {/*
          The tick now reaches the backend, which writes one audit row per
          document with a server-side timestamp. `legalConsentSchema` still
          blocks the submit, but that is no longer the only thing standing
          between an unchecked box and an account: `LegalAcceptanceDTO` carries
          an `@AssertTrue` for each of the three flags.
        */}
        <Controller
          control={control}
          name="acceptedLegal"
          render={({ field: { value, onChange } }) => (
            <LegalConsentField
              checked={value}
              onCheckedChange={onChange}
              disabled={register.isPending}
              error={errors.acceptedLegal?.message}
              audience={audience.id === "brand" ? "brand" : "trainer"}
            />
          )}
        />

        <AuthSubmitButton pending={register.isPending} pendingLabel="Creando cuenta…">
          Crear cuenta
        </AuthSubmitButton>
      </form>

      {/* A new account made here is a trainer, so the merchant door does not offer it. */}
      {audience.id !== "brand" && (
        <SocialSignIn onSignedIn={finishSignIn} disabled={register.isPending} />
      )}
    </AuthShell>
  )
}
