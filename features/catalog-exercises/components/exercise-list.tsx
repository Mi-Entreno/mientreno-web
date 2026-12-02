"use client"

import { Dumbbell, Plus, SearchX } from "lucide-react"

import { ErrorState } from "@/components/dashboard/error-state"
import { EmptyState } from "@/components/dashboard/empty-state"
import { Badge } from "@/components/ui/badge"
import { BarsLoader } from "@/components/ui/bars-loader"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { CatalogExercise } from "../model/catalog-exercise.model"

interface ExerciseListProps {
  exercises: CatalogExercise[]
  totalItems: number
  isLoading: boolean
  isError: boolean
  error?: unknown
  onRetry?: () => void
  hasNextPage: boolean
  isFetchingNextPage: boolean
  onLoadMore: () => void
  onSelect: (exercise: CatalogExercise) => void
  /** Label of the per-row action. "Ver" when browsing, "Agregar" when picking. */
  actionLabel?: string
  actionIcon?: "view" | "add"
}

export function ExerciseList({
  exercises,
  totalItems,
  isLoading,
  isError,
  error,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  onSelect,
  actionLabel = "Ver detalle",
  actionIcon = "view",
}: ExerciseListProps) {
  if (isLoading) {
    return (
      <ul className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }).map((_, index) => (
          <li key={index}>
            <Skeleton className="h-24 w-full rounded-xl" />
          </li>
        ))}
      </ul>
    )
  }

  if (isError) {
    return <ErrorState error={error} onRetry={onRetry} inline />
  }

  if (exercises.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="Ningún ejercicio coincide"
        description="Probá con otro término o agregalo como ejercicio personalizado."
      />
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-body text-muted-foreground">
        {totalItems} {totalItems === 1 ? "ejercicio" : "ejercicios"}
      </p>

      {/* Two columns at most: the list lives in the picker sheet
          (`sm:max-w-2xl`), and breakpoints follow the viewport, not the sheet,
          so a third column squeezed the cards until the titles spilled out. */}
      <ul className="grid gap-3 sm:grid-cols-2">
        {exercises.map((exercise) => (
          <li
            key={exercise.id}
            className="flex min-w-0 flex-col gap-3 overflow-hidden rounded-xl border border-border bg-card p-4"
          >
            <div className="flex items-start gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                <Dumbbell className="size-4" />
              </div>
              <h3 className="line-clamp-3 min-w-0 flex-1 font-medium wrap-break-word" title={exercise.title}>
                {exercise.title}
              </h3>
            </div>

            <ul className="flex min-w-0 flex-wrap gap-1.5 [&>li]:min-w-0 [&>li]:max-w-full">
              {exercise.muscleGroup && (
                <li>
                  <Badge variant="secondary" className="max-w-full" title={exercise.muscleGroup}>
                    <span className="min-w-0 truncate">{exercise.muscleGroup}</span>
                  </Badge>
                </li>
              )}
              {exercise.equipment && (
                <li>
                  <Badge variant="outline" className="max-w-full" title={exercise.equipment}>
                    <span className="min-w-0 truncate">{exercise.equipment}</span>
                  </Badge>
                </li>
              )}
            </ul>

            <Button
              variant="outline"
              size="sm"
              className="mt-auto self-start"
              onClick={() => onSelect(exercise)}
            >
              {actionIcon === "add" && <Plus className="size-4" />}
              {actionLabel}
            </Button>
          </li>
        ))}
      </ul>

      {hasNextPage && (
        <Button
          variant="outline"
          className="self-center"
          disabled={isFetchingNextPage}
          onClick={onLoadMore}
        >
          {isFetchingNextPage && <BarsLoader />}
          {isFetchingNextPage ? "Cargando…" : "Cargar más"}
        </Button>
      )}
    </div>
  )
}
