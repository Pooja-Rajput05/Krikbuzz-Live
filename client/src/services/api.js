export const demo = '/matches/demo'

export async function api(path, body) {
  const session = JSON.parse(sessionStorage.getItem('session'))
  const headers = {}
  if (session && body && !path.startsWith('/auth')) headers.Authorization = 'Bearer ' + session.token
  if (body) headers['Content-Type'] = 'application/json'
  const response = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET', headers, body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  })
  // The private preview gateway can return its own HTML sign-in page.
  // It cannot invalidate the independent fan account session.
  if ([401, 403].includes(response.status) && response.headers.get('content-type')?.includes('text/html')) {
    const error = new Error('Site access required. Reopen this page and sign in if prompted.')
    error.siteAccess = true
    throw error
  }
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
