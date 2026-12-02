import { formatDuration } from "@/lib/format"

import type { TrackingMode, WeightUnit } from "../dto/training-plan.dto"

/** Target for one set. What the student should do, not what they did. */
export interface PlannedSet {
  setNumber: number
  reps: number | null
  weightValue: number | null
  weightUnit: WeightUnit | null
  /** Only on `DURATION` exercises. */
  durationSeconds: number | null
}

export interface PlanExercise {
  id: number
  order: number
  name: string
  /** Flat summary from the backend; `plannedSets` carries the real targets. */
  sets: number | null
  reps: number | null
  weightValue: number | null
  weightUnit: WeightUnit | null
  restSeconds: number | null
  durationSeconds: number | null
  mediaUrl: string | null
  trainerNotes: string | null
  catalogExerciseId: number | null
  muscleGroup: string | null
  equipment: string | null
  plannedSets: PlannedSet[]
  trackingMode: TrackingMode
  /** The weight is per dumbbell: the student loads one of each hand. */
  loadPerSide: boolean
}

export interface PlanDay {
  id: number
  dayNumber: number
  label: string
  restDay: boolean
  exercises: PlanExercise[]
}

export interface TrainingPlan {
  id: number
  version: number
  title: string
  notes: string
  current: boolean
  createdAt: string
  days: PlanDay[]
}

export interface StudentPlanSummary {
  subscriptionId: number
  studentId: number
  studentName: string
  studentAvatarUrl: string | null
  currentPlan: TrainingPlan | null
}

// ── Editor state ─────────────────────────────────────────────────────────────
// Numeric fields are strings so an empty input stays empty rather than
// collapsing to 0 — 0 sets and "unspecified" are different things.

/** One set row in the editor. Strings for the same reason as the fields below. */
export interface EditorSet {
  key: string
  reps: string
  weightValue: string
  /** "m:ss" as typed. Only read when the exercise is `DURATION`. */
  duration: string
}

export interface EditorExercise {
  /** Stable local key; exercise ids do not survive a save (days are rebuilt). */
  key: string
  catalogExerciseId: number | null
  name: string
  muscleGroup: string | null
  equipment: string | null
  /** Reps + load, or time (cardio). Switching keeps the other mode's values. */
  trackingMode: TrackingMode
  /**
   * Per-set targets. `sets.length` is the set count — there is no separate
   * numeric field, so the two can never disagree.
   */
  sets: EditorSet[]
  weightUnit: WeightUnit | ""
  /** See `PlanExercise.loadPerSide`. Defaults from the equipment, see `defaultLoadPerSide`. */
  loadPerSide: boolean
  restSeconds: string
  trainerNotes: string
  /**
   * Preserved verbatim across edits. Phase 8 sets this from the video uploader;
   * dropping it here would silently unlink a video on the next save.
   */
  mediaUrl: string | null
}

export interface EditorDay {
  key: string
  /**
   * Optional title ("Pecho", "Espalda"). The weekday is not stored here: it is
   * the day's position in the week, see `WEEK_DAYS`.
   */
  label: string
  restDay: boolean
  exercises: EditorExercise[]
}

export interface EditorPlan {
  title: string
  notes: string
  days: EditorDay[]
}

// ── Límites e higiene de los campos ──────────────────────────────────────────
//
// El editor es un formulario largo con muchos campos libres, y el backend no
// perdona ninguno de los excesos: pasarse de largo en un texto termina en un
// `DataIntegrityViolationException` que `GlobalExceptionHandler` traduce a un
// 409 "Conflicto con un registro existente", y un número negativo en un
// `@PositiveOrZero` termina en un 400 con la ruta del campo como clave. Ni uno
// ni otro le dicen al entrenador qué escribió mal, así que los límites viven
// acá y se aplican mientras se tipea.

/** `TrainingPlan.title`, `@Column(nullable = false, length = 150)`. */
export const PLAN_TITLE_MAX_LENGTH = 150

/** `TrainingDay.label`, `@Column(length = 100)`. */
export const DAY_LABEL_MAX_LENGTH = 100

/** `Exercise.name`, `@Column(nullable = false, length = 150)`. */
export const EXERCISE_NAME_MAX_LENGTH = 150

/** Más que esto en una serie es un error de tipeo, no un objetivo. */
export const MAX_SETS = 12

/** `ExerciseSet.targetReps` es `@PositiveOrZero Integer`. */
export const MAX_REPS_DIGITS = 3

/** `restSeconds` es `Integer`: 9999 s son casi tres horas. */
export const MAX_SECONDS_DIGITS = 4

/** `ExerciseSet.targetWeightValue` es `@Column(precision = 6, scale = 2)`. */
export const MAX_WEIGHT_INTEGER_DIGITS = 4
export const MAX_WEIGHT_DECIMALS = 2

