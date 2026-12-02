import { describe, expect, it } from "vitest"

import {
  MAX_REPS_DIGITS,
  MAX_SECONDS_DIGITS,
  WEEK_DAYS,
  cloneExercise,
  countExercises,
  dayHeading,
  dayTitle,
  defaultLoadPerSide,
  emptyDay,
  emptyExercise,
  emptyPlan,
  normalizeWeek,
  defaultTrackingMode,
  exerciseIssue,
  parseDuration,
  resizeSets,
  sanitizeDecimal,
  sanitizeDuration,
  sanitizeInteger,
  type EditorExercise,
} from "./training-plan.model"

const exercise = (overrides: Partial<EditorExercise> = {}): EditorExercise => ({
  ...emptyExercise(),
  name: "Press banca",
  catalogExerciseId: 12,
  muscleGroup: "Pecho",
  equipment: "Barra",
  sets: [
    { key: "set-a", reps: "8", weightValue: "60", duration: "" },
    { key: "set-b", reps: "6", weightValue: "65", duration: "" },
  ],
  weightUnit: "KG",
  restSeconds: "90",
  trainerNotes: "Bajar controlado",
  mediaUrl: "/api/media/files/press.mp4",
  ...overrides,
})

describe("cloneExercise", () => {
  it("copies every target and note", () => {
    const copy = cloneExercise(exercise())

    expect(copy.name).toBe("Press banca")
    expect(copy.catalogExerciseId).toBe(12)
    expect(copy.restSeconds).toBe("90")
    expect(copy.trainerNotes).toBe("Bajar controlado")
    expect(copy.sets.map((set) => [set.reps, set.weightValue])).toEqual([
      ["8", "60"],
      ["6", "65"],
    ])
  })

  it("keeps the attached video — dropping it silently would unlink it", () => {
    expect(cloneExercise(exercise()).mediaUrl).toBe("/api/media/files/press.mp4")
  })

  it("gives the copy and every set a fresh key", () => {
    const original = exercise()
    const copy = cloneExercise(original)

    expect(copy.key).not.toBe(original.key)
    expect(copy.sets.map((set) => set.key)).not.toEqual(original.sets.map((set) => set.key))
    expect(new Set(copy.sets.map((set) => set.key)).size).toBe(2)
  })

  it("does not share set objects with the original", () => {
    const original = exercise()
    const copy = cloneExercise(original)

    copy.sets[0].reps = "12"
    expect(original.sets[0].reps).toBe("8")
  })
})

describe("the fixed week", () => {
  it("starts a plan with Monday to Sunday, every day a rest day", () => {
    const plan = emptyPlan()

    expect(plan.days).toHaveLength(7)
    expect(plan.days.every((day) => day.restDay && day.exercises.length === 0)).toBe(true)
    expect(plan.days.every((day) => day.label === "")).toBe(true)
    expect(WEEK_DAYS[0]).toBe("Lunes")
    expect(WEEK_DAYS[6]).toBe("Domingo")
  })

  it("pads a shorter plan with rest days, keeping what it had in place", () => {
    const monday = { ...emptyDay(), label: "Pecho", restDay: false, exercises: [exercise()] }
    const days = normalizeWeek([monday])

    expect(days).toHaveLength(7)
    expect(days[0]).toBe(monday)
    expect(days.slice(1).every((day) => day.restDay)).toBe(true)
  })

  it("never drops days past Sunday — that would delete exercises on save", () => {
    const eight = Array.from({ length: 8 }, () => ({ ...emptyDay(), restDay: false, exercises: [exercise()] }))
    expect(normalizeWeek(eight)).toHaveLength(8)
  })

  it("reads the old default 'Día N' labels as no title", () => {
    expect(dayTitle("Día 3")).toBe("")
    expect(dayTitle("  Pecho ")).toBe("Pecho")
    expect(dayTitle(null)).toBe("")
  })

  it("heads a day with the weekday and, when there is one, the title", () => {
    expect(dayHeading(0, "Pecho")).toBe("Lunes · Pecho")
    expect(dayHeading(2, "Día 3")).toBe("Miércoles")
    expect(dayHeading(7, "")).toBe("Día 8")
  })
})

describe("defaultLoadPerSide", () => {
  it("is on for dumbbells, whatever the casing, and off for everything else", () => {
    expect(defaultLoadPerSide("Mancuernas")).toBe(true)
    expect(defaultLoadPerSide(" mancuernas ")).toBe(true)
    expect(defaultLoadPerSide("Barra")).toBe(false)
    expect(defaultLoadPerSide(null)).toBe(false)
  })
})

describe("countExercises", () => {
  it("ignores the exercises sitting on a rest day", () => {
    const plan = {
      ...emptyPlan(),
      days: [
        { ...emptyDay(), restDay: false, exercises: [exercise(), exercise()] },
        { ...emptyDay(), restDay: true, exercises: [exercise()] },
      ],
    }

    expect(countExercises(plan)).toBe(2)
  })
})

