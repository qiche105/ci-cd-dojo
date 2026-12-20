import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('新增兩筆不同月份支出並匯出指定月份 CSV 報表', async ({ page }) => {
  await page.goto('/')

  // 新增第一筆支出（2026-11）
  await page.getByLabel('日期').fill('2026-11-15')
  await page.getByLabel('品項').fill('午餐便當')
  await page.getByLabel('金額').fill('120')
  await page.getByRole('button', { name: '新增支出' }).click()

  // 新增第二筆支出（2026-12）
  await page.getByLabel('日期').fill('2026-12-20')
  await page.getByLabel('品項').fill('拿鐵咖啡')
  await page.getByLabel('金額').fill('185')
  await page.getByRole('button', { name: '新增支出' }).click()

  // 選擇 2026-12 月份
  await page.getByLabel('選擇月份').fill('2026-12')
  await expect(page.getByText('2026-12 共 1 筆，小計：NT$ 185')).toBeVisible()

  // 點擊匯出月報表並等待下載事件
  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: '匯出月報表（CSV）' }).click()
  const download = await downloadPromise

  expect(download.suggestedFilename()).toBe('expenses-2026-12.csv')

  const downloadPath = await download.path()
  expect(downloadPath).not.toBeNull()

  const content = (await readFile(downloadPath!, 'utf-8')).replace(/^\uFEFF/, '')
  expect(content).toContain('日期,品項,金額')
  expect(content).toContain('2026-12-20,拿鐵咖啡,185')
  expect(content).toContain('總計,,185')
  expect(content).not.toContain('午餐便當')
})
