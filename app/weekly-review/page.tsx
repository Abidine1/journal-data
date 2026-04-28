"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Modal } from "@/components/ui/modal"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { WeeklyReview } from "@/lib/types"
import { Plus, CalendarRange, CheckCircle, XCircle, ArrowRight } from "lucide-react"

export default function WeeklyReviewPage() {
  const [reviews, setReviews] = useState<WeeklyReview[]>([])
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    period_start: "",
    period_end: "",
    period_type: "weekly" as "weekly" | "monthly",
    what_worked: "",
    what_didnt: "",
    focus_next: "",
  })

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from("weekly_reviews").select("*").order("period_start", { ascending: false })
    setReviews(data ?? [])
  }

  async function save() {
    setLoading(true)
    await supabase.from("weekly_reviews").insert(form)
    setForm({ period_start: "", period_end: "", period_type: "weekly", what_worked: "", what_didnt: "", focus_next: "" })
    setModal(false)
    setLoading(false)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Weekly / Monthly Review</h1>
          <p className="text-sm text-slate-500 mt-0.5">Structured reflection beyond the daily journal</p>
        </div>
        <Button onClick={() => setModal(true)}>
          <Plus size={16} /> New Review
        </Button>
      </div>

      {reviews.length === 0 ? (
        <Card className="text-center py-16">
          <CalendarRange size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-500">No reviews yet</p>
          <p className="text-xs text-slate-600 mt-1">Do your first weekly or monthly debrief</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {reviews.map(r => (
            <Card key={r.id} className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge variant={r.period_type === "weekly" ? "blue" : "yellow"}>
                  {r.period_type}
                </Badge>
                <span className="text-sm font-semibold text-slate-200">
                  {formatDate(r.period_start)} — {formatDate(r.period_end)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-semibold text-green-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <CheckCircle size={11} /> What Worked
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{r.what_worked || <span className="italic text-slate-500">—</span>}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <XCircle size={11} /> What Didn&apos;t
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{r.what_didnt || <span className="italic text-slate-500">—</span>}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                    <ArrowRight size={11} /> Focus Next
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{r.focus_next || <span className="italic text-slate-500">—</span>}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="New Review" className="max-w-2xl">
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Type</Label>
              <Select value={form.period_type} onChange={e => setForm(f => ({ ...f, period_type: e.target.value as "weekly" | "monthly" }))}>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </Select>
            </div>
            <div>
              <Label>Period Start</Label>
              <input type="date" value={form.period_start} onChange={e => setForm(f => ({ ...f, period_start: e.target.value }))}
                className="w-full rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
            </div>
            <div>
              <Label>Period End</Label>
              <input type="date" value={form.period_end} onChange={e => setForm(f => ({ ...f, period_end: e.target.value }))}
                className="w-full rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
            </div>
          </div>
          <div>
            <Label>What Worked</Label>
            <Textarea rows={3} placeholder="What did you execute well this period?" value={form.what_worked} onChange={e => setForm(f => ({ ...f, what_worked: e.target.value }))} />
          </div>
          <div>
            <Label>What Didn&apos;t Work</Label>
            <Textarea rows={3} placeholder="Where did you struggle or deviate from your process?" value={form.what_didnt} onChange={e => setForm(f => ({ ...f, what_didnt: e.target.value }))} />
          </div>
          <div>
            <Label>Focus for Next Period</Label>
            <Textarea rows={3} placeholder="What is the one thing to improve or focus on going forward?" value={form.focus_next} onChange={e => setForm(f => ({ ...f, focus_next: e.target.value }))} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={loading || !form.period_start || !form.period_end}>
              {loading ? "Saving..." : "Save Review"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