describe("resizeSets", () => {
  it("keeps what is filled in when shrinking", () => {
    const sets = exercise().sets
    expect(resizeSets(sets, 1)).toEqual([sets[0]])
  })

  it("copies the last row when growing", () => {
    const grown = resizeSets(exercise().sets, 3)
    expect(grown).toHaveLength(3)
    expect(grown[2].reps).toBe("6")
    expect(grown[2].key).not.toBe(grown[1].key)
  })
})

describe("sanitizeInteger", () => {
  it("drops anything that is not a digit", () => {
    // El caso que motivó el filtro: un rango de repeticiones se convertía en
    // NaN en el mapper y el ejercicio se publicaba sin objetivo.
    expect(sanitizeInteger("10-12", MAX_REPS_DIGITS)).toBe("101")
    expect(sanitizeInteger("90 seg", MAX_SECONDS_DIGITS)).toBe("90")
    expect(sanitizeInteger("-3", MAX_REPS_DIGITS)).toBe("3")
    expect(sanitizeInteger("8.5", MAX_REPS_DIGITS)).toBe("85")
  })

  it("keeps an empty field empty instead of collapsing it to zero", () => {
    expect(sanitizeInteger("", MAX_REPS_DIGITS)).toBe("")
    expect(sanitizeInteger("kg", MAX_REPS_DIGITS)).toBe("")
  })

  it("caps the digit count", () => {
    expect(sanitizeInteger("123456", MAX_REPS_DIGITS)).toBe("123")
    expect(sanitizeInteger("123456", MAX_SECONDS_DIGITS)).toBe("1234")
  })
})

describe("sanitizeDecimal", () => {
  it("normalises the comma typed on the numpad", () => {
    expect(sanitizeDecimal("62,5")).toBe("62.5")
  })

  it("keeps the separator while it is still being typed", () => {
    expect(sanitizeDecimal("80.")).toBe("80.")
  })

  it("collapses extra separators instead of producing NaN", () => {
    expect(sanitizeDecimal("1.2.3")).toBe("1.23")
  })

  it("stays inside numeric(6,2)", () => {
    expect(sanitizeDecimal("123456")).toBe("1234")
    expect(sanitizeDecimal("62.567")).toBe("62.56")
  })
})

describe("exerciseIssue", () => {
  it("passes a complete exercise", () => {
    expect(exerciseIssue(exercise())).toBeNull()
  })

  it("demands a name when there is no catalogue link", () => {
    expect(exerciseIssue(exercise({ name: "  ", catalogExerciseId: null }))).toBe(
      "Este ejercicio necesita un nombre",
    )
  })

  it("accepts a nameless exercise that comes from the catalogue", () => {
    // `resolveExerciseName` copia el título del catálogo en ese caso.
    expect(exerciseIssue(exercise({ name: "", catalogExerciseId: 12 }))).toBeNull()
  })

  it("demands a unit once a weight is written", () => {
    expect(exerciseIssue(exercise({ weightUnit: "" }))).toBe(
      "Elegí la unidad del peso: kg, lb o peso corporal",
    )
  })

  it("does not demand a unit when no set carries a weight", () => {
    const sets = [{ key: "set-a", reps: "8", weightValue: "", duration: "" }]
    expect(exerciseIssue(exercise({ weightUnit: "", sets }))).toBeNull()
  })
})

describe("cardio (DURATION)", () => {
  const cardio = (durations: string[]) =>
    exercise({
      trackingMode: "DURATION",
      weightUnit: "",
      sets: durations.map((duration, index) => ({ key: `set-${index}`, reps: "", weightValue: "", duration })),
    })

  it("starts catalogue cardio in DURATION and everything else in REPS_WEIGHT", () => {
    expect(defaultTrackingMode("Sistema cardiovascular")).toBe("DURATION")
    expect(defaultTrackingMode("Pecho")).toBe("REPS_WEIGHT")
    expect(defaultTrackingMode(null)).toBe("REPS_WEIGHT")
  })

  it("reads plain minutes and m:ss", () => {
    expect(parseDuration("5")).toBe(300)
    expect(parseDuration("5:30")).toBe(330)
    expect(parseDuration(":45")).toBe(45)
    expect(parseDuration("")).toBeNull()
    expect(parseDuration("1:75")).toBeNull()
  })

  it("keeps a single separator and two digits of seconds", () => {
    expect(sanitizeDuration("5m30")).toBe("530")
    expect(sanitizeDuration("5:3:07")).toBe("5:30")
    expect(sanitizeDuration("12345")).toBe("123")
  })

  it("passes when every set has a duration", () => {
    expect(exerciseIssue(cardio(["5", "3:30"]))).toBeNull()
  })

  it("demands a duration on every set", () => {
    expect(exerciseIssue(cardio(["5", ""]))).toBe("Cargá la duración de cada serie (minutos o m:ss)")
    expect(exerciseIssue(cardio(["0"]))).toBe("Cargá la duración de cada serie (minutos o m:ss)")
  })

  it("ignores a stale weight left from the other mode", () => {
    const withWeight = cardio(["5"])
    withWeight.sets[0].weightValue = "40"
    expect(exerciseIssue(withWeight)).toBeNull()
  })
})
