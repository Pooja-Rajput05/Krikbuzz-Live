import { test, expect } from '@playwright/test'

test('register, persist session, log out and sign back in', async ({page}) => {
  await page.goto('/signup')
  await page.getByLabel('Display name').fill('Fan')
  const credentials = async () => {
    await page.getByLabel('Email').fill('fan@example.org')
    await page.getByLabel('Password').fill('test-pass-965')
  }
  await credentials()
  await page.getByRole('button',{name:'Create account'}).click()
  await expect(page.locator('.live')).toHaveText(/LIVE/)
  await page.reload()
  await page.getByLabel('Sign out').click()
  await page.getByRole('link',{name:'Sign in',exact:true}).click()
  await credentials()
  await page.getByRole('button',{name:'Sign in'}).click()
  await expect(page.getByLabel('Sign out')).toBeVisible()
  await expect(page.getByText('Simulate ball')).toHaveCount(0)
  await expect(page.locator('.choices button').first()).toBeEnabled()
  await page.locator('.choices button').first().click()
  await expect(page.getByText(/Submitted|Locked/)).toBeVisible()
})
