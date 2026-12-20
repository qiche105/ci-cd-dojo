import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.tsx'
import { STORAGE_KEY } from './expenses.ts'

describe('本地記帳 App', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllEnvs()
  })

  it('初始狀態無紀錄時應顯示空清單提示', () => {
    render(<App />)
    expect(screen.getByText('目前尚無支出紀錄')).toBeInTheDocument()
    expect(screen.getByText('總計：NT$ 0')).toBeInTheDocument()
  })

  it('可以新增一筆支出並顯示於支出清單且寫入 localStorage', async () => {
    const user = userEvent.setup()
    render(<App />)

    const dateInput = screen.getByLabelText('日期')
    const itemInput = screen.getByLabelText('品項')
    const amountInput = screen.getByLabelText('金額')

    await user.clear(dateInput)
    await user.type(dateInput, '2026-12-20')
    await user.type(itemInput, '拿鐵咖啡')
    await user.type(amountInput, '125')
    await user.click(screen.getByRole('button', { name: '新增支出' }))

    expect(screen.getByText('2026-12-20')).toBeInTheDocument()
    expect(screen.getByText('拿鐵咖啡')).toBeInTheDocument()
    expect(screen.getByText('NT$ 125')).toBeInTheDocument()
    expect(screen.getByText('總計：NT$ 125')).toBeInTheDocument()

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
    expect(saved).toHaveLength(1)
    expect(saved[0]).toMatchObject({
      date: '2026-12-20',
      item: '拿鐵咖啡',
      amount: 125,
    })
  })

  it('未填寫品項時應顯示錯誤訊息', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.type(screen.getByLabelText('金額'), '100')
    await user.click(screen.getByRole('button', { name: '新增支出' }))

    expect(screen.getByRole('alert')).toHaveTextContent('請輸入品項')
  })

  it('當 VITE_APP_ENV 為 staging 時應顯示預演環境橫幅', () => {
    vi.stubEnv('VITE_APP_ENV', 'staging')
    render(<App />)

    expect(screen.getByRole('status')).toHaveTextContent('預演環境')
  })

  it('當 VITE_APP_ENV 為 production 時應隱藏預演環境橫幅', () => {
    vi.stubEnv('VITE_APP_ENV', 'production')
    render(<App />)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