/**
 * Un entero tecleado a mano: sólo dígitos, sin signo ni separadores.
 *
 * Filtra mientras se escribe en vez de avisar al publicar porque lo que se
 * colaba no daba error sino silencio: `toNumberOrNull` hace `Number("10-12")`,
 * eso es `NaN`, y el mapper lo manda como `null`. El entrenador escribía un
 * rango de repeticiones, publicaba sin ninguna advertencia y el alumno recibía
 * el ejercicio sin objetivo. Un "-3", en cambio, sí es un 400 contra
 * `@PositiveOrZero`.
 */
export function sanitizeInteger(value: string, maxDigits: number): string {
  return value.replace(/\D/g, "").slice(0, maxDigits)
}

/**
 * Un peso: dígitos, un único separador decimal y dos decimales.
 *
 * La coma se normaliza a punto —se teclea en el numpad y es lo natural en
 * castellano— y el entero se corta en cuatro dígitos: la columna es
 * `numeric(6,2)`, así que 10000 kg no es un 400 sino el 409 opaco de arriba.
 */
export function sanitizeDecimal(value: string): string {
  const [whole = "", ...rest] = value
    .replace(/[^\d.,]/g, "")
    .replace(/,/g, ".")
    .split(".")

  const head = whole.slice(0, MAX_WEIGHT_INTEGER_DIGITS)
  if (rest.length === 0) return head

  // El punto se conserva aunque todavía no haya decimales: si no, escribir
  // "80." borraría el separador en el mismo momento de teclearlo.
  return `${head}.${rest.join("").slice(0, MAX_WEIGHT_DECIMALS)}`
}

/** Minutos de tres dígitos: 999 min ya pasa el tope de 36000 s del backend. */
export const MAX_DURATION_MINUTES_DIGITS = 3

/** `ExerciseSet.targetDurationSeconds`: `@Max(36000)`, diez horas. */
export const MAX_DURATION_SECONDS = 36000

/**
 * Grupo muscular con el que el catálogo marca el cardio. Es el valor traducido
 * que guarda `MuscleDictionary` ("cardiovascular_system").
 */
export const CARDIO_MUSCLE_GROUP = "Sistema cardiovascular"

/** Modo con el que arranca un ejercicio recién elegido del catálogo. */
export function defaultTrackingMode(muscleGroup: string | null): TrackingMode {
  return muscleGroup === CARDIO_MUSCLE_GROUP ? "DURATION" : "REPS_WEIGHT"
}

/** Valor de `equipment` con el que el catálogo marca las mancuernas (`EquipmentDictionary`). */
export const DUMBBELLS_EQUIPMENT = "Mancuernas"

/**
 * Si el peso de un ejercicio recién elegido se anota por mancuerna.
 *
 * Es la misma regla que `LoadPerSide.resolve` en el backend y que
 * `defaultLoadPerSide` en la app: el editor la aplica de entrada para que el
 * "c/u" se vea antes de guardar, y después el entrenador puede cambiarla.
 */
export function defaultLoadPerSide(equipment: string | null): boolean {
  return equipment?.trim().toLowerCase() === DUMBBELLS_EQUIPMENT.toLowerCase()
}

/**
 * Una duración mientras se tipea: dígitos y un único ":" con dos dígitos de
 * segundos. "5" son cinco minutos; "5:30", cinco y medio.
 */
export function sanitizeDuration(value: string): string {
  const [minutes = "", ...rest] = value.replace(/[^\d:]/g, "").split(":")
  const head = minutes.slice(0, MAX_DURATION_MINUTES_DIGITS)
  if (rest.length === 0) return head
  return `${head}:${rest.join("").slice(0, 2)}`
}

/** "m:ss" -> segundos, o null si está vacío o no se entiende. */
export function parseDuration(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const [minutesRaw = "", secondsRaw] = trimmed.split(":")
  const minutes = minutesRaw ? Number(minutesRaw) : 0
  const seconds = secondsRaw ? Number(secondsRaw) : 0
  if (!Number.isInteger(minutes) || !Number.isInteger(seconds) || seconds >= 60) return null

  return minutes * 60 + seconds
}

export { formatDuration }

/**
 * Qué le falta a un ejercicio para poder guardarse, o null si está completo.
 *
 * Espeja lo que rechaza el backend, en el orden en que lo rechaza:
 * `resolveExerciseName` tira 400 si no hay ni nombre ni ejercicio de catálogo.
 * La unidad de peso no es un 400 —se guarda en null— pero deja al alumno un
 * número sin unidad, que es peor que el error.
 */
export function exerciseIssue(exercise: EditorExercise): string | null {
  if (!exercise.name.trim() && exercise.catalogExerciseId === null) {
    return "Este ejercicio necesita un nombre"
  }

  if (exercise.trackingMode === "DURATION") {
    // `validateDuration` en el backend: sin objetivo de tiempo el alumno no
    // tiene contra qué correr el timer.
    const durations = exercise.sets.map((set) => parseDuration(set.duration))
    if (durations.some((seconds) => seconds === null || seconds <= 0)) {
      return "Cargá la duración de cada serie (minutos o m:ss)"
    }
    if (durations.some((seconds) => seconds !== null && seconds > MAX_DURATION_SECONDS)) {
      return "Una serie no puede durar más de 10 horas"
    }
    return null
  }

  if (exercise.weightUnit === "" && exercise.sets.some((set) => set.weightValue.trim())) {
    return "Elegí la unidad del peso: kg, lb o peso corporal"
  }

  return null
}

