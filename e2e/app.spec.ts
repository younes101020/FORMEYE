import { expect, test } from '@playwright/test'

test('loads the squat setup and exposes analysis controls', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Formeye' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Squat' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Push-up' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bench Press' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Deadlift' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Overhead Press' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lunge' })).toBeVisible()
  await expect(page.getByText('Side view')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start analysis' })).toBeVisible()
})

test('selecting push-up shows its camera setup guidance', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Push-up' }).click()
  await expect(page.getByText(/shoulders, hips, and ankles visible/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Push-up' })).toHaveAttribute('aria-pressed', 'true')
})

test('selecting bench press shows its limited assessment scope', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Bench Press' }).click()
  await expect(page.getByText(/shoulder, elbow, and wrist visible/)).toBeVisible()
  await expect(page.getByText(/Only arm extension is assessed/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Bench Press' })).toHaveAttribute('aria-pressed', 'true')
})

test('selecting deadlift shows its camera setup and assessment limitations', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Deadlift' }).click()
  await expect(page.getByText(/shoulder, hip, knee, and ankle visible/)).toBeVisible()
  await expect(page.getByText(/Only visible hip\/knee hinge and movement timing/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Deadlift' })).toHaveAttribute('aria-pressed', 'true')
})

test('selecting overhead press shows arm-only setup guidance', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Overhead Press' }).click()
  await expect(page.getByText(/around shoulder height.*shoulder, elbow, and wrist visible/)).toBeVisible()
  await expect(page.getByText(/Only arm extension is assessed/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Overhead Press' })).toHaveAttribute('aria-pressed', 'true')
})

test('selecting lunge shows side-view depth guidance', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Lunge' }).click()
  await expect(page.getByText(/front knee, hip, and ankle visible/)).toBeVisible()
  await expect(page.getByText(/Only side-view knee bend and approximate depth/)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lunge' })).toHaveAttribute('aria-pressed', 'true')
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
