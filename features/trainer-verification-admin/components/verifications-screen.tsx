"use client"

import { ShieldCheck } from "lucide-react"
import { useState } from "react"

import { EmptyState } from "@/components/dashboard/empty-state"
import { ErrorState } from "@/components/dashboard/error-state"
import { OptionGroup } from "@/components/shared/option-group"
import { UserAvatar } from "@/components/shared/user-avatar"
import { BarsLoader } from "@/components/ui/bars-loader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDate } from "@/lib/format"

import { useAdminVerifications } from "../hooks/use-trainer-verification-admin"
import {
  STATUS_FILTERS,
  isReviewable,
  type AdminVerificationStatus,
} from "../model/trainer-verification-admin.model"
import { ReviewVerificationDialog } from "./review-verification-dialog"

const EMPTY_COPY: Record<AdminVerificationStatus, { title: string; description: string }> = {
  PENDING: {
    title: "No hay verificaciones pendientes",
    description: "Cuando una persona entrenadora envíe su DNI, va a aparecer acá.",
  },
  APPROVED: { title: "Todavía no hay aprobadas", description: "Las verificaciones que apruebes quedan acá." },
  REJECTED: { title: "No hay rechazadas", description: "Las verificaciones que rechaces quedan acá, con su motivo." },
}

/**
 * The identity-verification queue: oldest pending first, because it is a
 * queue. The same dialog opens for decided ones too, read-only, which is how
 * an admin answers "¿por qué me rechazaron?" from support.
 */
export function VerificationsScreen() {
  const [status, setStatus] = useState<AdminVerificationStatus>("PENDING")
  const [openId, setOpenId] = useState<number | null>(null)
  const query = useAdminVerifications(status)

  return (
    <div className="flex flex-col gap-4">
      <OptionGroup
        name="verification-status"
        label="Estado"
        options={STATUS_FILTERS}
        value={status}
        onChange={setStatus}
      />

      {query.isUnavailable ? (
        <EmptyState
          icon={ShieldCheck}
          title="La verificación todavía no está disponible"
          description="El backend aún no expone la cola de verificaciones."
        />
      ) : query.isError ? (
        <ErrorState error={query.error} context="load" onRetry={() => query.refetch()} />
      ) : query.isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : query.items.length === 0 ? (
        <EmptyState icon={ShieldCheck} {...EMPTY_COPY[status]} />
      ) : (
        <>
          <ul className="flex flex-col gap-3">
            {query.items.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4"
              >
                <UserAvatar name={item.trainerFullName} src={item.trainerImageUrl} />

                <div className="min-w-40 flex-1">
                  <p className="font-medium">{item.trainerFullName}</p>
                  <p className="text-caption text-muted-foreground">
                    Enviada el {formatDate(item.submittedAt)}
                    {item.reviewedAt && ` · revisada el ${formatDate(item.reviewedAt)}`}
                    {item.previousRejections > 0 &&
                      ` · ${item.previousRejections} ${item.previousRejections === 1 ? "rechazo previo" : "rechazos previos"}`}
                  </p>
                </div>

                <Button
                  size="sm"
                  variant={isReviewable(item) ? "default" : "outline"}
                  onClick={() => setOpenId(item.id)}
                >
                  {isReviewable(item) ? "Revisar" : "Ver"}
                </Button>
              </li>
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

      <ReviewVerificationDialog
        verificationId={openId}
        open={openId !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
      />
    </div>
  )
}
