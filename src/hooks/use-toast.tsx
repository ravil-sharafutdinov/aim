import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../lib/utils'
import { Button } from '../components/ui/button'

type ToastAction = {
  label: string
  onClick: () => void
}

type Toast = {
  id: string
  title: string
  description?: string
  action?: ToastAction
}

type ToastContextValue = {
  toast: (toast: Omit<Toast, 'id'>) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef(new Map<string, number>())

  const removeToast = (id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      window.clearTimeout(timer)
      timers.current.delete(id)
    }
  }

  const api = useMemo<ToastContextValue>(
    () => ({
      toast: (toast) => {
        const id = crypto.randomUUID()
        setToasts((current) => [{ ...toast, id }, ...current].slice(0, 4))
        const timer = window.setTimeout(() => removeToast(id), 4500)
        timers.current.set(id, timer)
      },
    }),
    [],
  )

  useEffect(() => {
    const timerMap = timers.current
    return () => {
      timerMap.forEach((timer) => window.clearTimeout(timer))
      timerMap.clear()
    }
  }, [])

  return (
    <ToastContext.Provider value={api}>
      {children}
      {createPortal(
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex justify-center px-4 sm:bottom-6 sm:justify-end">
          <div className="flex w-full max-w-sm flex-col gap-3">
            {toasts.map((toast) => (
              <div
                key={toast.id}
                className={cn(
                  'pointer-events-auto rounded-2xl border border-white/10 bg-zinc-950/95 p-4 text-sm text-zinc-100 shadow-2xl shadow-black/40 backdrop-blur-xl',
                  'animate-[toast-in_180ms_ease-out]',
                )}
              >
                <div className="space-y-1">
                  <p className="font-semibold">{toast.title}</p>
                  {toast.description ? (
                    <p className="text-zinc-400">{toast.description}</p>
                  ) : null}
                </div>
                {toast.action ? (
                  <Button
                    type="button"
                    variant="ghost"
                    className="mt-3 h-8 rounded-full px-3 text-orange-400 hover:text-orange-300"
                    onClick={() => {
                      toast.action?.onClick()
                      removeToast(toast.id)
                    }}
                  >
                    {toast.action.label}
                  </Button>
                ) : null}
              </div>
            ))}
          </div>
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  )
}

// oxlint-disable-next-line react/only-export-components
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within ToastProvider')
  }

  return context
}
