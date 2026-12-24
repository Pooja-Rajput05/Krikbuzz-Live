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

for (const width of [390, 1366]) {
  test('editorial cover and latest deliveries at ' + width, async ({page}) => {
    await page.setViewportSize({width,height:900})
    await page.goto('/')
    await expect(page.getByText('Open match centre')).toBeInViewport()
    await expect(page.locator('.cover img')).toHaveJSProperty('complete',true)
    expect(await page.locator('.cover img').evaluate(image => image.naturalWidth)).toBeGreaterThan(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.screenshot({ path:'/tmp/cover-' + width + '.png', animations:'disabled' })
    await page.getByText('Latest deliveries').click()
    await expect(page.locator('#latest')).toBeInViewport()
    expect(await page.locator('.delivery').count()).toBeLessThanOrEqual(3)
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect(page.locator('html')).toHaveCSS('scroll-behavior','auto')
  })
}
