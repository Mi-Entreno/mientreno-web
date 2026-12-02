"use client"

import { Film, Moon, Video } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ExerciseVideosSheet } from "@/features/exercises/components/exercise-videos-sheet"
import { dayHeading, formatDuration, type PlanExercise, type TrainingPlan } from "../model/training-plan.model"

/**
 * Read-only rendering of a plan version.
 *
 * Video management hangs off here rather than off the editor: exercises only
 * have ids once the plan is saved, and a draft's rows have none.
 */
export function PlanView({ plan }: { plan: TrainingPlan }) {
  const [videosFor, setVideosFor] = useState<number | null>(null)

  return (
    <div className="flex flex-col gap-4">
      {plan.notes && (
        <p className="whitespace-pre-line rounded-xl border border-border bg-card p-4 text-body text-muted-foreground text-pretty">
          {plan.notes}
        </p>
      )}

      <ul className="flex flex-col gap-4">
        {plan.days.map((day) => (
          <li key={day.id} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="min-w-0 font-heading text-body-lg font-semibold tracking-tight wrap-break-word">
                {/* `dayNumber` is the weekday: 1 is Monday. */}
                {dayHeading(day.dayNumber - 1, day.label)}
              </h3>
              {day.restDay ? (
                <Badge variant="secondary" className="gap-1">
                  <Moon className="size-3" />
                  Descanso
                </Badge>
              ) : (
                <span className="text-body text-muted-foreground">
                  {day.exercises.length}{" "}
                  {day.exercises.length === 1 ? "ejercicio" : "ejercicios"}
                </span>
              )}
            </div>

            {!day.restDay && day.exercises.length > 0 && (
              <ol className="mt-4 flex flex-col gap-3">
                {day.exercises.map((exercise) => (
                  <ExerciseView
                    key={exercise.id}
                    exercise={exercise}
                    onManageVideos={() => setVideosFor(exercise.id)}
                  />
                ))}
              </ol>
            )}
          </li>
        ))}
      </ul>

      <ExerciseVideosSheet
        exerciseId={videosFor}
        onOpenChange={(open) => !open && setVideosFor(null)}
      />
    </div>
  )
}

function ExerciseView({
  exercise,
  onManageVideos,
}: {
  exercise: PlanExercise
  onManageVideos: () => void
}) {
  const specs = buildSpecs(exercise)

  return (
    <li className="rounded-xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <p className="min-w-0 font-medium wrap-break-word">
          <span className="mr-2 font-mono text-caption text-muted-foreground">
            {exercise.order}
          </span>
          {exercise.name}
        </p>

        <ul className="flex min-w-0 max-w-full flex-wrap gap-1.5 [&>li]:min-w-0 [&>li]:max-w-full">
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
      </div>

      {specs.length > 0 && (
        <p className="mt-1.5 text-body text-muted-foreground">{specs.join(" · ")}</p>
      )}

      {exercise.trainerNotes && (
        <p className="mt-2 whitespace-pre-line text-body text-muted-foreground text-pretty">
          {exercise.trainerNotes}
        </p>
      )}

      <div className="mt-2 flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onManageVideos}>
          <Film className="size-4" />
          {exercise.mediaUrl ? "Ver y gestionar videos" : "Agregar video"}
        </Button>
        {exercise.mediaUrl && (
          <Badge variant="secondary" className="gap-1">
            <Video className="size-3" />
            Con video
          </Badge>
        )}
      </div>
    </li>
  )
}

/**
 * Reps across the sets: "4 × 10" when every set matches, "10/10/8/6" when they
 * do not. Collapsing to the first set would hide exactly the progression that
 * per-set targets exist to express.
 */
function describeReps(exercise: PlanExercise): string | null {
  const sets = exercise.plannedSets
  if (sets.length === 0) {
    return exercise.reps !== null ? `${exercise.reps} reps` : null
  }

  const reps = sets.map((set) => set.reps)
  if (reps.some((value) => value === null)) return `${sets.length} series`

  return reps.every((value) => value === reps[0]) ? `${sets.length} × ${reps[0]}` : reps.join("/")
}

/**
 * Single load when the sets agree, a range when they do not. "c/u" when the
 * load is per dumbbell, the same marker the student app shows.
 */
function describeWeight(exercise: PlanExercise): string | null {
  if (exercise.weightUnit === "BODYWEIGHT") return "Peso corporal"

  const suffix = `${exercise.weightUnit === "LB" ? " lb" : " kg"}${exercise.loadPerSide ? " c/u" : ""}`
  const weights = exercise.plannedSets
    .map((set) => set.weightValue)
    .filter((value): value is number => value !== null)

  if (weights.length === 0) {
    return exercise.weightValue !== null ? `${exercise.weightValue}${suffix}` : null
  }

  const min = Math.min(...weights)
  const max = Math.max(...weights)
  return min === max ? `${min}${suffix}` : `${min}-${max}${suffix}`
}

/** Cardio: "3 × 5:00" when every set matches, "5:00/3:00/1:00" when they do not. */
function describeDuration(exercise: PlanExercise): string | null {
  const durations = exercise.plannedSets.map((set) => set.durationSeconds)
  if (durations.length === 0) {
    return exercise.durationSeconds !== null ? formatDuration(exercise.durationSeconds) : null
  }
  if (durations.some((value) => value === null)) return `${durations.length} series`

  const formatted = durations.map((value) => formatDuration(value ?? 0))
  return formatted.every((value) => value === formatted[0])
    ? `${durations.length} × ${formatted[0]}`
    : formatted.join("/")
}

function buildSpecs(exercise: PlanExercise): string[] {
  const specs: string[] = []

  if (exercise.trackingMode === "DURATION") {
    const duration = describeDuration(exercise)
    if (duration) specs.push(duration)
    if (exercise.restSeconds !== null) specs.push(`descanso ${exercise.restSeconds}s`)
    return specs
  }

  const reps = describeReps(exercise)
  if (reps) specs.push(reps)

  const weight = describeWeight(exercise)
  if (weight) specs.push(weight)

  // No duration here: time is only planned on `DURATION` exercises, and a
  // stray value on an old reps-and-load row meant nothing to anyone.
  if (exercise.restSeconds !== null) specs.push(`descanso ${exercise.restSeconds}s`)

  return specs
}
