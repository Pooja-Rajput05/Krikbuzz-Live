const windowMs = 10_000
const recent = new Map()

export function chatRateLimiter(req, res, next) {
  const id = req.user.id
  const now = Math.floor(performance.now())
  const times = (recent.get(id) ?? []).filter(time => time > now - windowMs)
  if (times.length >= 5) {
    const seconds = Math.ceil((windowMs - (now - times[0])) / 1000)
    return res.set('Retry-After', String(seconds)).status(429).json({
      error: 'Chat is limited to five messages per ten seconds.'
    })
  }
  times.push(now)
  recent.set(id, times)
  next()
}

setInterval(() => {
  const cutoff = Math.floor(performance.now()) - windowMs
  for (const [id, times] of recent) {
    if (times.at(-1) <= cutoff) recent.delete(id)
  }
}, windowMs).unref()
