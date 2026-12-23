import { test, expect } from '@playwright/test'

for (const [width,height] of [[1280,900],[768,1024],[390,844],[320,680]]) {
  test('match width ' + width, async ({page}) => {
    await page.setViewportSize({width,height})
    await page.goto('/match')
    await expect(page.locator('.live')).toHaveText(/LIVE/)
    await expect(page.locator('.delivery').first()).toBeVisible({timeout:10000})
    await page.screenshot({path:'/tmp/krik-' + width + '.png'})
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
  })
}
