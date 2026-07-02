import { useDeferredValue, useMemo, useState } from 'react'
import { PlusIcon } from 'lucide-react'
import { Button } from '../components/ui/button'
import { GoalCard } from '../features/goals/GoalCard'
import { GoalStats } from '../features/goals/GoalStats'
import { GoalFormDialog } from '../features/goals/GoalFormDialog'
import { GoalDrawer } from '../features/goals/GoalDrawer'
import { useGoalStore } from '../store/goals-store'
import { useToast } from '../hooks/use-toast'
import { goalInputSchema } from '../lib/goals'
import type { Goal } from '../types/goals'
import { z } from 'zod'
type GoalFormValues = z.infer<typeof goalInputSchema>

export function GoalsPage() {
  const goals = useGoalStore((state) => state.goals)
  const query = useGoalStore((state) => state.ui.query)
  const sortBy = useGoalStore((state) => state.ui.sortBy)
  const scope = useGoalStore((state) => state.ui.scope)
  const createGoal = useGoalStore((state) => state.createGoal)
  const { toast } = useToast()

  const [createOpen, setCreateOpen] = useState(false)
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null)
  const deferredQuery = useDeferredValue(query)

  const selectedGoal = useMemo(
    () => goals.find((goal) => goal.id === selectedGoalId) ?? null,
    [goals, selectedGoalId],
  )

  const filteredGoals = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase()

    return [...goals]
      .filter((goal) => {
        if (scope === 'active' && goal.archivedAt) return false
        if (scope === 'archived' && !goal.archivedAt) return false
        if (!normalizedQuery) return true
        const text = `${goal.title} ${goal.unit ?? ''}`.toLowerCase()
        return text.includes(normalizedQuery)
      })
      .sort((left, right) => {
        switch (sortBy) {
          case 'oldest':
            return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime()
          case 'progress':
            return getProgress(right) - getProgress(left)
          case 'completion':
            return getCompletion(right) - getCompletion(left)
          case 'newest':
          default:
            return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
        }
      })
  }, [deferredQuery, goals, scope, sortBy])

  const emptyState = goals.length === 0
  const noResults = goals.length > 0 && filteredGoals.length === 0

  function getProgress(goal: Goal) {
    return goal.history.reduce((sum, record) => sum + record.value, 0)
  }

  function getCompletion(goal: Goal) {
    return (getProgress(goal) / goal.target) * 100
  }

  async function handleCreate(values: GoalFormValues) {
    const goal = createGoal(values)
    setSelectedGoalId(goal.id)
    toast({
      title: 'Goal created',
      description: `${goal.title} is ready to track.`,
    })
  }

  return (
    <div className="space-y-6">
      <GoalStats goals={goals} />

      {emptyState ? (
        <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/3 p-8 text-center">
          <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[1.75rem] border border-white/10 bg-gradient-to-br from-orange-500/15 to-transparent">
            <div className="h-10 w-10 rounded-full bg-orange-500/20" />
          </div>
          <h2 className="text-xl font-semibold text-zinc-100">No goals yet</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Create a long-term goal, then add progress whenever you make a little more headway.
          </p>
          <Button className="mt-6" onClick={() => setCreateOpen(true)}>
            <PlusIcon className="h-4 w-4" />
            Create Goal
          </Button>
        </div>
      ) : noResults ? (
        <div className="rounded-[2rem] border border-dashed border-white/10 bg-white/3 p-8 text-center text-sm text-zinc-400">
          No goals match your search.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} onOpen={() => setSelectedGoalId(goal.id)} />
          ))}
        </div>
      )}

      <Button
        className="fixed bottom-5 right-5 z-40 h-14 w-14 rounded-full shadow-2xl shadow-orange-500/30 sm:bottom-6 sm:right-6"
        onClick={() => setCreateOpen(true)}
        aria-label="Create Goal"
      >
        <PlusIcon className="h-5 w-5" />
      </Button>

      <GoalFormDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create Goal"
        description="Start a new long-term goal with a numeric target."
        submitLabel="Create"
        onSubmit={handleCreate}
      />

      <GoalDrawer goal={selectedGoal} open={Boolean(selectedGoal)} onOpenChange={(open) => !open && setSelectedGoalId(null)} />
    </div>
  )
}
