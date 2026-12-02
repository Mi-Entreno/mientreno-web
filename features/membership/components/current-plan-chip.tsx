"use client"

import { Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"
import { useEntitlements } from "../hooks/use-membership"

/**
 * The plan the trainer is on ("Gratis", "Pro"), as a chip for the "Mi plan"
 * links in the shell.
 *
 * Unlike `PremiumBadge` it shows the free plan too: the point is to make the
 * plan page findable, and "Gratis" next to the link is what tells a free
 * trainer there is something above it. Nothing while loading or on error, so
 * a failing endpoint never paints a wrong plan.
 */
export function CurrentPlanChip({ className }: { className?: string }) {
  const entitlements = useEntitlements()
  const data = entitlements.data
  if (!data) return null

  const paid = !data.defaultPlan
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-caption font-semibold",
        paid ? "bg-primary/15 text-primary-text" : "bg-muted text-muted-foreground",
        className,
      )}
    >
      {paid && <Sparkles className="size-3" aria-hidden />}
      {data.planName ?? "Gratis"}
    </span>
  )
}
