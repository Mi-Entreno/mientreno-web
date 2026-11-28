"use client"

import { AlertTriangle, Check, CircleHelp, ExternalLink, X } from "lucide-react"
import { useState } from "react"

import { ErrorState } from "@/components/dashboard/error-state"
import { BarsLoader } from "@/components/ui/bars-loader"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { StatusPill } from "@/features/brand/components/status-pill"
import { formatDate } from "@/lib/format"
import { cn } from "@/lib/utils"

import {
  isAlreadyReviewed,
  useAdminVerification,
  useApproveVerification,
  useRejectVerification,
} from "../hooks/use-trainer-verification-admin"
import {
  ADMIN_STATUS_LABELS,
  OTHER_REASON,
  REJECTION_REASONS,
  SIDES,
  compareDocuments,
  compareNames,
  fullName,
  isReviewable,
  verificationFileUrl,
  type AdminVerificationDetail,
  type MatchResult,
  type VerificationSide,
} from "../model/trainer-verification-admin.model"

/**
 * Where an admin decides whether a trainer is who they say they are.
 *
 * Everything for that decision is on one screen: the three photos side by
 * side, and what the DNI says next to what the profile and Mercado Pago say.
 * The match hints are only hints — a married name or a company MP account are
 * legitimate differences — so they never disable "Aprobar".
 *
 * Rejecting always takes a reason, because it is the only thing that tells the
 * trainer what to fix.
 */
export function ReviewVerificationDialog({
  verificationId,
  open,
  onOpenChange,
}: {
  verificationId: number | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {verificationId !== null && (
        // Keyed so opening another trainer never shows the previous one's
        // half-written rejection.
        <DialogBody key={verificationId} id={verificationId} onClose={() => onOpenChange(false)} />
      )}
    </Dialog>
  )
}

function DialogBody({ id, onClose }: { id: number; onClose: () => void }) {
  const detail = useAdminVerification(id)

  return (
    <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
      {detail.isLoading ? (
        <>
          <DialogHeader>
            <DialogTitle>Revisar identidad</DialogTitle>
            <DialogDescription>Cargando la verificación…</DialogDescription>
          </DialogHeader>
          <Skeleton className="h-80 w-full rounded-xl" />
        </>
      ) : detail.isError || !detail.data ? (
        <>
          <DialogHeader>
            <DialogTitle>Revisar identidad</DialogTitle>
            <DialogDescription>No pudimos abrir esta verificación.</DialogDescription>
          </DialogHeader>
          <ErrorState error={detail.error} inline onRetry={() => detail.refetch()} />
        </>
      ) : (
        <ReviewContent verification={detail.data} onClose={onClose} />
      )}
    </DialogContent>
  )
}

