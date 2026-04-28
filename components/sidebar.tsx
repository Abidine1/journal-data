"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  BookOpen,
  Star,
  BarChart2,
  BookMarked,
  CalendarRange,
  Target,
  ClipboardList,
  TrendingUp,
} from "lucide-react"

const nav = [
  { href: "/journal", label: "Daily Journal", icon: BookOpen },
  { href: "/best-opportunities", label: "Best Opportunities", icon: Star },
  { href: "/performance", label: "Performance", icon: BarChart2 },
  { href: "/playbook", label: "Playbook", icon: BookMarked },
  { href: "/weekly-review", label: "Weekly Review", icon: CalendarRange },
  { href: "/goals", label: "Goals & Accountability", icon: Target },
  { href: "/market-prep", label: "Market Prep", icon: ClipboardList },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 h-screen w-56 border-r border-[var(--border)] bg-[var(--surface)] flex flex-col z-40">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-[var(--border)]">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-600">
          <TrendingUp size={14} className="text-white" />
        </div>
        <span className="text-sm font-bold text-slate-200 tracking-tight">TradeJournal</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/")
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-blue-600/15 text-blue-400 font-medium"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              )}
            >
              <Icon size={16} className={active ? "text-blue-400" : "text-slate-500"} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-[var(--border)]">
        <p className="text-xs text-slate-600">Your edge. Your data.</p>
      </div>
    </aside>
  )
}
