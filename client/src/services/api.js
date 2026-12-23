export const demo = '/matches/demo'

export async function api(path, body) {
  const session = JSON.parse(sessionStorage.getItem('session'))
  const headers = {}
  if (session) headers.Authorization = 'Bearer ' + session.token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET', headers, body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    if (response.status === 401 && session && !path.startsWith('/auth')) {
      window.dispatchEvent(new Event('session-expired'))
    }
    const error = new Error(data?.error || 'Service unavailable. Please retry.')
    error.retry = Number(response.headers.get('Retry-After'))
    throw error
  }
  return data
}
