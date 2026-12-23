let connection
function open() {
  connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('krikbuzz', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('scores')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  return connection
}

export async function saveScore(match) {
  const db = await open()
  const tx = db.transaction('scores', 'readwrite')
  tx.objectStore('scores').put({ match, saved: Date.now() }, 'demo')
  return new Promise((resolve, reject) => {
    tx.oncomplete = resolve
    tx.onabort = () => reject(tx.error)
  })
}

export async function readScore() {
  const db = await open()
  return new Promise((resolve, reject) => {
    const request = db.transaction('scores').objectStore('scores').get('demo')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
