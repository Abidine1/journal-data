"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Modal } from "@/components/ui/modal"
import { ScreenshotUpload } from "@/components/ui/screenshot-upload"
import { formatR } from "@/lib/utils"
import { supabase, uploadScreenshot } from "@/lib/supabase"
import { PlaybookSetup } from "@/lib/types"
import { Plus, BookMarked, ChevronDown, ChevronUp, CheckCircle, XCircle } from "lucide-react"

interface SetupWithStats extends PlaybookSetup {
  trades_count: number
  win_rate: number
  avg_r: number
}

export default function PlaybookPage() {
  const [setups, setSetups] = useState<SetupWithStats[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [modal, setModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ name: "", rules: "", mistakes: "", screenshots: [] as File[] })

  useEffect(() => { load() }, [])

  async function load() {
    const { data: s } = await supabase.from("playbook_setups").select("*").order("name")
    const { data: t } = await supabase.from("trades").select("setup_id, r_result").not("setup_id", "is", null)

    const setupsWithStats = (s ?? []).map((setup: PlaybookSetup) => {
      const setupTrades = (t ?? []).filter((tr: { setup_id: string; r_result: number }) => tr.setup_id === setup.id)
      const wins = setupTrades.filter((tr: { r_result: number }) => tr.r_result > 0).length
      const avgR = setupTrades.length ? setupTrades.reduce((sum: number, tr: { r_result: number }) => sum + tr.r_result, 0) / setupTrades.length : 0
      return {
        ...setup,
        trades_count: setupTrades.length,
        win_rate: setupTrades.length ? Math.round((wins / setupTrades.length) * 100) : 0,
        avg_r: avgR,
      }
    })
    setSetups(setupsWithStats)
  }

  async function save() {
    setLoading(true)
    const { data: setup } = await supabase.from("playbook_setups").insert({ name: form.name, rules: form.rules, mistakes: form.mistakes }).select().single()
    if (setup && form.screenshots.length > 0) {
      await Promise.all(form.screenshots.map(async (file) => {
        const url = await uploadScreenshot(file, `playbook/${setup.id}`)
        if (url) await supabase.from("playbook_screenshots").insert({ setup_id: setup.id, url })
      }))
    }
    setForm({ name: "", rules: "", mistakes: "", screenshots: [] })
    setModal(false)
    setLoading(false)
    load()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Playbook</h1>
          <p className="text-sm text-slate-500 mt-0.5">Your named setups with rules, examples, and live stats</p>
        </div>
        <Button onClick={() => setModal(true)}>
          <Plus size={16} /> Add Setup
        </Button>
      </div>

      {setups.length === 0 ? (
        <Card className="text-center py-16">
          <BookMarked size={32} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-500">No setups yet</p>
          <p className="text-xs text-slate-600 mt-1">Add your first named setup to start tracking its performance</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {setups.map(setup => (
            <Card key={setup.id} className="p-0 overflow-hidden">
              <button
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/5 transition-colors"
                onClick={() => setExpanded(expanded === setup.id ? null : setup.id)}
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-slate-200">{setup.name}</span>
                  {setup.trades_count > 0 && (
                    <div className="flex items-center gap-2">
                      <Badge variant="muted">{setup.trades_count} trades</Badge>
                      <Badge variant={setup.win_rate >= 50 ? "green" : "red"}>{setup.win_rate}% WR</Badge>
                      <Badge variant={setup.avg_r >= 0 ? "green" : "red"}>{formatR(setup.avg_r)} avg</Badge>
                    </div>
                  )}
                </div>
                {expanded === setup.id ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
              </button>

              {expanded === setup.id && (
                <div className="border-t border-[var(--border)] px-5 py-5 space-y-5">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <CheckCircle size={12} className="text-green-400" /> Rules & Criteria
                      </h4>
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{setup.rules || <span className="text-slate-500 italic">No rules added</span>}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <XCircle size={12} className="text-red-400" /> Common Mistakes
                      </h4>
                      <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{setup.mistakes || <span className="text-slate-500 italic">None added</span>}</p>
                    </div>
                  </div>
                  {setup.screenshots?.length > 0 && (
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Example Charts</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {setup.screenshots.map((url, i) => (
                          <img key={i} src={url} alt={`Example ${i + 1}`} className="w-full rounded-lg border border-[var(--border)] object-cover max-h-48" />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title="Add Setup to Playbook" className="max-w-2xl">
        <div className="space-y-4">
          <div>
            <Label>Setup Name</Label>
            <Input placeholder="e.g. FVG Reentry, Opening Range Break..." value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <Label>Rules & Entry Criteria</Label>
            <Textarea rows={4} placeholder="What conditions must be met to take this trade?" value={form.rules} onChange={e => setForm(f => ({ ...f, rules: e.target.value }))} />
          </div>
          <div>
            <Label>Common Mistakes to Avoid</Label>
            <Textarea rows={3} placeholder="What are the failure modes or traps with this setup?" value={form.mistakes} onChange={e => setForm(f => ({ ...f, mistakes: e.target.value }))} />
          </div>
          <div>
            <Label>Example Screenshots (up to 4)</Label>
            <div className="grid grid-cols-2 gap-3">
              {[0, 1, 2, 3].map(i => (
                <ScreenshotUpload
                  key={i}
                  onChange={file => {
                    const updated = [...form.screenshots]
                    if (file) updated[i] = file
                    else updated.splice(i, 1)
                    setForm(f => ({ ...f, screenshots: updated }))
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModal(false)}>Cancel</Button>
            <Button onClick={save} disabled={loading || !form.name}>
              {loading ? "Saving..." : "Save Setup"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
