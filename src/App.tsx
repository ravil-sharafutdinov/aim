import { useEffect, useMemo, useState } from 'react'
import { Badge } from './components/ui/badge'
import { Button } from './components/ui/button'
import { useAutoBackup } from './hooks/use-auto-backup'
import { ToastProvider } from './hooks/use-toast'
import { useGoalStore } from './store/goals-store'
import { GoalsPage } from './pages/GoalsPage'
import { SettingsPage } from './pages/SettingsPage'
import { BellIcon, TargetIcon } from 'lucide-react'
import { createExportPayload } from './lib/goals'

type View = 'goals' | 'settings'

function AppShell() {
  useAutoBackup()
  const goals = useGoalStore((state) => state.goals)
  const settings = useGoalStore((state) => state.settings)
  const [view, setView] = useState<View>('goals')

  useEffect(() => {
    document.documentElement.classList.add('dark')
  }, [])

  const summary = useMemo(() => createExportPayload(goals, settings.autoBackupEnabled), [goals, settings.autoBackupEnabled])

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(249,115,22,0.18),_transparent_32%),linear-gradient(180deg,_#0a0a0b_0%,_#111113_45%,_#09090b_100%)] text-zinc-100">
      <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 pb-10 pt-5 sm:px-6 lg:px-8">
        <header className="rounded-[2rem] border border-white/8 bg-white/4 p-5 shadow-[0_20px_60px_-40px_rgba(0,0,0,0.85)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-300">
                <TargetIcon className="h-3.5 w-3.5" />
                Long-term goal tracker
              </div>
              <div>
                <h1 className="text-3xl font-semibold tracking-tight text-zinc-50 sm:text-4xl">
                  Goal Tracker
                </h1>
                <p className="mt-2 text-sm text-zinc-400">Track your long-term goals.</p>
              </div>
            </div>
            <Button variant="secondary" size="icon" className="rounded-2xl" onClick={() => setView('settings')}>
              <BellIcon className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-5 flex gap-2">
            <Button
              variant={view === 'goals' ? 'default' : 'outline'}
              onClick={() => setView('goals')}
              className="rounded-full"
            >
              Goals
            </Button>
            <Button
              variant={view === 'settings' ? 'default' : 'outline'}
              onClick={() => setView('settings')}
              className="rounded-full"
            >
              Settings
            </Button>
            <div className="ml-auto hidden items-center gap-2 sm:flex">
              <Badge variant="secondary">{summary.goals.length} goals</Badge>
              <Badge variant="secondary">{settings.autoBackupEnabled ? 'Auto backup on' : 'Auto backup off'}</Badge>
            </div>
          </div>
        </header>

        <section className="flex-1">
          {view === 'goals' ? (
            <GoalsPage onSettings={() => setView('settings')} />
          ) : (
            <SettingsPage onBack={() => setView('goals')} />
          )}
        </section>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppShell />
    </ToastProvider>
  )
}

