import { cn } from "@/lib/utils"
import { HTMLAttributes } from "react"

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "green" | "red" | "blue" | "yellow" | "muted"
}

export function Badge({ className, variant = "muted", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 text-xs font-medium",
        {
          "bg-green-500/15 text-green-400": variant === "green",
          "bg-red-500/15 text-red-400": variant === "red",
          "bg-blue-500/15 text-blue-400": variant === "blue",
          "bg-yellow-500/15 text-yellow-400": variant === "yellow",
          "bg-white/10 text-slate-400": variant === "muted",
        },
        className
      )}
      {...props}
    />
  )
}
