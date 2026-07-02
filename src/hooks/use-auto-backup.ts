import { useEffect, useMemo, useRef } from 'react'
import { useGoalStore } from '../store/goals-store'
import { createExportPayload } from '../lib/goals'
import { loadBackupHandle, saveBackupHandle, writeBackupFile } from '../lib/backup'

export function useAutoBackup() {
  const goals = useGoalStore((state) => state.goals)
  const enabled = useGoalStore((state) => state.settings.autoBackupEnabled)
  const backup = useGoalStore((state) => state.backup)
  const setBackupHandle = useGoalStore((state) => state.setBackupHandle)
  const setBackupReady = useGoalStore((state) => state.setBackupReady)
  const hasLoadedHandle = useRef(false)

  useEffect(() => {
    let cancelled = false

    async function hydrateHandle() {
      if (hasLoadedHandle.current) return
      hasLoadedHandle.current = true

      const handle = await loadBackupHandle()
      if (cancelled) return

      setBackupHandle(handle)
      setBackupReady(true)
    }

    hydrateHandle().catch(() => {
      setBackupReady(true)
    })

    return () => {
      cancelled = true
    }
  }, [setBackupHandle, setBackupReady])

  const serialized = useMemo(
    () => JSON.stringify(createExportPayload(goals, enabled)),
    [goals, enabled],
  )

  useEffect(() => {
    let cancelled = false

    async function syncBackup() {
      if (!enabled || !backup.handle || !backup.ready) return
      await writeBackupFile(backup.handle, serialized)
    }

    const id = window.setTimeout(() => {
      syncBackup().catch(() => {
        if (!cancelled) {
          // Best effort backup only.
        }
      })
    }, 300)

    return () => {
      cancelled = true
      window.clearTimeout(id)
    }
  }, [backup.handle, backup.ready, enabled, serialized])

  return {
    supported: backup.supported,
    ready: backup.ready,
    handle: backup.handle,
    setBackupHandle: async (handle: FileSystemFileHandle | null) => {
      setBackupHandle(handle)
      await saveBackupHandle(handle)
    },
  }
}

