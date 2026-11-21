import { expect, test } from '@playwright/test'

test('loads the squat setup and exposes analysis controls', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Formeye' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Squat' })).toBeVisible()
  await expect(page.getByText('Side view')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start analysis' })).toBeVisible()
})

test('start, pause, resume, and stop controls update', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start analysis' }).click()
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  await page.getByRole('button', { name: 'Pause' }).click()
  await expect(page.getByRole('button', { name: 'Resume' })).toBeVisible()
  await page.getByRole('button', { name: 'Resume' }).click()
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
  await page.getByRole('button', { name: 'Stop' }).click()
  await expect(page.getByRole('button', { name: 'Start analysis' })).toBeVisible()
})
