import { test, expect } from '@playwright/test'

test('real feed, scorecard, anonymous chat, Q&A failure state and ranks', async ({page}) => {
  await page.goto('/')
  await page.getByText('Open match centre').click()
  const score = page.locator('.score')
  await expect(score).toBeVisible()
  await expect(score).not.toHaveText(await score.innerText(), {timeout:10000})
  await page.getByText('Scorecard',{exact:true}).click()
  await expect(page.getByText('Batting').first()).toBeVisible()
  await page.getByText('Chat',{exact:true}).click()
  await expect(page.getByText(/Sign in to chat/)).toBeVisible()
  await page.getByText('Ask AI').click()
  await expect(page.getByText(/Dictate question|Voice input unavailable/)).toBeVisible()
  await page.getByText('How many sixes?').click()
  await expect(page.getByText('Match Q&A unavailable')).toBeVisible()
  await page.getByText('Ranks',{exact:true}).click()
  await expect(page.getByText('Fan rankings')).toBeVisible()
})
