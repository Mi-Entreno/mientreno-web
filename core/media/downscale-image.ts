"use client"

/**
 * Shrinks a phone photo before it is uploaded.
 *
 * Exists because of a limit that fails silently: with `proxy.ts` in front of
 * `/api/*`, Next buffers at most `proxyClientMaxBodySize` (10 MB by default)
 * of a request body and truncates the rest. Three 12-megapixel photos are
 * ~12 MB together, so the identity-verification upload would arrive cut off
 * and fail to parse. Scaled to 2400 px on the long side, a DNI photo is still
 * perfectly legible and weighs around 1 MB.
 *
 * Best effort: where the browser cannot decode or encode (or in jsdom), the
 * original file is returned, and a result larger than the original is
 * discarded. The server validates either way.
 */
export const DOWNSCALE_MAX_SIDE = 2400

export async function downscaleImage(file: File, maxSide = DOWNSCALE_MAX_SIDE, quality = 0.85): Promise<File> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return file

  let bitmap: ImageBitmap
  try {
    // `from-image` applies the EXIF rotation, so a portrait photo stays upright.
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  } catch {
    return file
  }

  try {
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
    const width = Math.round(bitmap.width * scale)
    const height = Math.round(bitmap.height * scale)

    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (!context) return file
    context.drawImage(bitmap, 0, 0, width, height)

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality))
    if (!blob || blob.size >= file.size) return file

    const name = file.name.replace(/\.[^.]+$/, "") + ".jpg"
    return new File([blob], name, { type: "image/jpeg" })
  } finally {
    bitmap.close()
  }
}
