export interface Expense {
  id: string
  date: string
  item: string
  amount: number
}

export const STORAGE_KEY = 'minimal-expense-tracker.expenses'

export function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is Expense =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as Expense).id === 'string' &&
        typeof (entry as Expense).date === 'string' &&
        typeof (entry as Expense).item === 'string' &&
        typeof (entry as Expense).amount === 'number' &&
        Number.isFinite((entry as Expense).amount),
    )
  } catch {
    return []
  }
}
