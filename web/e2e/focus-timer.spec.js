import { test, expect, mockApi } from './fixtures'

const START = new Date('2026-10-12T09:30:00')

async function openFocus(page) {
  await page.clock.install({ time: START })
  await mockApi(page, { loggedIn: true })
  await page.goto('/focus')
  await expect(page.getByRole('heading', { name: 'Focus Sessions' })).toBeVisible()
}

function timerDisplay(page) {
  return page.locator('.timer-display')
}

function startPauseButton(page) {
  return page.locator('.timer-controls').getByRole('button').first()
}

test('stays on wall-clock time when intervals are throttled', async ({ page, errors }) => {
  await openFocus(page)
  await expect(timerDisplay(page)).toHaveText('25:00')

  await startPauseButton(page).click()
  await expect(startPauseButton(page)).toContainText('Pause')

  await page.clock.fastForward('06:00')
  await expect(timerDisplay(page)).toHaveText('19:00')
  expect(errors).toEqual([])
})

test('updates at once on visibilitychange even if no timer callback ran', async ({ page, errors }) => {
  await openFocus(page)
  await startPauseButton(page).click()

  await page.clock.setSystemTime(new Date(START.getTime() + 10 * 60 * 1000))
  await expect(timerDisplay(page)).toHaveText('25:00')

  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(timerDisplay(page)).toHaveText('15:00')
  expect(errors).toEqual([])
})

test('pause keeps seconds left, resume sets a new end time, skip and reset still work', async ({ page, errors }) => {
  await openFocus(page)
  await startPauseButton(page).click()

  await page.clock.runFor('02:00')
  await expect(timerDisplay(page)).toHaveText('23:00')

  await startPauseButton(page).click()
  await page.clock.runFor('10:00')
  await expect(timerDisplay(page)).toHaveText('23:00')

  await startPauseButton(page).click()
  await page.clock.runFor('00:03')
  await expect(timerDisplay(page)).toHaveText('22:57')

  await startPauseButton(page).click()
  await page.locator('.timer-controls button').filter({ hasText: 'Skip' }).click()
  await expect(page.getByRole('heading', { name: 'Take a break' })).toBeVisible()
  await expect(timerDisplay(page)).toHaveText('05:00')
  await page.clock.runFor('02:00')
  await expect(timerDisplay(page)).toHaveText('05:00')

  await startPauseButton(page).click()
  await page.clock.runFor('00:02')
  await expect(timerDisplay(page)).toHaveText('04:58')

  await page.locator('.timer-controls button').filter({ hasText: 'Reset' }).click()
  await expect(page.getByRole('heading', { name: 'Time to focus' })).toBeVisible()
  await expect(page.locator('.pill', { hasText: 'Round' })).toHaveText('Round 1 of 4')
  await expect(timerDisplay(page)).toHaveText('25:00')
  await page.clock.runFor('01:00')
  await expect(timerDisplay(page)).toHaveText('25:00')
  expect(errors).toEqual([])
})

test('records a work session that ended while the laptop slept and starts a full break on wake', async ({ page, errors }) => {
  await openFocus(page)
  await startPauseButton(page).click()

  await page.clock.setSystemTime(new Date(START.getTime() + 26 * 60 * 1000))
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))

  await expect(page.getByRole('heading', { name: 'Take a break' })).toBeVisible()
  await expect(timerDisplay(page)).toHaveText('05:00')
  await expect(page.locator('.stat-tile', { hasText: 'Sessions' }).locator('h3')).toHaveText('1')
  await expect(page.locator('.stat-tile', { hasText: 'Focused' }).locator('h3')).toHaveText('25m')
  await expect(page.locator('.session-log li')).toHaveCount(1)

  await page.clock.runFor('01:00')
  await expect(timerDisplay(page)).toHaveText('04:00')
  expect(errors).toEqual([])
})

test('completes a running session at the exact boundary without double logging', async ({ page, errors }) => {
  await openFocus(page)
  await startPauseButton(page).click()

  await page.clock.runFor('25:00')
  await expect(page.getByRole('heading', { name: 'Take a break' })).toBeVisible()
  await expect(timerDisplay(page)).toHaveText('05:00')

  await page.clock.runFor('01:00')
  await expect(timerDisplay(page)).toHaveText('04:00')
  await expect(page.locator('.stat-tile', { hasText: 'Sessions' }).locator('h3')).toHaveText('1')
  await expect(page.locator('.session-log li')).toHaveCount(1)
  expect(errors).toEqual([])
})
