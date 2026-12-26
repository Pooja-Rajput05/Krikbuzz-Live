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

for (const width of [320, 390, 1366]) {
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

for (const width of [320, 768, 1366]) {
  test('theme, account controls and match shortcuts at ' + width, async ({page}) => {
    await page.setViewportSize({width, height:800})
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.goto('/')
    await page.getByLabel('Switch to dark theme').click()
    await page.locator('header').getByText('Sign in').click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark')
    await page.getByLabel('Show characters').click()
    await expect(page.locator('#password')).toHaveAttribute('type','text')
    await page.getByLabel('Hide characters').click()
    await expect(page.locator('#password')).toHaveAttribute('type','password')
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.locator('nav').getByText('Features').click()
    await expect(page.locator('#features')).toBeInViewport()
    await page.locator('footer').getByText('Full scorecard').click()
    await expect(page.locator('#views')).toBeInViewport()
    await expect(page.locator('.tabs [aria-pressed=true]')).toHaveText('Scorecard')
    await page.locator('footer').getByText('Fan chat').click()
    await expect(page.locator('.tabs [aria-pressed=true]')).toHaveText('Chat')
    await page.goBack()
    await expect(page.locator('.tabs [aria-pressed=true]')).toHaveText('Scorecard')
  })
}

test('compact ranks keep the scoring guide and navigation accessible', async ({page}) => {
  await page.setViewportSize({width:320,height:740})
  await page.goto('/leaderboard')
  await expect(page.locator('nav a')).toHaveText(['Home','Match','Features','Ranks'])
  await expect(page.getByRole('heading',{name:'How to score'})).toBeVisible()
  await expect(page.getByText('Your game')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
})
