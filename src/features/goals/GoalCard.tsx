import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card } from '../../components/ui/card'
import { Progress } from '../../components/ui/progress'
import { formatNumber } from '../../lib/utils'
import { getGoalCompletion, getGoalProgress, isGoalCompleted } from '../../lib/goals'
import type { Goal } from '../../types/goals'
import { CalendarIcon, ChevronRightIcon } from 'lucide-react'

type Props = {
  goal: Goal
  onOpen: () => void
}

export function GoalCard({ goal, onOpen }: Props) {
  const progress = getGoalProgress(goal)
  const completion = getGoalCompletion(goal)
  const completed = isGoalCompleted(goal)

  return (
    <Card
      className="group cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:border-orange-500/30 hover:bg-white/7"
      onClick={onOpen}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-semibold text-zinc-100">{goal.title}</h3>
            {completed ? <Badge>Completed</Badge> : null}
            {goal.archivedAt ? <Badge variant="secondary">Archived</Badge> : null}
          </div>
          <p className="text-sm text-zinc-400">
            {formatNumber(progress)} / {formatNumber(goal.target)} {goal.unit?.trim() || ''}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="shrink-0 rounded-2xl opacity-80">
          <ChevronRightIcon className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex items-center justify-between text-sm text-zinc-400">
          <span>{formatNumber(completion)}%</span>
          <span className="inline-flex items-center gap-1">
            <CalendarIcon className="h-3.5 w-3.5" />
            {new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(
              new Date(goal.createdAt),
            )}
          </span>
        </div>
        <Progress value={Math.min(100, completion)} className={completed ? 'shadow-[0_0_0_1px_rgba(249,115,22,.2)]' : ''} />
      </div>
    </Card>
  )
}
