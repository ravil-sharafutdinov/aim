import * as React from 'react'
import { cn } from '../../lib/utils'

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
}) {
  const classes = {
    default: 'bg-orange-500/15 text-orange-300 ring-1 ring-inset ring-orange-500/25',
    secondary: 'bg-white/8 text-zinc-200 ring-1 ring-inset ring-white/10',
    destructive: 'bg-red-500/15 text-red-300 ring-1 ring-inset ring-red-500/25',
    outline: 'bg-transparent text-zinc-200 ring-1 ring-inset ring-white/15',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium',
        classes[variant],
        className,
      )}
      {...props}
    />
  )
}