function ReviewContent({ verification, onClose }: { verification: AdminVerificationDetail; onClose: () => void }) {
  const approve = useApproveVerification()
  const reject = useRejectVerification()

  const [mode, setMode] = useState<"review" | "reject">("review")
  const [reason, setReason] = useState<string>(REJECTION_REASONS[0])
  const [otherReason, setOtherReason] = useState("")

  const reviewable = isReviewable(verification)
  const busy = approve.isPending || reject.isPending
  const finalReason = reason === OTHER_REASON ? otherReason.trim() : reason

  // A 409 means someone else decided: nothing left to do in this dialog.
  const closeOnConflict = (error: unknown) => isAlreadyReviewed(error) && onClose()

  const declaredName = fullName(verification.legalFirstName, verification.legalLastName)
  const profileName = fullName(verification.profile.firstName, verification.profile.lastName)
  const mpName = fullName(verification.mercadoPago.firstName, verification.mercadoPago.lastName)

  return (
    <>
      <DialogHeader>
        <DialogTitle className="flex flex-wrap items-center gap-2">
          {mode === "review" ? verification.trainerFullName : "¿Por qué la rechazás?"}
          {mode === "review" && (
            <StatusPill tone={verification.status === "APPROVED" ? "success" : verification.status === "REJECTED" ? "error" : "warning"}>
              {ADMIN_STATUS_LABELS[verification.status]}
            </StatusPill>
          )}
        </DialogTitle>
        <DialogDescription>
          {mode === "review"
            ? `Enviada el ${formatDate(verification.submittedAt)}${verification.trainerEmail ? ` · ${verification.trainerEmail}` : ""}${
                verification.previousRejections > 0 ? ` · ${verification.previousRejections} rechazo(s) previo(s)` : ""
              }`
            : "La persona entrenadora ve este motivo y puede volver a enviar sus datos."}
        </DialogDescription>
      </DialogHeader>

      {mode === "review" ? (
        <div className="flex flex-col gap-5">
          {verification.filesAvailable ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {SIDES.map(({ side, label }) => (
                <VerificationPhoto key={side} id={verification.id} side={side} label={label} />
              ))}
            </div>
          ) : (
            <p className="rounded-lg border border-border bg-secondary/40 p-3 text-body text-muted-foreground text-pretty">
              Las fotos ya se borraron (se guardan 90 días después de la revisión). Quedan los datos de abajo.
            </p>
          )}

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-body">
              <thead className="text-left text-caption text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="px-3 py-2 font-medium" />
                  <th className="px-3 py-2 font-medium">Declarado (DNI)</th>
                  <th className="px-3 py-2 font-medium">Perfil</th>
                  <th className="px-3 py-2 font-medium">Mercado Pago</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-border">
                  <th scope="row" className="px-3 py-2 text-left text-caption font-medium text-muted-foreground">
                    Nombre
                  </th>
                  <td className="px-3 py-2 font-medium">{declaredName ?? "—"}</td>
                  <ComparedCell value={profileName} result={compareNames(declaredName, profileName)} />
                  <ComparedCell
                    value={verification.mercadoPago.connected ? mpName : null}
                    empty={verification.mercadoPago.connected ? "Sin datos" : "No vinculó Mercado Pago"}
                    result={compareNames(declaredName, mpName)}
                  />
                </tr>
                <tr className="border-b border-border">
                  <th scope="row" className="px-3 py-2 text-left text-caption font-medium text-muted-foreground">
                    Documento
                  </th>
                  <td className="px-3 py-2 font-medium tabular-nums">{verification.documentNumber}</td>
                  <td className="px-3 py-2 text-muted-foreground">—</td>
                  <ComparedCell
                    value={
                      verification.mercadoPago.identificationNumber
                        ? `${verification.mercadoPago.identificationType ?? ""} ${verification.mercadoPago.identificationNumber}`.trim()
                        : null
                    }
                    empty={verification.mercadoPago.connected ? "Sin datos" : "—"}
                    result={compareDocuments(verification.documentNumber, verification.mercadoPago.identificationNumber)}
                  />
                </tr>
                <tr>
                  <th scope="row" className="px-3 py-2 text-left text-caption font-medium text-muted-foreground">
                    Nacimiento
                  </th>
                  <td className="px-3 py-2 text-muted-foreground">Ver en el DNI</td>
                  <td className="px-3 py-2">{verification.profile.birthDate ? formatDate(verification.profile.birthDate) : "—"}</td>
                  <td className="px-3 py-2 text-muted-foreground">—</td>
                </tr>
              </tbody>
            </table>
          </div>

          {reviewable ? (
            <p className="rounded-lg border border-border bg-secondary/40 p-3 text-body text-muted-foreground text-pretty">
              Revisá que la cara de la selfie sea la del DNI, que el documento no esté editado y que el nombre
              coincida. Las coincidencias de arriba son una ayuda: una diferencia no es motivo de rechazo por sí sola.
            </p>
          ) : (
            <p className="rounded-lg border border-border bg-secondary/40 p-3 text-body text-pretty">
              {verification.status === "APPROVED" ? "Aprobada" : "Rechazada"}
              {verification.reviewedByName && ` por ${verification.reviewedByName}`}
              {verification.reviewedAt && ` el ${formatDate(verification.reviewedAt)}`}.
              {verification.rejectionReason && (
                <span className="mt-1 block text-muted-foreground">Motivo: {verification.rejectionReason}</span>
              )}
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="sr-only">Motivo del rechazo</legend>
            {[...REJECTION_REASONS, OTHER_REASON].map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 text-body has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input
                  type="radio"
                  name="verification-rejection-reason"
                  value={option}
                  checked={reason === option}
                  onChange={() => setReason(option)}
                  className="size-4 accent-primary"
                />
                {option}
              </label>
            ))}
          </fieldset>

          {reason === OTHER_REASON && (
            <div className="flex flex-col gap-2">
              <Label htmlFor="verification-other-reason">Contale qué tiene que corregir</Label>
              <Textarea
                id="verification-other-reason"
                value={otherReason}
                maxLength={500}
                rows={3}
                placeholder="Ej.: el DNI está vencido, enviá el vigente"
                onChange={(event) => setOtherReason(event.target.value)}
              />
            </div>
          )}
        </div>
      )}

      <DialogFooter>
        {!reviewable ? (
          <Button variant="ghost" onClick={onClose}>
            Cerrar
          </Button>
        ) : mode === "review" ? (
          <>
            <Button variant="ghost" onClick={() => setMode("reject")} disabled={busy}>
              <X className="size-4" />
              Rechazar
            </Button>
            <Button
              disabled={busy}
              onClick={() => approve.mutate(verification.id, { onSuccess: onClose, onError: closeOnConflict })}
            >
              {approve.isPending ? <BarsLoader /> : <Check className="size-4" />}
              Aprobar identidad
            </Button>
          </>
        ) : (
          <>
            <Button variant="ghost" onClick={() => setMode("review")} disabled={busy}>
              Volver
            </Button>
            <Button
              variant="destructive"
              disabled={busy || finalReason.length === 0}
              onClick={() =>
                reject.mutate(
                  { id: verification.id, reason: finalReason },
                  { onSuccess: onClose, onError: closeOnConflict },
                )
              }
            >
              {reject.isPending && <BarsLoader />}
              Rechazar verificación
            </Button>
          </>
        )}
      </DialogFooter>
    </>
  )
}

