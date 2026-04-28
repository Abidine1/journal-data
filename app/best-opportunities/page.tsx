"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Modal } from "@/components/ui/modal"
import { ScreenshotUpload } from "@/components/ui/screenshot-upload"
import { formatDate, todayISO } from "@/lib/utils"
import { supabase, uploadScreenshot } from "@/lib/supabase"
import { BestOpportunity } from "@/lib/types"
import { Plus, Star } from "lucide-react"

export default function BestOpportunitiesPage() {
  const [opps, setOpps] = useState<BestOpportunity[]>([])
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ date: todayISO(), explanation: "", screenshot: null as File | null })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from("best_opportunities").select("*").order("date", { ascending: false })
    setOpps(data ?? [])
  }

  async function save() {
    setLoading(true)
    let screenshot_url = null
    if (form.screenshot) screenshot_url = await uploadScreenshot(form.screenshot, "best-opps")
    await supabase.from("best_opportunities").upsert({ date: form.date, explanation: form.explanation, screenshot_url }, { onConflict: "date" })
    setForm({ date: todayISO(), explanation: "", screenshot: null })
    setModal(false)
    setLoading(false)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Best Opportunities</h1>
          <p className="text-sm text-slate-500 mt-0.5">The best setup each day — taken or missed</p>
        </div>
        <Button onClick={() => setModal(true)}>
          <Plus size={16} /> Log Today&apos;s Best Opp
        </Button>
      </div>

      {opps.length === 0 ? (
        <Card className="text-center py-16">
          <Star size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-500">No best opportunities logged yet</p>
          <p className="text-xs text-slate-600 mt-1">Start capturing the A+ setups you see each day</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {opps.map(opp => (
            <Card key={opp.id} className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star size={14} className="text-yellow-400" />
                  <span className="text-sm font-semibold text-slate-200">{formatDate(opp.date)}</span>
                </div>
              </div>
              {opp.screenshot_url && (
                <img src={opp.screenshot_url} alt="Best Opp" className="w-full rounded-lg object-cover max-h-80 border border-[var(--border)]" />
              )}
              {opp.explanation && (
                <p className="text-sm text-slate-300 leading-relaxed">{opp.explanation}</p>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Log Best Opportunity" className="max-w-2xl">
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
            <Label>Chart Screenshot</Label>
            <ScreenshotUpload onChange={file => setForm(f => ({ ...f, screenshot: file }))} />
          </div>
          <div>
            <Label>Why was this the best opportunity?</Label>
            <Textarea
              rows={5}
              placeholder="Describe the confluence, what made it A+, why it was the best setup of the day..."
              value={form.explanation}
              onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={loading || (!form.explanation && !form.screenshot)}>
              {loading ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
