import { test, expect } from '@playwright/test'

test('production service worker restores offline card and resumes live', async ({page,context}) => {
  await page.goto('/match')
  await expect(page.locator('.live')).toHaveText(/LIVE/)
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.reload()
  await expect(page.locator('.live')).toHaveText(/LIVE/)
  await context.setOffline(true)
  await page.reload()
  await expect(page.getByText(/Saved scorecard/)).toBeVisible()
  await expect(page.locator('table').first()).toBeVisible()
  await context.setOffline(false)
  await expect(page.locator('.live')).toHaveText(/LIVE/,{timeout:10000})
})
