"use client"
export const dynamic = "force-dynamic"
import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Modal } from "@/components/ui/modal"
import { Badge } from "@/components/ui/badge"
import { todayISO } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { Goal, ChecklistItem, ChecklistLog } from "@/lib/types"
import { Plus, Target, Flame, CheckSquare, Square, Trash2 } from "lucide-react"

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [rules, setRules] = useState<ChecklistItem[]>([])
  const [todayLogs, setTodayLogs] = useState<ChecklistLog[]>([])
  const [streak, setStreak] = useState(0)
  const [goalModal, setGoalModal] = useState(false)
  const [ruleModal, setRuleModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [goalForm, setGoalForm] = useState({ title: "", description: "", target_date: "" })
  const [newRule, setNewRule] = useState("")
  const today = todayISO()

  useEffect(() => { load() }, [])

  async function load() {
    const [{ data: g }, { data: r }, { data: l }] = await Promise.all([
      supabase.from("goals").select("*").order("created_at"),
      supabase.from("checklist_items").select("*").order("order_index"),
      supabase.from("checklist_logs").select("*").eq("date", today),
    ])
    setGoals(g ?? [])
    setRules(r ?? [])
    setTodayLogs(l ?? [])

    // Calculate streak
    const { data: allLogs } = await supabase.from("checklist_logs").select("date, followed").order("date", { ascending: false })
    if (allLogs && r && r.length > 0) {
      const byDate: Record<string, { total: number; followed: number }> = {}
      allLogs.forEach((log: { date: string; followed: boolean }) => {
        if (!byDate[log.date]) byDate[log.date] = { total: 0, followed: 0 }
        byDate[log.date].total++
        if (log.followed) byDate[log.date].followed++
      })
      let s = 0
      const dates = Object.keys(byDate).sort().reverse()
      for (const d of dates) {
        if (byDate[d].followed === r.length) s++
        else break
      }
      setStreak(s)
    }
  }

  async function saveGoal() {
    setLoading(true)
    await supabase.from("goals").insert({ ...goalForm, target_date: goalForm.target_date || null })
    setGoalForm({ title: "", description: "", target_date: "" })
    setGoalModal(false)
    setLoading(false)
    load()
  }

  async function toggleGoal(id: string, completed: boolean) {
    await supabase.from("goals").update({ completed: !completed }).eq("id", id)
    load()
  }

  async function deleteGoal(id: string) {
    await supabase.from("goals").delete().eq("id", id)
    load()
  }

  async function saveRule() {
    setLoading(true)
    await supabase.from("checklist_items").insert({ rule: newRule, order_index: rules.length })
    setNewRule("")
    setRuleModal(false)
    setLoading(false)
    load()
  }

  async function toggleChecklist(itemId: string, currentFollowed: boolean) {
    const existing = todayLogs.find(l => l.item_id === itemId)
    if (existing) {
      await supabase.from("checklist_logs").update({ followed: !currentFollowed }).eq("id", existing.id)
    } else {
      await supabase.from("checklist_logs").insert({ date: today, item_id: itemId, followed: true })
    }
    load()
  }

  const followedToday = todayLogs.filter(l => l.followed).length
  const totalRules = rules.length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-200">Goals & Accountability</h1>
          <p className="text-sm text-slate-500 mt-0.5">Rules, streaks, and personal growth targets</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setRuleModal(true)}>
            <Plus size={14} /> Add Rule
          </Button>
          <Button size="sm" onClick={() => setGoalModal(true)}>
            <Plus size={14} /> Add Goal
          </Button>
        </div>
      </div>

      {/* Streak & daily checklist */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Today&apos;s Rules Checklist</CardTitle>
            {totalRules > 0 && (
              <Badge variant={followedToday === totalRules ? "green" : "muted"}>
                {followedToday}/{totalRules} followed
              </Badge>
            )}
          </CardHeader>
          {rules.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-6">No rules yet — add your trading rules</p>
          ) : (
            <div className="space-y-2">
              {rules.map(rule => {
                const log = todayLogs.find(l => l.item_id === rule.id)
                const followed = log?.followed ?? false
                return (
                  <button
                    key={rule.id}
                    onClick={() => toggleChecklist(rule.id, followed)}
                    className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition-colors text-left"
                  >
                    {followed
                      ? <CheckSquare size={18} className="text-green-400 flex-shrink-0" />
                      : <Square size={18} className="text-slate-600 flex-shrink-0" />}
                    <span className={`text-sm ${followed ? "text-slate-300" : "text-slate-400"}`}>{rule.rule}</span>
                  </button>
                )
              })}
            </div>
          )}
        </Card>

        <Card className="text-center flex flex-col items-center justify-center gap-2">
          <Flame size={32} className={streak > 0 ? "text-orange-400" : "text-slate-600"} />
          <p className="text-4xl font-bold text-slate-200">{streak}</p>
          <p className="text-xs text-slate-500">Day Streak</p>
          <p className="text-xs text-slate-600">All rules followed</p>
        </Card>
      </div>

      {/* Goals */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Growth Targets</CardTitle>
        </CardHeader>
        {goals.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-6">No goals yet</p>
        ) : (
          <div className="space-y-2">
            {goals.map(goal => (
              <div
                key={goal.id}
                className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${goal.completed ? "border-green-500/20 bg-green-500/5" : "border-[var(--border)] bg-[var(--surface-raised)]"}`}
              >
                <button onClick={() => toggleGoal(goal.id, goal.completed)} className="mt-0.5 flex-shrink-0">
                  {goal.completed
                    ? <CheckSquare size={18} className="text-green-400" />
                    : <Square size={18} className="text-slate-600" />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${goal.completed ? "line-through text-slate-500" : "text-slate-200"}`}>{goal.title}</p>
                  {goal.description && <p className="text-xs text-slate-500 mt-0.5">{goal.description}</p>}
                  {goal.target_date && <p className="text-xs text-slate-600 mt-1">Target: {goal.target_date}</p>}
                </div>
                <button onClick={() => deleteGoal(goal.id)} className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add Goal Modal */}
      <Modal open={goalModal} onClose={() => setGoalModal(false)} title="Add Goal">
        <div className="space-y-4">
          <div>
            <Label>Goal</Label>
            <Input placeholder="e.g. No revenge trading for 30 days" value={goalForm.title} onChange={e => setGoalForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <Label>Description (optional)</Label>
            <Textarea rows={2} placeholder="More detail on what this means to you..." value={goalForm.description} onChange={e => setGoalForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <div>
            <Label>Target Date (optional)</Label>
            <input type="date" value={goalForm.target_date} onChange={e => setGoalForm(f => ({ ...f, target_date: e.target.value }))}
              className="w-full rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-blue-500" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setGoalModal(false)}>Cancel</Button>
            <Button onClick={saveGoal} disabled={loading || !goalForm.title}>
              {loading ? "Saving..." : "Save Goal"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Add Rule Modal */}
      <Modal open={ruleModal} onClose={() => setRuleModal(false)} title="Add Trading Rule">
        <div className="space-y-4">
          <div>
            <Label>Rule</Label>
            <Input placeholder="e.g. Only trade during London or NY killzone" value={newRule} onChange={e => setNewRule(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRuleModal(false)}>Cancel</Button>
            <Button onClick={saveRule} disabled={loading || !newRule}>
              {loading ? "Saving..." : "Add Rule"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
