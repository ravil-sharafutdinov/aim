import { Card } from '../../components/ui/card'
import { formatNumber } from '../../lib/utils'
import { useMemo } from 'react'
import { getGoalProgress, isGoalCompleted } from '../../lib/goals'
import type { Goal } from '../../types/goals'

type Props = {
  goals: Goal[]
}

export function GoalStats({ goals }: Props) {
  const stats = useMemo(() => {
    const active = goals.filter((goal) => !goal.archivedAt)
    const completed = goals.filter((goal) => isGoalCompleted(goal))
    const progress = goals.reduce((sum, goal) => sum + getGoalProgress(goal), 0)
    const target = goals.reduce((sum, goal) => sum + goal.target, 0)
    const completion = target > 0 ? (progress / target) * 100 : 0

    return {
      total: goals.length,
      active: active.length,
      completed: completed.length,
      completion,
    }
  }, [goals])

  const items = [
    { label: 'Goals', value: formatNumber(stats.total) },
    { label: 'Active', value: formatNumber(stats.active) },
    { label: 'Completed', value: formatNumber(stats.completed) },
    { label: 'Overall', value: `${Math.round(stats.completion)}%` },
  ]

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="p-4">
          <p className="text-sm text-zinc-400">{item.label}</p>
          <p className="mt-2 text-2xl font-semibold text-zinc-50">{item.value}</p>
        </Card>
      ))}
    </div>
  )
}
