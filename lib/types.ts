export interface PlaybookSetup {
  id: string
  name: string
  rules: string
  mistakes: string
  created_at: string
  screenshots: string[]
}

export interface Trade {
  id: string
  journal_id: string
  setup_id: string | null
  setup_name?: string
  symbol: string
  direction: "long" | "short"
  r_result: number
  notes: string
  screenshot_url: string | null
  created_at: string
}

export interface DailyJournal {
  id: string
  date: string
  recap: string
  emotional_state: number
  created_at: string
  trades?: Trade[]
}

export interface BestOpportunity {
  id: string
  date: string
  explanation: string
  screenshot_url: string | null
  created_at: string
}

export interface MarketPrep {
  id: string
  date: string
  key_levels: string
  bias: "long" | "short" | "neutral"
  bias_notes: string
  readiness: number
  readiness_notes: string
  created_at: string
}

export interface Goal {
  id: string
  title: string
  description: string
  target_date: string | null
  completed: boolean
  created_at: string
}

export interface ChecklistItem {
  id: string
  rule: string
  order_index: number
  created_at: string
}

export interface ChecklistLog {
  id: string
  date: string
  item_id: string
  followed: boolean
}

export interface WeeklyReview {
  id: string
  period_start: string
  period_end: string
  period_type: "weekly" | "monthly"
  what_worked: string
  what_didnt: string
  focus_next: string
  created_at: string
}
