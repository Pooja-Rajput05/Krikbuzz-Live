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
})
