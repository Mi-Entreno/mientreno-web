import { ArrowRight } from "lucide-react"
import type { ReactNode } from "react"

import { BarsLoader } from "@/components/ui/bars-loader"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface AuthSubmitButtonProps {
  pending?: boolean
  /** Replaces the label while the request is in flight. */
  pendingLabel?: string
  disabled?: boolean
  className?: string
  children: ReactNode
}

/**
 * The one call to action on each auth screen.
 *
 * Sized like the "Continuar con Google / Apple" buttons below it: 40px tall and
 * at most 400px wide, which is as far as Google's rendered button goes (GIS caps
 * `large` at 40px and refuses widths over 400px). It used to be 48px and full
 * card width, so the three stacked buttons looked mismatched; Google's cannot
 * grow, so this one shrinks. The green glow is what keeps it the primary
 * action. The arrow only appears at rest: swapping it for the spinner keeps the
 * label from shifting sideways mid-submit.
 */
export function AuthSubmitButton({
  pending,
  pendingLabel,
  disabled,
  className,
  children,
}: AuthSubmitButtonProps) {
  return (
    <Button
      type="submit"
      size="lg"
      disabled={pending || disabled}
      className={cn(
        "mx-auto mt-1 h-10 w-full max-w-[400px] gap-2 text-body-lg shadow-[0_10px_24px_-12px_var(--brand-green)] transition-shadow hover:shadow-[0_14px_30px_-12px_var(--brand-green)] disabled:shadow-none",
        className,
      )}
    >
      {pending ? (
        <>
          <BarsLoader />
          {pendingLabel ?? children}
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="size-4 transition-transform group-hover/button:translate-x-0.5" />
        </>
      )}
    </Button>
  )
}
