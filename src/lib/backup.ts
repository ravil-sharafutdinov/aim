const DB_NAME = 'goal-tracker-backup'
const STORE_NAME = 'handles'
const KEY = 'primary'

function isSupported() {
  return typeof window !== 'undefined' && 'indexedDB' in window
}

async function openDatabase() {
  if (!isSupported()) return null

  return await new Promise<IDBDatabase | null>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)

    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME)
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function loadBackupHandle() {
  const db = await openDatabase()
  if (!db) return null

  return await new Promise<FileSystemFileHandle | null>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const request = store.get(KEY)

    request.onsuccess = () => resolve((request.result as FileSystemFileHandle | undefined) ?? null)
    request.onerror = () => reject(request.error)
  })
}

export async function saveBackupHandle(handle: FileSystemFileHandle | null) {
  const db = await openDatabase()
  if (!db) return

  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const request = handle ? store.put(handle, KEY) : store.delete(KEY)

    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

export async function writeBackupFile(
  handle: FileSystemFileHandle,
  contents: string,
) {
  const writable = await handle.createWritable()
  await writable.write(contents)
  await writable.close()
}

