import { cn } from '../../lib/utils'

export function Progress({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  return (
    <div className={cn('h-2.5 overflow-hidden rounded-full bg-white/8', className)}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-orange-500 via-orange-400 to-amber-300 transition-[width] duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