export const TRACKING_MODES: { value: TrackingMode; label: string }[] = [
  { value: "REPS_WEIGHT", label: "Reps y peso" },
  { value: "DURATION", label: "Tiempo" },
]

export const WEIGHT_UNITS: { value: WeightUnit; label: string }[] = [
  { value: "KG", label: "kg" },
  { value: "LB", label: "lb" },
  { value: "BODYWEIGHT", label: "Peso corporal" },
]

let keySeed = 0
export function nextKey(prefix: string): string {
  keySeed += 1
  return `${prefix}-${keySeed}`
}

export function emptySet(): EditorSet {
  return { key: nextKey("set"), reps: "", weightValue: "", duration: "" }
}

/**
 * Resizes the set list to `count`, keeping what is already filled in.
 *
 * Going 4 -> 3 must not wipe the first three, and going back up copies the last
 * row, which is what a trainer usually wants: same load, one more set.
 */
export function resizeSets(sets: EditorSet[], count: number): EditorSet[] {
  if (count <= sets.length) return sets.slice(0, count)

  const template = sets[sets.length - 1]
  return [
    ...sets,
    ...Array.from({ length: count - sets.length }, () =>
      template ? { ...template, key: nextKey("set") } : emptySet(),
    ),
  ]
}

export function emptyExercise(): EditorExercise {
  return {
    key: nextKey("ex"),
    catalogExerciseId: null,
    name: "",
    muscleGroup: null,
    equipment: null,
    trackingMode: "REPS_WEIGHT",
    sets: [emptySet()],
    weightUnit: "",
    loadPerSide: false,
    restSeconds: "",
    trainerNotes: "",
    mediaUrl: null,
  }
}

/**
 * La semana del plan. Un plan son siempre estos siete días, en este orden, y el
 * día de la semana es la posición: `dayNumber` 1 es lunes. No se guarda aparte
 * porque `TrainingDay` no tiene dónde, y derivarlo de la posición hace que no
 * pueda contradecirse con el orden.
 */
export const WEEK_DAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"] as const

/** Nombre del día en la posición `index` (0 = lunes), o "Día N" pasado el domingo. */
export function weekdayName(index: number): string {
  return WEEK_DAYS[index] ?? `Día ${index + 1}`
}

/**
 * El título que puso el entrenador, o "" si no puso ninguno.
 *
 * Los planes armados antes de la semana fija guardaban "Día 1", "Día 2"… como
 * label por defecto. Eso no es un título: mostrado al lado del día de la semana
 * quedaría "Martes · Día 2", así que se trata como vacío.
 */
export function dayTitle(label: string | null | undefined): string {
  const trimmed = label?.trim() ?? ""
  return /^día \d+$/i.test(trimmed) ? "" : trimmed
}

/** "Lunes · Pecho", o sólo "Lunes" si el día no tiene título. */
export function dayHeading(index: number, label: string | null | undefined): string {
  const title = dayTitle(label)
  return title ? `${weekdayName(index)} · ${title}` : weekdayName(index)
}

/** Un día vacío. Arranca de descanso: deja de serlo cuando se le agrega un ejercicio. */
export function emptyDay(): EditorDay {
  return {
    key: nextKey("day"),
    label: "",
    restDay: true,
    exercises: [],
  }
}

/**
 * Completa la semana: un plan siempre tiene los siete días.
 *
 * Los planes y plantillas de antes de la semana fija pueden tener menos; los
 * que faltan se agregan como descanso. Si alguno tuviera más de siete, los de
 * más se conservan —recortarlos borraría ejercicios en silencio al guardar— y
 * el editor deja quitarlos.
 */
export function normalizeWeek(days: EditorDay[]): EditorDay[] {
  if (days.length >= WEEK_DAYS.length) return days
  return [...days, ...Array.from({ length: WEEK_DAYS.length - days.length }, emptyDay)]
}

export function emptyPlan(): EditorPlan {
  return { title: "", notes: "", days: normalizeWeek([]) }
}

/**
 * Copies an exercise with fresh local keys.
 *
 * The keys are React's identity for these rows, so reusing them would make the
 * copy and the original share focus and re-render as one. Everything else is
 * carried over verbatim, `mediaUrl` included: duplicating a row the trainer
 * already attached a video to and silently dropping the video is worse than
 * not offering the copy at all.
 */
export function cloneExercise(exercise: EditorExercise): EditorExercise {
  return {
    ...exercise,
    key: nextKey("ex"),
    sets: exercise.sets.map((set) => ({ ...set, key: nextKey("set") })),
  }
}

export function countExercises(plan: EditorPlan): number {
  return plan.days.reduce((total, day) => total + (day.restDay ? 0 : day.exercises.length), 0)
}

export type { TrackingMode, WeightUnit }
