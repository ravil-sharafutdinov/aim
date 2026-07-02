import * as React from 'react'
import { cn } from '../../lib/utils'

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        'flex h-11 w-full rounded-2xl border border-white/10 bg-zinc-950/70 px-4 text-sm text-zinc-100 shadow-sm outline-none transition focus:border-orange-400/70 focus:ring-2 focus:ring-orange-400/20 placeholder:text-zinc-500',
        className,
      )}
      {...props}
    />
  )
}

