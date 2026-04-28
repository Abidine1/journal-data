"use client"
import { cn } from "@/lib/utils"
import { InputHTMLAttributes } from "react"

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string
}

export function Slider({ className, label, value, ...props }: SliderProps) {
  return (
    <div className="space-y-2">
      {label && (
        <div className="flex justify-between text-xs text-slate-400">
          <span>{label}</span>
          <span className="text-slate-200 font-medium">{value}/10</span>
        </div>
      )}
      <input
        type="range"
        min={1}
        max={10}
        value={value}
        className={cn(
          "w-full h-2 rounded-lg appearance-none cursor-pointer",
          "bg-[var(--surface-raised)] accent-blue-500",
          className
        )}
        {...props}
      />
      <div className="flex justify-between text-xs text-slate-600">
        <span>1</span>
        <span>10</span>
      </div>
    </div>
  )
}
