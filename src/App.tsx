import { useEffect, useState, type FormEvent } from 'react'
import {
  getTodayDateString,
  loadExpenses,
  STORAGE_KEY,
  type Expense,
} from './expenses.ts'
import {
  downloadMonthlyReportCsv,
  summarizeMonthlyExpenses,
} from './monthlyReport.ts'

export default function App() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses())
  const [date, setDate] = useState<string>(() => getTodayDateString())
  const [reportMonth, setReportMonth] = useState<string>(() =>
    getTodayDateString().slice(0, 7),
  )
  const [item, setItem] = useState<string>('')
  const [amount, setAmount] = useState<string>('')
  const [error, setError] = useState<string>('')

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    } catch {
      // 忽略 localStorage 寫入失敗（例如無痕模式或空間不足）
    }
  }, [expenses])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const trimmedItem = item.trim()
    const parsedAmount = Number(amount)

    if (!date) {
      setError('請選擇日期')
      return
    }
    if (!trimmedItem) {
      setError('請輸入品項')
      return
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('請輸入大於 0 的金額')
      return
    }

    const newExpense: Expense = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date,
      item: trimmedItem,
      amount: parsedAmount,
    }

    setExpenses((prev) => [newExpense, ...prev])
    setItem('')
    setAmount('')
    setError('')
  }

  const totalAmount = expenses.reduce((sum, entry) => sum + entry.amount, 0)
  const monthlySummary = summarizeMonthlyExpenses(expenses, reportMonth)
  const isStaging = import.meta.env.VITE_APP_ENV === 'staging'

  const handleExportCsv = () => {
    if (!reportMonth) return
    downloadMonthlyReportCsv(expenses, reportMonth)
  }

  return (
    <main className="container">
      {isStaging && (
        <div role="status" className="env-banner">
          預演環境
        </div>
      )}
      <h1>本地記帳</h1>

      <section aria-labelledby="add-expense-heading" className="card">
        <h2 id="add-expense-heading">新增支出</h2>
        <form onSubmit={handleSubmit} className="expense-form" noValidate>
          <div className="field">
            <label htmlFor="expense-date">日期</label>
            <input
              id="expense-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="expense-item">品項</label>
            <input
              id="expense-item"
              type="text"
              placeholder="例如：午餐、咖啡"
              value={item}
              onChange={(e) => setItem(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="expense-amount">金額</label>
            <input
              id="expense-amount"
              type="number"
              min="1"
              step="1"
              placeholder="例如：120"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          {error && (
            <p role="alert" className="error-message">
              {error}
            </p>
          )}

          <button type="submit">新增支出</button>
        </form>
      </section>

      <section aria-labelledby="monthly-report-heading" className="card">
        <h2 id="monthly-report-heading">匯出月報表（CSV）</h2>
        <div className="report-controls">
          <div className="field">
            <label htmlFor="report-month">選擇月份</label>
            <input
              id="report-month"
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
            />
          </div>
          <p className="report-summary">
            {reportMonth} 共 {monthlySummary.expenses.length} 筆，小計：NT${' '}
            {monthlySummary.total.toLocaleString('zh-TW')}
          </p>
          <button
            type="button"
            className="secondary-button"
            onClick={handleExportCsv}
            disabled={!reportMonth}
            hidden
          >
            匯出月報表（CSV）
          </button>
        </div>
      </section>

      <section aria-labelledby="expense-list-heading" className="card">
        <div className="list-header">
          <h2 id="expense-list-heading">支出清單</h2>
          <p className="total">總計：NT$ {totalAmount.toLocaleString('zh-TW')}</p>
        </div>

        {expenses.length === 0 ? (
          <p className="empty">目前尚無支出紀錄</p>
        ) : (
          <ul className="expense-list">
            {expenses.map((entry) => (
              <li key={entry.id} className="expense-item">
                <span className="expense-date">{entry.date}</span>
                <span className="expense-name">{entry.item}</span>
                <span className="expense-amount">
                  NT$ {entry.amount.toLocaleString('zh-TW')}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
