import * as React from 'react'
import { cn } from '../../lib/utils'

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        'flex min-h-24 w-full rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-3 text-sm text-zinc-100 shadow-sm outline-none transition focus:border-orange-400/70 focus:ring-2 focus:ring-orange-400/20 placeholder:text-zinc-500',
        className,
      )}
      {...props}
    />
  )
}

