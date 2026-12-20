import { describe, expect, it } from 'vitest'
import type { Expense } from './expenses.ts'
import {
  buildMonthlyReportCsv,
  summarizeMonthlyExpenses,
} from './monthlyReport.ts'

describe('summarizeMonthlyExpenses', () => {
  it('能正確篩選指定月份的支出並加總金額', () => {
    const expenses: Expense[] = [
      { id: '1', date: '2026-12-01', item: '早餐', amount: 85 },
      { id: '2', date: '2026-12-15', item: '捷運月票', amount: 1200 },
      { id: '3', date: '2026-12-20', item: '咖啡, 點心', amount: 165 },
    ]

    const result = summarizeMonthlyExpenses(expenses, '2026-12')

    expect(result.month).toBe('2026-12')
    expect(result.expenses).toHaveLength(3)
    expect(result.total).toBe(1450)

    const csv = buildMonthlyReportCsv(expenses, '2026-12')
    expect(csv).toBe(
      [
        '日期,品項,金額',
        '2026-12-01,早餐,85',
        '2026-12-15,捷運月票,1200',
        '2026-12-20,"咖啡, 點心",165',
        '總計,,1450',
      ].join('\r\n'),
    )
  })

  it('跨月過濾時僅保留目標月份並排除其他月份與年份', () => {
    const expenses: Expense[] = [
      { id: '1', date: '2025-12-20', item: '去年同月支出', amount: 500 },
      { id: '2', date: '2026-11-30', item: '上月晚餐', amount: 280 },
      { id: '3', date: '2026-12-05', item: '本月午餐', amount: 150 },
      { id: '4', date: '2026-12-28', item: '本月書籍', amount: 420 },
      { id: '5', date: '2027-01-01', item: '跨年交通', amount: 300 },
    ]

    const result = summarizeMonthlyExpenses(expenses, '2026-12')

    expect(result.expenses.map((e) => e.id)).toEqual(['3', '4'])
    expect(result.total).toBe(570)
  })

  it('空資料或指定月份無支出時應回傳空陣列與總計 0', () => {
    const emptyResult = summarizeMonthlyExpenses([], '2026-12')
    expect(emptyResult).toEqual({
      month: '2026-12',
      expenses: [],
      total: 0,
    })

    const noMatchExpenses: Expense[] = [
      { id: '1', date: '2026-11-10', item: '便當', amount: 120 },
    ]
    const noMatchResult = summarizeMonthlyExpenses(noMatchExpenses, '2026-12')
    expect(noMatchResult).toEqual({
      month: '2026-12',
      expenses: [],
      total: 0,
    })

    expect(buildMonthlyReportCsv([], '2026-12')).toBe(
      ['日期,品項,金額', '總計,,0'].join('\r\n'),
    )
  })
})
