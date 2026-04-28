"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Modal } from "@/components/ui/modal"
import { Badge } from "@/components/ui/badge"
import { formatDate, todayISO } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { MarketPrep } from "@/lib/types"
import { Plus, ClipboardList, TrendingUp, TrendingDown, Minus } from "lucide-react"

export default function MarketPrepPage() {
  const [preps, setPreps] = useState<MarketPrep[]>([])
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState<{
    date: string
    key_levels: string
    bias: "long" | "short" | "neutral"
    bias_notes: string
    readiness: number
    readiness_notes: string
  }>({
    date: todayISO(),
    key_levels: "",
    bias: "neutral",
    bias_notes: "",
    readiness: 7,
    readiness_notes: "",
  })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from("market_prep").select("*").order("date", { ascending: false })
    setPreps(data ?? [])
  }

  async function save() {
    setLoading(true)
    await supabase.from("market_prep").upsert(form, { onConflict: "date" })
    setModal(false)
    setLoading(false)
    load()
  }

  const biasIcon = { long: TrendingUp, short: TrendingDown, neutral: Minus }
  const biasVariant = { long: "green" as const, short: "red" as const, neutral: "muted" as const }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Market Prep</h1>
          <p className="text-sm text-slate-500 mt-0.5">Your game plan before the session starts</p>
        </div>
        <Button onClick={() => setModal(true)}>
          <Plus size={16} /> Log Today&apos;s Prep
        </Button>
      </div>

      {preps.length === 0 ? (
        <Card className="text-center py-16">
          <ClipboardList size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-500">No market prep logged yet</p>
          <p className="text-xs text-slate-600 mt-1">Start your day with a plan before the session opens</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {preps.map(prep => {
            const BiasIcon = biasIcon[prep.bias]
            return (
              <Card key={prep.id} className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-200">{formatDate(prep.date)}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={biasVariant[prep.bias]}>
                      <BiasIcon size={10} className="mr-1" />
                      {prep.bias}
                    </Badge>
                    <Badge variant="muted">Readiness {prep.readiness}/10</Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5 uppercase tracking-wider">Key Levels</p>
                    <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{prep.key_levels || <span className="italic text-slate-500">None noted</span>}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1.5 uppercase tracking-wider">Bias & Thesis</p>
                    <p className="text-sm text-slate-300 leading-relaxed">{prep.bias_notes || <span className="italic text-slate-500">None noted</span>}</p>
                  </div>
                </div>
                {prep.readiness_notes && (
                  <div className="border-t border-[var(--border)] pt-3">
                    <p className="text-xs text-slate-500 mb-1">Readiness Notes</p>
                    <p className="text-sm text-slate-400">{prep.readiness_notes}</p>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Market Prep" className="max-w-xl">
        <div className="space-y-4">
          <div>
            <Label>Date</Label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <Label>Key Levels for Today</Label>
            <Textarea rows={3} placeholder="e.g. 5820 overnight high, 5790 prior day close, 5750 HTF demand..." value={form.key_levels} onChange={e => setForm(f => ({ ...f, key_levels: e.target.value }))} />
          </div>
          <div>
            <Label>Directional Bias</Label>
            <Select value={form.bias} onChange={e => setForm(f => ({ ...f, bias: e.target.value as "long" | "short" | "neutral" }))}>
              <option value="long">Long — Bullish lean</option>
              <option value="short">Short — Bearish lean</option>
              <option value="neutral">Neutral — No bias</option>
            </Select>
          </div>
          <div>
            <Label>Bias Notes & Thesis</Label>
            <Textarea rows={3} placeholder="Why are you leaning this direction? What do you need to see to confirm?" value={form.bias_notes} onChange={e => setForm(f => ({ ...f, bias_notes: e.target.value }))} />
          </div>
          <Slider
            label="Mental & Physical Readiness"
            value={form.readiness}
            min={1} max={10}
            onChange={e => setForm(f => ({ ...f, readiness: parseInt(e.target.value) }))}
          />
          <div>
            <Label>Readiness Notes (optional)</Label>
            <Textarea rows={2} placeholder="Sleep quality, focus level, anything affecting your state today..." value={form.readiness_notes} onChange={e => setForm(f => ({ ...f, readiness_notes: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={loading}>
              {loading ? "Saving..." : "Save Prep"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
