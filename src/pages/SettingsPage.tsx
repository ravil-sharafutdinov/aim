import { useRef, useState } from 'react'
import { Button } from '../components/ui/button'
import { Card } from '../components/ui/card'
import { Switch } from '../components/ui/switch'
import { Separator } from '../components/ui/separator'
import { useGoalStore } from '../store/goals-store'
import { useToast } from '../hooks/use-toast'
import { createExportPayload, parseImportedPayload } from '../lib/goals'
import { saveBackupHandle } from '../lib/backup'
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../components/ui/alert-dialog'
import { Badge } from '../components/ui/badge'
import { formatNumber } from '../lib/utils'
import type { Goal } from '../types/goals'

type Props = {
  onBack: () => void
}

export function SettingsPage({ onBack }: Props) {
  const goals = useGoalStore((state) => state.goals)
  const settings = useGoalStore((state) => state.settings)
  const backup = useGoalStore((state) => state.backup)
  const setAutoBackupEnabled = useGoalStore((state) => state.setAutoBackupEnabled)
  const setBackupHandle = useGoalStore((state) => state.setBackupHandle)
  const replaceAll = useGoalStore((state) => state.replaceAll)
  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [pendingImport, setPendingImport] = useState<{
    goals: Goal[]
    settings: {
      autoBackupEnabled: boolean
    }
  } | null>(null)
  const [confirmImportOpen, setConfirmImportOpen] = useState(false)

  async function exportData() {
    const payload = createExportPayload(goals, settings.autoBackupEnabled)
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `goal-tracker-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
    toast({
      title: 'Export downloaded',
      description: 'Your backup file has been generated.',
    })
  }

  function promptImport() {
    fileInputRef.current?.click()
  }

  async function onImportFile(file: File) {
    const json = JSON.parse(await file.text()) as unknown
    const parsed = parseImportedPayload(json)
    setPendingImport(parsed)
    setConfirmImportOpen(true)
  }

  async function chooseBackupFile() {
    if (!backup.supported) return

    const filePickerWindow = window as Window & {
      showSaveFilePicker?: (options: any) => Promise<FileSystemFileHandle>
    }

    if (!filePickerWindow.showSaveFilePicker) return

    const handle = await filePickerWindow.showSaveFilePicker({
      suggestedName: 'goal-tracker-backup.json',
      types: [
        {
          description: 'JSON file',
          accept: {
            'application/json': ['.json'],
          },
        },
      ],
    })

    setBackupHandle(handle)
    await saveBackupHandle(handle)
    toast({
      title: 'Backup location saved',
      description: 'Automatic export will write to this file.',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-400">Settings</p>
          <h1 className="text-2xl font-semibold text-zinc-100">Backup and data</h1>
        </div>
        <Button variant="ghost" onClick={onBack}>
          Back
        </Button>
      </div>

      <Card className="space-y-5 p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-zinc-100">Automatic backup</p>
              <p className="text-sm text-zinc-400">
                Write every change to a selected file when the browser supports it.
              </p>
            </div>
            <Switch checked={settings.autoBackupEnabled} onCheckedChange={setAutoBackupEnabled} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={backup.supported ? 'default' : 'secondary'}>
              {backup.supported ? 'Supported' : 'Fallback mode'}
            </Badge>
            {backup.handle ? <Badge variant="secondary">Backup file selected</Badge> : null}
            {backup.ready ? null : <Badge variant="outline">Loading</Badge>}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={chooseBackupFile} disabled={!backup.supported}>
            Choose backup file
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              setBackupHandle(null)
              await saveBackupHandle(null)
            }}
          >
            Clear file
          </Button>
        </div>
      </Card>

      <Card className="space-y-5 p-5">
        <div className="space-y-2">
          <p className="font-medium text-zinc-100">Data transfer</p>
          <p className="text-sm text-zinc-400">
            Export a JSON backup or import one from another device. Current goals: {formatNumber(goals.length)}.
          </p>
        </div>

        <Separator />

        <div className="flex flex-wrap gap-3">
          <Button onClick={exportData}>Export data</Button>
          <Button variant="secondary" onClick={promptImport}>
            Import data
          </Button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={async (event) => {
            const file = event.target.files?.[0]
            if (file) {
              try {
                await onImportFile(file)
              } catch {
                toast({
                  title: 'Import failed',
                  description: 'The file could not be parsed as valid goal data.',
                })
              }
            }
            event.currentTarget.value = ''
          }}
        />
      </Card>

      <AlertDialog open={confirmImportOpen} onOpenChange={setConfirmImportOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Replace current data?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace your current goals with the imported backup.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="ghost" onClick={() => setConfirmImportOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!pendingImport) return
                replaceAll(pendingImport)
                setConfirmImportOpen(false)
                toast({
                  title: 'Import complete',
                  description: 'Your current data has been replaced.',
                })
              }}
            >
              Replace
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
