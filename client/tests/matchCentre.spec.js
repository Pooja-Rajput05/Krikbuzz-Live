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

test('voice transcript stays editable and failed requests are not spoken as answers',async ({page}) => {
  await page.addInitScript(() => {
    window.SpeechRecognition = class {
      start() {
        this.onresult({results:[[{transcript:'How many sixes?'}]]})
        this.onend()
      }
      abort() {}
    }
  })
  await page.goto('/match')
  await page.getByText('Ask AI').click()
  await page.getByText('Dictate question').click()
  const input = page.getByLabel('Match question')
  await expect(input).toHaveValue('How many sixes?')
  await input.fill('How many fours?')
  await page.getByLabel('Ask question').click()
  await expect(page.getByText('Match Q&A unavailable')).toBeVisible()
  await expect(page.getByText('Read answer')).toHaveCount(0)
  await expect(input).toHaveValue('How many fours?')
})

test('commentary arriving before history survives the initial load', async ({page}) => {
  const ready = Promise.withResolvers()
  const history = Promise.withResolvers()
  await page.routeWebSocket('**/ws?**', socket => ready.resolve(socket))
  await page.route('**/balls?since=*', async route => {
    const response = await route.fetch()
    const { balls } = await response.json()
    const last = balls.at(-1)
    if (!last) return route.fulfill({response})
    const socket = await ready.promise
    socket.send(JSON.stringify({ type:'commentary', seq:last.seq, commentary:'Early commentary line.' }))
    await history.promise
    await route.fulfill({response})
  })
  await page.addInitScript(() => {
    const Native = window.WebSocket
    window.WebSocket = class extends Native {
      constructor(...args) {
        super(...args)
        this.addEventListener('message', () => { window.receivedEvent = true })
      }
    }
  })
  await page.goto('/match')
  try { await page.waitForFunction(() => window.receivedEvent, null, {timeout:5000}) }
  finally { history.resolve() }
  await expect(page.getByText('Early commentary line.')).toBeVisible()
  await page.getByRole('button',{name:'Commentary',exact:true}).click()
  await expect(page.locator('.commentary')).toHaveText(/Early commentary line/)
  await expect(page.locator('.commentary')).toBeVisible()
})

test('keyboard navigation exposes the selected match view and named controls', async ({page}) => {
  await page.goto('/match')
  const views = page.getByRole('group', {name:'Match views'})
  const feed = views.getByRole('button', {name:'Feed'})
  await expect(feed).toHaveAttribute('aria-pressed', 'true')
  await feed.focus()
  for (const name of ['Scorecard','Chat','Ask AI']) {
    await page.keyboard.press('Tab')
    const button = views.getByRole('button', {name})
    await expect(button).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed','true')
    await expect(feed).toHaveAttribute('aria-pressed','false')
  }
  await expect(page.getByRole('textbox',{name:'Match question'})).toBeVisible()
  await expect(page.locator('.score')).toHaveAttribute('aria-live','polite')
})

test('gateway sign-in preserves the fan session and lets the page reopen', async ({page}) => {
  await page.goto('/login')
  await page.evaluate(() => sessionStorage.setItem('session', JSON.stringify({token:'test',user:{name:'Fan'}})))
  await page.route('**/api/matches', route => route.fulfill({status:401,contentType:'text/html',body:'Sign in required'}))
  await page.goto('/match?view=chat')
  await expect(page.getByRole('alert')).toContainText('Site access required')
  await expect(page.getByText('Loading match…')).toHaveCount(0)
  await expect(page.getByLabel('Sign out')).toBeVisible()
  await page.unroute('**/api/matches')
  await page.getByRole('link',{name:'Reopen'}).click()
  await expect(page.getByLabel('Fan messages')).toBeVisible()
})

test('a runs chart bar opens the selected over and returns to live play', async ({page}) => {
  await page.setViewportSize({width:320,height:740})
  await page.goto('/')
  await page.locator('.overChart a').first().click()
  await expect(page.locator('.overBalls .chip').first()).toBeVisible()
  await expect(page.getByLabel('Review an over')).toHaveValue('1-1')
  await page.getByRole('button',{name:'Wickets',exact:true}).click()
  await expect(page.getByRole('button',{name:'Wickets',exact:true})).toHaveAttribute('aria-pressed','true')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByRole('button',{name:'Back to live'}).click()
  await expect(page.getByLabel('Review an over')).toHaveValue('')
  await expect(page.locator('.delivery').first()).toBeVisible()
})
