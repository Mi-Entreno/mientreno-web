"use client"

import { Camera, RefreshCw } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { IMAGE_EXTENSIONS, rejectImage, rejectionMessage } from "@/core/media/image"
import { cn } from "@/lib/utils"

/**
 * One of the three photos: pick, preview, replace.
 *
 * Unlike `ImageUploadField` nothing uploads on pick. The three images travel
 * together in one request, because a front without its back is not something
 * an admin can review.
 *
 * `capture` makes a phone open the camera directly — the rear one for the
 * document, the front one for the selfie — which is where most trainers will
 * do this from.
 */
export function DocumentPhotoField({
  id,
  label,
  hint,
  capture,
  file,
  onChange,
  error,
  disabled,
}: {
  id: string
  label: string
  hint: string
  capture: "user" | "environment"
  file: File | null
  onChange: (file: File | null) => void
  error?: string
  disabled?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<string | null>(null)

  // The object URL is created when a file is picked, not derived in an effect,
  // and remembered with the file it belongs to: if the form ever hands back a
  // different `file`, the stale preview is simply not shown.
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null)
  const previewUrl = preview && preview.file === file ? preview.url : null

  // One object URL alive at a time; the last one is released on unmount.
  const urlRef = useRef<string | null>(null)
  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
  }, [])

  const pick = (picked: File | undefined) => {
    if (!picked) return
    const rejection = rejectImage(picked)
    if (rejection) {
      setProblem(rejectionMessage(rejection))
      return
    }
    setProblem(null)
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    const url = URL.createObjectURL(picked)
    urlRef.current = url
    setPreview({ file: picked, url })
    onChange(picked)
  }

  const message = problem ?? error

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <label htmlFor={id} className="text-body font-medium">
        {label}
      </label>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={disabled}
        aria-describedby={`${id}-hint`}
        className={cn(
          "relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl border border-dashed border-border bg-secondary/40 text-muted-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
          message && "border-error-text",
        )}
      >
        {previewUrl ? (
          // A local object URL: next/image cannot optimise it and has no reason to.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={previewUrl} alt={`Vista previa: ${label}`} className="size-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 p-4 text-center text-caption">
            <Camera className="size-6" />
            Sacá o elegí una foto
          </span>
        )}
      </button>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_EXTENSIONS.join(",")}
        capture={capture}
        className="sr-only"
        tabIndex={-1}
        disabled={disabled}
        onChange={(event) => {
          pick(event.target.files?.[0])
          // Lets the same file be picked again after a rejection.
          event.target.value = ""
        }}
      />

      <p id={`${id}-hint`} className="text-caption text-muted-foreground text-pretty">
        {hint}
      </p>

      {file && !disabled && (
        <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => inputRef.current?.click()}>
          <RefreshCw className="size-4" />
          Cambiar foto
        </Button>
      )}

      {message && (
        <p role="alert" className="text-caption text-error-text">
          {message}
        </p>
      )}
    </div>
  )
}
