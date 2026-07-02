import { useMemo, useState } from 'react'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '../../components/ui/drawer'
import { Progress } from '../../components/ui/progress'
import { ScrollArea } from '../../components/ui/scroll-area'
import { Separator } from '../../components/ui/separator'
import { formatDateLong, formatDateTime, formatNumber } from '../../lib/utils'
import { getGoalCompletion, getGoalProgress, isGoalCompleted } from '../../lib/goals'
import type { Goal } from '../../types/goals'
import { ProgressDialog } from './ProgressDialog'
import { GoalFormDialog } from './GoalFormDialog'
import { useGoalStore } from '../../store/goals-store'
import { AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../../components/ui/alert-dialog'
import { Trash2Icon, ArchiveIcon, PlusIcon, PencilIcon } from 'lucide-react'
import { useToast } from '../../hooks/use-toast'
import { progressInputSchema, goalInputSchema } from '../../lib/goals'
import { z } from 'zod'

type Props = {
  goal: Goal | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

type GoalFormValues = z.infer<typeof goalInputSchema>
type ProgressValues = z.infer<typeof progressInputSchema>

export function GoalDrawer({ goal, open, onOpenChange }: Props) {
  const { toast } = useToast()
  const addProgress = useGoalStore((state) => state.addProgress)
  const deleteProgress = useGoalStore((state) => state.deleteProgress)
  const updateGoal = useGoalStore((state) => state.updateGoal)
  const deleteGoal = useGoalStore((state) => state.deleteGoal)
  const restoreGoal = useGoalStore((state) => state.restoreGoal)
  const archiveGoal = useGoalStore((state) => state.archiveGoal)
  const unarchiveGoal = useGoalStore((state) => state.unarchiveGoal)

  const [progressOpen, setProgressOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)

  const progress = useMemo(() => (goal ? getGoalProgress(goal) : 0), [goal])
  const completion = useMemo(() => (goal ? getGoalCompletion(goal) : 0), [goal])
  const completed = goal ? isGoalCompleted(goal) : false

  if (!goal) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Goal</DrawerTitle>
            <DrawerDescription>No goal selected.</DrawerDescription>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>
    )
  }

  const history = [...goal.history].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  )

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent>
          <DrawerHeader className="border-b border-white/8">
            <div className="flex items-start justify-between gap-4 pr-10">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <DrawerTitle>{goal.title}</DrawerTitle>
                  {completed ? <Badge>Completed</Badge> : null}
                  {goal.archivedAt ? <Badge variant="secondary">Archived</Badge> : null}
                </div>
                <DrawerDescription>{formatDateLong(goal.createdAt)}</DrawerDescription>
              </div>
              <div className="text-right">
                <p className="text-sm text-zinc-400">Progress</p>
                <p className="text-2xl font-semibold text-zinc-100">{Math.round(completion)}%</p>
              </div>
            </div>
            <div className="space-y-3 pt-4">
              <div className="flex items-baseline justify-between text-sm text-zinc-400">
                <span>
                  {formatNumber(progress)} / {formatNumber(goal.target)} {goal.unit?.trim() || ''}
                </span>
                <span>{completed ? 'Target reached' : 'In progress'}</span>
              </div>
              <div className={completed ? 'goal-complete-glow rounded-full p-0.5' : ''}>
                <Progress value={Math.min(100, completion)} className="h-3" />
              </div>
            </div>
          </DrawerHeader>

          <DrawerBody className="space-y-6">
            <div className="grid gap-2 sm:grid-cols-2">
              <Button onClick={() => setProgressOpen(true)}>
                <PlusIcon className="h-4 w-4" />
                Add Progress
              </Button>
              <Button variant="secondary" onClick={() => setEditOpen(true)}>
                <PencilIcon className="h-4 w-4" />
                Edit Goal
              </Button>
              <Button
                variant="outline"
                onClick={() => (goal.archivedAt ? unarchiveGoal(goal.id) : archiveGoal(goal.id))}
              >
                <ArchiveIcon className="h-4 w-4" />
                {goal.archivedAt ? 'Unarchive' : 'Archive'}
              </Button>
              <Button variant="destructive" onClick={() => setDeleteConfirmOpen(true)}>
                <Trash2Icon className="h-4 w-4" />
                Delete Goal
              </Button>
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-zinc-100">History</h3>
                <p className="text-sm text-zinc-400">{history.length} entries</p>
              </div>
              {history.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-white/10 bg-white/3 p-6 text-center text-sm text-zinc-400">
                  No progress yet. Add your first increment to begin tracking this goal.
                </div>
              ) : (
                <ScrollArea className="max-h-[320px] rounded-3xl border border-white/8 bg-white/3">
                  <div className="space-y-2 p-3">
                    {history.map((record) => (
                      <div
                        key={record.id}
                        className="rounded-2xl border border-white/8 bg-zinc-950/60 p-4 transition hover:border-orange-500/20"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="space-y-1">
                            <p className="text-base font-medium text-zinc-100">+{formatNumber(record.value)}</p>
                            <p className="text-sm text-zinc-400">{formatDateTime(record.createdAt)}</p>
                            {record.note ? (
                              <p className="text-sm text-zinc-300">{record.note}</p>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            className="rounded-full p-2 text-zinc-500 transition hover:bg-white/5 hover:text-zinc-100"
                            aria-label="Delete progress record"
                            onClick={() => {
                              const removed = deleteProgress(goal.id, record.id)
                              if (removed) {
                                toast({
                                  title: 'Progress record deleted',
                                  description: `-${formatNumber(removed.value)} was removed from ${goal.title}.`,
                                })
                              }
                            }}
                          >
                            <Trash2Icon className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>

      <ProgressDialog
        open={progressOpen}
        onOpenChange={setProgressOpen}
        goalTitle={goal.title}
        onSubmit={async (values: ProgressValues) => {
          addProgress(goal.id, values)
          toast({
            title: 'Progress added',
            description: `+${formatNumber(values.value)} updated ${goal.title}.`,
          })
        }}
      />

      <GoalFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        title="Edit Goal"
        description="Update the title, target, or unit."
        submitLabel="Save"
        defaultValues={{
          title: goal.title,
          target: goal.target,
          unit: goal.unit ?? '',
        }}
        onSubmit={async (values: GoalFormValues) => {
          updateGoal(goal.id, values)
          toast({
            title: 'Goal updated',
            description: `${goal.title} has been changed.`,
          })
        }}
      />

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this goal?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove {goal.title} and its history. You can undo this action from the toast.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button variant="ghost" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const removedGoal = deleteGoal(goal.id)
                setDeleteConfirmOpen(false)
                onOpenChange(false)
                if (removedGoal) {
                  toast({
                    title: 'Goal deleted',
                    description: `${removedGoal.title} was removed.`,
                    action: {
                      label: 'Undo',
                      onClick: () => restoreGoal(removedGoal),
                    },
                  })
                }
              }}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