const MATCH_STYLES: Record<MatchResult, { icon: typeof Check; className: string; label: string }> = {
  match: { icon: Check, className: "text-success-text", label: "Coincide" },
  mismatch: { icon: AlertTriangle, className: "text-warning-text", label: "No coincide" },
  unknown: { icon: CircleHelp, className: "text-muted-foreground", label: "Sin comparar" },
}

function ComparedCell({ value, result, empty = "—" }: { value: string | null; result: MatchResult; empty?: string }) {
  if (!value) return <td className="px-3 py-2 text-muted-foreground">{empty}</td>

  const { icon: Icon, className, label } = MATCH_STYLES[result]
  return (
    <td className="px-3 py-2">
      <span className="flex items-center gap-1.5">
        <Icon className={cn("size-4 shrink-0", className)} aria-label={label} />
        {value}
      </span>
    </td>
  )
}

function VerificationPhoto({ id, side, label }: { id: number; side: VerificationSide; label: string }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const src = verificationFileUrl(id, side)

  return (
    <figure className="flex min-w-0 flex-col gap-1.5">
      <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl border border-border bg-secondary/40">
        {state === "loading" && <BarsLoader size="md" className="absolute text-muted-foreground" />}
        {state === "failed" ? (
          <p className="p-4 text-center text-caption text-muted-foreground text-pretty">No pudimos mostrar esta foto.</p>
        ) : (
          // Private bytes through our own route; next/image adds nothing here.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={label}
            className="size-full object-contain"
            onLoad={() => setState("ready")}
            onError={() => setState("failed")}
          />
        )}
      </div>
      <figcaption className="flex items-center justify-between gap-2 text-caption text-muted-foreground">
        {label}
        <a
          href={src}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 underline-offset-2 hover:underline"
        >
          Ampliar
          <ExternalLink className="size-3.5" />
        </a>
      </figcaption>
    </figure>
  )
}
