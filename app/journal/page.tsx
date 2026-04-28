"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Modal } from "@/components/ui/modal"
import { ScreenshotUpload } from "@/components/ui/screenshot-upload"
import { formatDate, formatR, todayISO } from "@/lib/utils"
import { supabase, uploadScreenshot } from "@/lib/supabase"
import { Trade, DailyJournal, PlaybookSetup } from "@/lib/types"
import { Plus, ChevronLeft, ChevronRight, TrendingUp, TrendingDown } from "lucide-react"

export default function JournalPage() {
  const [date, setDate] = useState(todayISO())
  const [journal, setJournal] = useState<DailyJournal | null>(null)
  const [trades, setTrades] = useState<Trade[]>([])
  const [setups, setSetups] = useState<PlaybookSetup[]>([])
  const [tradeModal, setTradeModal] = useState(false)
  const [recapModal, setRecapModal] = useState(false)
  const [loading, setLoading] = useState(false)

  const [tradeForm, setTradeForm] = useState({
    symbol: "", direction: "long" as "long" | "short",
    r_result: "", setup_id: "", notes: "", screenshot: null as File | null,
  })
  const [recapForm, setRecapForm] = useState({ recap: "", emotional_state: 5 })

  useEffect(() => { loadDay() }, [date])

  async function loadDay() {
    const [{ data: j }, { data: t }, { data: s }] = await Promise.all([
      supabase.from("daily_journal").select("*").eq("date", date).single(),
      supabase.from("trades").select("*, playbook_setups(name), daily_journal(emotional_state)").eq("date", date).order("created_at"),
      supabase.from("playbook_setups").select("*").order("name"),
    ])
    setJournal(j)
    setTrades((t ?? []).map((tr: Trade & { playbook_setups: { name: string } | null; daily_journal: { emotional_state: number } | null }) => ({
      ...tr, setup_name: tr.playbook_setups?.name,
    })))
    setSetups(s ?? [])
    if (j) setRecapForm({ recap: j.recap, emotional_state: j.emotional_state })
  }

  async function saveTrade() {
    setLoading(true)
    let screenshot_url = null
    if (tradeForm.screenshot) {
      screenshot_url = await uploadScreenshot(tradeForm.screenshot, "trades")
    }
    await supabase.from("trades").insert({
      date,
      symbol: tradeForm.symbol.toUpperCase(),
      direction: tradeForm.direction,
      r_result: parseFloat(tradeForm.r_result),
      setup_id: tradeForm.setup_id || null,
      notes: tradeForm.notes,
      screenshot_url,
    })
    setTradeForm({ symbol: "", direction: "long", r_result: "", setup_id: "", notes: "", screenshot: null })
    setTradeModal(false)
    setLoading(false)
    loadDay()
  }

  async function saveRecap() {
    setLoading(true)
    if (journal) {
      await supabase.from("daily_journal").update(recapForm).eq("id", journal.id)
    } else {
      await supabase.from("daily_journal").insert({ date, ...recapForm })
    }
    setRecapModal(false)
    setLoading(false)
    loadDay()
  }

  function shiftDate(days: number) {
    const d = new Date(date)
    d.setDate(d.getDate() + days)
    setDate(d.toISOString().split("T")[0])
  }

  const totalR = trades.reduce((sum, t) => sum + t.r_result, 0)
  const wins = trades.filter(t => t.r_result > 0).length

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Daily Journal</h1>
          <p className="text-sm text-slate-500 mt-0.5">Log trades and reflect on your session</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => shiftDate(-1)} className="p-1.5 rounded-md hover:bg-white/10 text-slate-400">
            <ChevronLeft size={18} />
          </button>
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
          />
          <button onClick={() => shiftDate(1)} className="p-1.5 rounded-md hover:bg-white/10 text-slate-400">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Day stats */}
      {trades.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="text-center">
            <p className="text-xs text-slate-500 mb-1">Total R</p>
            <p className={`text-2xl font-bold ${totalR >= 0 ? "text-green-400" : "text-red-400"}`}>
              {formatR(totalR)}
            </p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-slate-500 mb-1">Trades</p>
            <p className="text-2xl font-bold text-slate-200">{trades.length}</p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-slate-500 mb-1">Win Rate</p>
            <p className="text-2xl font-bold text-slate-200">
              {trades.length ? Math.round((wins / trades.length) * 100) : 0}%
            </p>
          </Card>
        </div>
      )}

      {/* Trades */}
      <Card>
        <CardHeader>
          <CardTitle>Trades</CardTitle>
          <Button size="sm" onClick={() => setTradeModal(true)}>
            <Plus size={14} /> Add Trade
          </Button>
        </CardHeader>
        {trades.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">No trades logged for {formatDate(date)}</p>
        ) : (
          <div className="space-y-3">
            {trades.map(trade => (
              <div key={trade.id} className="flex items-start gap-4 p-3 rounded-lg bg-[var(--surface-raised)] border border-[var(--border)]">
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-200">{trade.symbol}</span>
                    <Badge variant={trade.direction === "long" ? "green" : "red"}>
                      {trade.direction === "long" ? <TrendingUp size={10} className="mr-1" /> : <TrendingDown size={10} className="mr-1" />}
                      {trade.direction}
                    </Badge>
                    {trade.setup_name && <Badge variant="blue">{trade.setup_name}</Badge>}
                    <span className={`ml-auto text-sm font-bold ${trade.r_result >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {formatR(trade.r_result)}
                    </span>
                  </div>
                  {trade.notes && <p className="text-xs text-slate-400">{trade.notes}</p>}
                </div>
                {trade.screenshot_url && (
                  <img src={trade.screenshot_url} alt="Chart" className="w-24 h-16 rounded object-cover border border-[var(--border)]" />
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Daily Recap */}
      <Card>
        <CardHeader>
          <CardTitle>End of Day Recap</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setRecapModal(true)}>
            {journal ? "Edit Recap" : "Write Recap"}
          </Button>
        </CardHeader>
        {journal ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-300 leading-relaxed">{journal.recap || <span className="text-slate-500 italic">No recap written</span>}</p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Emotional state:</span>
              <div className="flex gap-1">
                {Array.from({ length: 10 }, (_, i) => (
                  <div
                    key={i}
                    className={`h-2 w-4 rounded-sm ${i < journal.emotional_state ? "bg-blue-500" : "bg-[var(--surface-raised)]"}`}
                  />
                ))}
              </div>
              <span className="text-xs text-slate-400">{journal.emotional_state}/10</span>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 text-center py-6">No recap yet for this day</p>
        )}
      </Card>

      {/* Add Trade Modal */}
      <Modal open={tradeModal} onClose={() => setTradeModal(false)} title="Log a Trade" className="max-w-2xl">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Symbol</Label>
              <Input placeholder="ES, NQ, MES..." value={tradeForm.symbol} onChange={e => setTradeForm(f => ({ ...f, symbol: e.target.value }))} />
            </div>
            <div>
              <Label>Direction</Label>
              <Select value={tradeForm.direction} onChange={e => setTradeForm(f => ({ ...f, direction: e.target.value as "long" | "short" }))}>
                <option value="long">Long</option>
                <option value="short">Short</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>R Result</Label>
              <Input type="number" step="0.01" placeholder="e.g. 2.5 or -1.0" value={tradeForm.r_result} onChange={e => setTradeForm(f => ({ ...f, r_result: e.target.value }))} />
            </div>
            <div>
              <Label>Setup (Playbook)</Label>
              <Select value={tradeForm.setup_id} onChange={e => setTradeForm(f => ({ ...f, setup_id: e.target.value }))}>
                <option value="">— Select setup —</option>
                {setups.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </div>
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea rows={3} placeholder="Why did you take this trade? What happened?" value={tradeForm.notes} onChange={e => setTradeForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <div>
            <Label>Chart Screenshot</Label>
            <ScreenshotUpload onChange={file => setTradeForm(f => ({ ...f, screenshot: file }))} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setTradeModal(false)}>Cancel</Button>
            <Button onClick={saveTrade} disabled={loading || !tradeForm.symbol || !tradeForm.r_result}>
              {loading ? "Saving..." : "Save Trade"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Recap Modal */}
      <Modal open={recapModal} onClose={() => setRecapModal(false)} title="End of Day Recap">
        <div className="space-y-4">
          <div>
            <Label>Recap & Reflection</Label>
            <Textarea rows={6} placeholder="What went well? What didn't? Key lessons?" value={recapForm.recap} onChange={e => setRecapForm(f => ({ ...f, recap: e.target.value }))} />
          </div>
          <Slider
            label="Emotional State"
            value={recapForm.emotional_state}
            min={1} max={10}
            onChange={e => setRecapForm(f => ({ ...f, emotional_state: parseInt(e.target.value) }))}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRecapModal(false)}>Cancel</Button>
            <Button onClick={saveRecap} disabled={loading}>
              {loading ? "Saving..." : "Save Recap"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
