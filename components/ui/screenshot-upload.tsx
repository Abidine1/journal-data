"use client"
import { cn } from "@/lib/utils"
import { ImagePlus, X } from "lucide-react"
import Image from "next/image"
import { ChangeEvent, useState } from "react"

interface ScreenshotUploadProps {
  value?: string | null
  onChange: (file: File | null) => void
  className?: string
}

export function ScreenshotUpload({ value, onChange, className }: ScreenshotUploadProps) {
  const [preview, setPreview] = useState<string | null>(value ?? null)

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    onChange(file)
    setPreview(URL.createObjectURL(file))
  }

  function handleRemove() {
    onChange(null)
    setPreview(null)
  }

  return (
    <div className={cn("relative", className)}>
      {preview ? (
        <div className="relative rounded-md overflow-hidden border border-[var(--border)] group">
          <Image src={preview} alt="Screenshot" width={600} height={400} className="w-full object-cover max-h-64" unoptimized />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-1 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-[var(--border)] bg-[var(--surface-raised)] p-8 cursor-pointer hover:border-blue-500 transition-colors">
          <ImagePlus size={24} className="text-slate-500" />
          <span className="text-xs text-slate-500">Click to upload chart screenshot</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </label>
      )}
    </div>
  )
}
