"use client"

import { Undo2 } from "lucide-react"
import { useState } from "react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { ErrorState } from "@/components/dashboard/error-state"
import { OptionGroup } from "@/components/shared/option-group"
import { BarsLoader } from "@/components/ui/bars-loader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { formatDate } from "@/lib/format"

import { useAdminRevocations, useResolveRevocation } from "../hooks/use-revocations"
import {
  NEXT_STEP,
  PURCHASE_LABELS,
  STATUS_FILTERS,
  canResolve,
  type Revocation,
  type RevocationStatus,
} from "../model/revocation.model"

const EMPTY_COPY: Record<RevocationStatus, { title: string; description: string }> = {
  PENDING: {
    title: "No hay pedidos pendientes",
    description: "Cuando alguien use el botón de arrepentimiento, el pedido aparece acá.",
  },
  PROCESSED: { title: "Todavía no hay procesados", description: "Los pedidos que cierres como procesados quedan acá." },
  REJECTED: { title: "No hay rechazados", description: "Los pedidos que rechaces quedan acá, con su motivo." },
}

/**
 * The withdrawal requests (Res. SCI 424/2020). Nothing here refunds by itself:
 * a Pro refund is done in Mercado Pago and the plan cancelled from
 * Membresías; store purchases are refunded by Apple or Google. This screen
 * records that it was handled, who did it and why.
 */
export function RevocationsScreen() {
  const [status, setStatus] = useState<RevocationStatus>("PENDING")
  const query = useAdminRevocations(status)

  return (
    <div className="flex flex-col gap-4">
      <OptionGroup name="revocation-status" label="Estado" options={STATUS_FILTERS} value={status} onChange={setStatus} />

      {query.isError ? (
        <ErrorState error={query.error} context="load" onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : query.items.length === 0 ? (
        <EmptyState icon={Undo2} {...EMPTY_COPY[status]} />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {query.items.map((item) => (
              <RevocationRow key={item.id} revocation={item} />
            ))}
          </ul>

          {query.hasNextPage && (
            <Button
              variant="outline"
              className="self-center"
              disabled={query.isFetchingNextPage}
              onClick={() => query.fetchNextPage()}
            >
              {query.isFetchingNextPage && <BarsLoader />}
              {query.isFetchingNextPage ? "Cargando…" : "Cargar más"}
            </Button>
          )}
        </>
      )}
    </div>
  )
}

function RevocationRow({ revocation }: { revocation: Revocation }) {
  const resolve = useResolveRevocation()
  const [note, setNote] = useState("")
  const close = (next: "PROCESSED" | "REJECTED") =>
    resolve.mutate({ id: revocation.id, status: next, note: note.trim() === "" ? null : note.trim() })

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-mono font-medium">{revocation.code}</p>
        <p className="text-caption text-muted-foreground">
          Recibido el {formatDate(revocation.createdAt)}
          {revocation.resolvedAt && ` · cerrado el ${formatDate(revocation.resolvedAt)}`}
        </p>
      </div>

      <dl className="grid gap-1 text-body sm:grid-cols-[10rem_1fr]">
        <dt className="text-muted-foreground">Persona</dt>
        <dd>
          {revocation.fullName} · {revocation.email}
        </dd>
        <dt className="text-muted-foreground">Compra</dt>
        <dd>{PURCHASE_LABELS[revocation.purchase]}</dd>
        {revocation.reference && (
          <>
            <dt className="text-muted-foreground">Referencia</dt>
            <dd className="break-all">{revocation.reference}</dd>
          </>
        )}
        {revocation.details && (
          <>
            <dt className="text-muted-foreground">Comentario</dt>
            <dd className="whitespace-pre-line">{revocation.details}</dd>
          </>
        )}
        {revocation.resolutionNote && (
          <>
            <dt className="text-muted-foreground">Resolución</dt>
            <dd className="whitespace-pre-line">{revocation.resolutionNote}</dd>
          </>
        )}
      </dl>

      {canResolve(revocation) && (
        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <p className="text-caption text-muted-foreground">Qué se le dijo: {NEXT_STEP[revocation.purchase]}</p>
          <Textarea
            aria-label={`Nota de cierre de ${revocation.code}`}
            placeholder="Qué hiciste (baja, reembolso, derivación a la tienda) o por qué no corresponde"
            rows={2}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" disabled={resolve.isPending} onClick={() => close("PROCESSED")}>
              Marcar procesado
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={resolve.isPending || note.trim() === ""}
              onClick={() => close("REJECTED")}
            >
              Rechazar
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
