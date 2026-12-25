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

test('wicket alerts require opt-in and the worker displays one alert for a repeated sequence', async ({page,context}) => {
  await context.grantPermissions(['notifications'])
  const changes = []
  await page.route('**/api/matches/demo/push', async route => {
    if (route.request().method() === 'GET') return route.fulfill({json:{publicKey:'test'}})
    changes.push(route.request().postDataJSON().enabled !== false)
    await route.fulfill({json:{enabled:changes.at(-1)}})
  })
  await page.addInitScript(() => {
    let subscription
    PushManager.prototype.getSubscription = async () => subscription
    PushManager.prototype.subscribe = async () => {
      subscription = {
        endpoint:'https://fcm.googleapis.com/fcm/send/fixture',
        toJSON(){ return {endpoint:this.endpoint} },
        async unsubscribe(){ subscription = null; return true }
      }
      return subscription
    }
  })
  await page.goto('/signup')
  await page.getByLabel('Display name').fill('Alerts')
  await page.getByLabel('Email').fill('alerts@example.org')
  await page.getByLabel('Password').fill('fixture-pass-222')
  await page.getByRole('button',{name:'Create account'}).click()
  const off = page.getByRole('button',{name:'Wicket alerts off'})
  await expect(off).toBeVisible()
  expect(changes).toEqual([])
  await off.click()
  await page.getByRole('button',{name:'Wicket alerts on'}).click()
  await expect(off).toBeVisible()
  expect(changes).toEqual([true,false])
  const worker = context.serviceWorkers()[0]
  const titles = await worker.evaluate(async () => {
    const data = JSON.stringify({matchId:'demo',seq:12,batter:'Dev',runs:15,wickets:1})
    for (let i=0;i<2;i++) {
      const event = new PushEvent('push',{data})
      let done
      event.waitUntil = promise => { done = promise }
      self.dispatchEvent(event)
      await done
    }
    const alerts = await self.registration.getNotifications()
    alerts.forEach(n=>n.close())
    return alerts.map(n=>n.title)
  })
  expect(titles).toEqual(['Wicket! Dev is out'])
})
