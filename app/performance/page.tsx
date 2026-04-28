"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { formatR } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, ScatterChart, Scatter, ZAxis, Legend,
} from "recharts"

interface TradeRow {
  date: string
  r_result: number
  setup_id: string | null
  emotional_state: number | null
  setup_name: string | null
}

type Period = "all" | "month" | "week"

export default function PerformancePage() {
  const [trades, setTrades] = useState<TradeRow[]>([])
  const [period, setPeriod] = useState<Period>("all")

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase
      .from("trades")
      .select("date, r_result, setup_id, playbook_setups(name), daily_journal(emotional_state)")
      .order("date")
    setTrades(
      (data ?? []).map((t: { date: string; r_result: number; setup_id: string | null; playbook_setups: { name: string }[] | null; daily_journal: { emotional_state: number }[] | null }) => ({
        date: t.date,
        r_result: t.r_result,
        setup_id: t.setup_id,
        setup_name: Array.isArray(t.playbook_setups) ? (t.playbook_setups[0]?.name ?? null) : (t.playbook_setups as { name: string } | null)?.name ?? null,
        emotional_state: Array.isArray(t.daily_journal) ? (t.daily_journal[0]?.emotional_state ?? null) : (t.daily_journal as { emotional_state: number } | null)?.emotional_state ?? null,
      }))
    )
  }

  const filtered = trades.filter(t => {
    if (period === "all") return true
    const d = new Date(t.date)
    const now = new Date()
    if (period === "week") { const w = new Date(now); w.setDate(now.getDate() - 7); return d >= w }
    if (period === "month") { const m = new Date(now); m.setMonth(now.getMonth() - 1); return d >= m }
    return true
  })

  // Cumulative R curve
  let cumR = 0
  const curve = filtered.map(t => { cumR += t.r_result; return { date: t.date, r: parseFloat(cumR.toFixed(2)) } })

  // Per-setup stats
  const setupMap: Record<string, { name: string; trades: number; wins: number; totalR: number }> = {}
  filtered.forEach(t => {
    const key = t.setup_name ?? "Untagged"
    if (!setupMap[key]) setupMap[key] = { name: key, trades: 0, wins: 0, totalR: 0 }
    setupMap[key].trades++
    if (t.r_result > 0) setupMap[key].wins++
    setupMap[key].totalR += t.r_result
  })
  const setupStats = Object.values(setupMap).map(s => ({
    name: s.name,
    win_rate: s.trades ? Math.round((s.wins / s.trades) * 100) : 0,
    avg_r: s.trades ? parseFloat((s.totalR / s.trades).toFixed(2)) : 0,
    trades: s.trades,
  }))

  // Emotion vs R scatter
  const emotionData = filtered
    .filter(t => t.emotional_state !== null)
    .map(t => ({ x: t.emotional_state, y: t.r_result, z: 1 }))

  const totalR = filtered.reduce((s, t) => s + t.r_result, 0)
  const winRate = filtered.length ? Math.round((filtered.filter(t => t.r_result > 0).length / filtered.length) * 100) : 0
  const avgR = filtered.length ? totalR / filtered.length : 0

  const dark = "#161b27"
  const border = "#2a3347"
  const muted = "#64748b"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Performance</h1>
          <p className="text-sm text-slate-500 mt-0.5">R-based analytics across all your trades</p>
        </div>
        <div className="flex rounded-md border border-[var(--border)] overflow-hidden">
          {(["week", "month", "all"] as Period[]).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-sm capitalize transition-colors ${period === p ? "bg-blue-600 text-white" : "text-slate-400 hover:text-slate-200 hover:bg-white/5"}`}
            >
              {p === "all" ? "All Time" : `Last ${p}`}
            </button>
          ))}
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Total R", value: formatR(totalR), color: totalR >= 0 ? "text-green-400" : "text-red-400" },
          { label: "Trades", value: filtered.length.toString(), color: "text-slate-200" },
          { label: "Win Rate", value: `${winRate}%`, color: winRate >= 50 ? "text-green-400" : "text-red-400" },
          { label: "Avg R", value: formatR(avgR), color: avgR >= 0 ? "text-green-400" : "text-red-400" },
        ].map(({ label, value, color }) => (
          <Card key={label} className="text-center">
            <p className="text-xs text-slate-500 mb-1">{label}</p>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </Card>
        ))}
      </div>

      {/* Cumulative R curve */}
      <Card>
        <CardHeader><CardTitle>Cumulative R Curve</CardTitle></CardHeader>
        {curve.length < 2 ? (
          <p className="text-sm text-slate-500 text-center py-8">Not enough trades to display chart</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={curve}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis dataKey="date" tick={{ fill: muted, fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}R`} />
              <Tooltip
                contentStyle={{ background: dark, border: `1px solid ${border}`, borderRadius: 8 }}
                labelStyle={{ color: "#94a3b8", fontSize: 12 }}
                formatter={(v) => [`${v}R`, "Cumulative R"]}
              />
              <Line type="monotone" dataKey="r" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Setup breakdown */}
      {setupStats.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Performance by Setup</CardTitle></CardHeader>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={setupStats} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke={border} vertical={false} />
              <XAxis dataKey="name" tick={{ fill: muted, fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: dark, border: `1px solid ${border}`, borderRadius: 8 }}
                labelStyle={{ color: "#94a3b8", fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12, color: muted }} />
              <Bar dataKey="win_rate" name="Win Rate %" fill="#3b82f6" radius={[3, 3, 0, 0]} />
              <Bar dataKey="avg_r" name="Avg R" fill="#22c55e" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Emotion vs R */}
      {emotionData.length > 3 && (
        <Card>
          <CardHeader><CardTitle>Emotional State vs. R Outcome</CardTitle></CardHeader>
          <p className="text-xs text-slate-500 mb-4">Each dot is a trade. X = how you felt (1–10), Y = R result</p>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart>
              <CartesianGrid strokeDasharray="3 3" stroke={border} />
              <XAxis type="number" dataKey="x" name="Emotion" domain={[1, 10]} tick={{ fill: muted, fontSize: 11 }} tickLine={false} label={{ value: "Emotional State", position: "bottom", fill: muted, fontSize: 11 }} />
              <YAxis type="number" dataKey="y" name="R" tick={{ fill: muted, fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={v => `${v}R`} />
              <ZAxis dataKey="z" range={[40, 40]} />
              <Tooltip
                contentStyle={{ background: dark, border: `1px solid ${border}`, borderRadius: 8 }}
                formatter={(v, name) => [name === "R" ? `${v}R` : v, name as string]}
              />
              <Scatter data={emotionData} fill="#3b82f6" fillOpacity={0.7} />
            </ScatterChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  )
}
