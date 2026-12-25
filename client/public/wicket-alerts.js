self.addEventListener('push', event => {
  const ball = event.data?.json()
  if (ball?.matchId !== 'demo' || !Number.isSafeInteger(ball.seq)) return
  event.waitUntil(self.registration.showNotification('Wicket! ' + ball.batter + ' is out', {
    body: 'Score ' + ball.runs + '/' + ball.wickets + ' · Open match centre',
    icon: '/icons/icon-192.png', tag: 'demo-wicket-' + ball.seq
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type:'window', includeUncontrolled:true })
    const match = windows.find(client => new URL(client.url).pathname === '/match')
    return match ? match.focus() : self.clients.openWindow('/match')
  })())
})
