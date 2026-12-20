import type { Expense } from './expenses.ts'

export interface MonthlyReportSummary {
  month: string
  expenses: Expense[]
  total: number
}

const MONTH_PATTERN = /^\d{4}-\d{2}$/

export function summarizeMonthlyExpenses(
  expenses: Expense[],
  month: string,
): MonthlyReportSummary {
  if (!MONTH_PATTERN.test(month)) {
    return { month, expenses: [], total: 0 }
  }

  const prefix = `${month}-`
  const filtered = expenses.filter((entry) => entry.date.startsWith(prefix))
  const total = filtered.reduce((sum, entry) => sum + entry.amount, 0)

  return {
    month,
    expenses: filtered,
    total,
  }
}

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

export function buildMonthlyReportCsv(
  expenses: Expense[],
  month: string,
): string {
  const { expenses: monthlyExpenses, total } = summarizeMonthlyExpenses(
    expenses,
    month,
  )

  const lines = [
    '日期,品項,金額',
    ...monthlyExpenses.map(
      (entry) =>
        `${escapeCsvCell(entry.date)},${escapeCsvCell(entry.item)},${entry.amount}`,
    ),
    `總計,,${total}`,
  ]

  return lines.join('\r\n')
}

export function downloadMonthlyReportCsv(
  expenses: Expense[],
  month: string,
): void {
  const csv = buildMonthlyReportCsv(expenses, month)
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = `expenses-${month}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
