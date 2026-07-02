import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type {
  Goal,
  GoalInput,
  GoalScope,
  GoalUpdateInput,
  ProgressInput,
  ProgressRecord,
  SortBy,
} from '../types/goals'
import { createId } from '../lib/utils'
import { sanitizeGoalInput, sanitizeProgressInput } from '../lib/goals'

type GoalStoreState = {
  goals: Goal[]
  ui: {
    query: string
    sortBy: SortBy
    scope: GoalScope
  }
  settings: {
    autoBackupEnabled: boolean
  }
  backup: {
    supported: boolean
    handle: FileSystemFileHandle | null
    ready: boolean
  }
  createGoal: (input: GoalInput) => Goal
  updateGoal: (id: string, input: GoalUpdateInput) => void
  deleteGoal: (id: string) => Goal | null
  restoreGoal: (goal: Goal) => void
  addProgress: (goalId: string, input: ProgressInput) => void
  deleteProgress: (goalId: string, recordId: string) => ProgressRecord | null
  archiveGoal: (goalId: string) => void
  unarchiveGoal: (goalId: string) => void
  setQuery: (query: string) => void
  setSortBy: (sortBy: SortBy) => void
  setScope: (scope: GoalScope) => void
  setAutoBackupEnabled: (enabled: boolean) => void
  setBackupHandle: (handle: FileSystemFileHandle | null) => void
  setBackupReady: (ready: boolean) => void
  replaceAll: (payload: {
    goals: Goal[]
    settings?: {
      autoBackupEnabled?: boolean
    }
  }) => void
}

function updateGoalById(goals: Goal[], goalId: string, updater: (goal: Goal) => Goal) {
  return goals.map((goal) => (goal.id === goalId ? updater(goal) : goal))
}

export const useGoalStore = create<GoalStoreState>()(
  persist(
    (set, get) => ({
      goals: [],
      ui: {
        query: '',
        sortBy: 'newest',
        scope: 'active',
      },
      settings: {
        autoBackupEnabled: false,
      },
      backup: {
        supported: typeof window !== 'undefined' && 'showSaveFilePicker' in window,
        handle: null,
        ready: false,
      },
      createGoal: (input) => {
        const goal = {
          id: createId(),
          createdAt: new Date().toISOString(),
          history: [],
          ...sanitizeGoalInput(input),
        }

        set((state) => ({ goals: [goal, ...state.goals] }))
        return goal
      },
      updateGoal: (id, input) => {
        set((state) => ({
          goals: updateGoalById(state.goals, id, (goal) => ({
            ...goal,
            ...sanitizeGoalInput(input),
          })),
        }))
      },
      deleteGoal: (id) => {
        const goal = get().goals.find((entry) => entry.id === id) ?? null
        if (!goal) return null

        set((state) => ({ goals: state.goals.filter((entry) => entry.id !== id) }))
        return goal
      },
      restoreGoal: (goal) => {
        set((state) => ({ goals: [goal, ...state.goals.filter((entry) => entry.id !== goal.id)] }))
      },
      addProgress: (goalId, input) => {
        const record: ProgressRecord = {
          id: createId(),
          createdAt: new Date().toISOString(),
          ...sanitizeProgressInput(input),
        }

        set((state) => ({
          goals: updateGoalById(state.goals, goalId, (goal) => ({
            ...goal,
            history: [record, ...goal.history],
          })),
        }))
      },
      deleteProgress: (goalId, recordId) => {
        let removed: ProgressRecord | null = null

        set((state) => ({
          goals: updateGoalById(state.goals, goalId, (goal) => {
            const nextHistory = goal.history.filter((record) => {
              if (record.id !== recordId) return true
              removed = record
              return false
            })

            return {
              ...goal,
              history: nextHistory,
            }
          }),
        }))

        return removed
      },
      archiveGoal: (goalId) => {
        set((state) => ({
          goals: updateGoalById(state.goals, goalId, (goal) => ({
            ...goal,
            archivedAt: goal.archivedAt ?? new Date().toISOString(),
          })),
        }))
      },
      unarchiveGoal: (goalId) => {
        set((state) => ({
          goals: updateGoalById(state.goals, goalId, (goal) => {
            const nextGoal = { ...goal }
            delete nextGoal.archivedAt
            return nextGoal
          }),
        }))
      },
      setQuery: (query) => set((state) => ({ ui: { ...state.ui, query } })),
      setSortBy: (sortBy) => set((state) => ({ ui: { ...state.ui, sortBy } })),
      setScope: (scope) => set((state) => ({ ui: { ...state.ui, scope } })),
      setAutoBackupEnabled: (enabled) =>
        set((state) => ({ settings: { ...state.settings, autoBackupEnabled: enabled } })),
      setBackupHandle: (handle) => set((state) => ({ backup: { ...state.backup, handle } })),
      setBackupReady: (ready) => set((state) => ({ backup: { ...state.backup, ready } })),
      replaceAll: (payload) =>
        set({
          goals: payload.goals,
          settings: {
            autoBackupEnabled: payload.settings?.autoBackupEnabled ?? false,
          },
        }),
    }),
    {
      name: 'goal-tracker-state',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        goals: state.goals,
        ui: state.ui,
        settings: state.settings,
      }),
      version: 1,
    },
  ),
)

export const selectProgress = (goal: Goal) =>
  goal.history.reduce((total, record) => total + record.value, 0)

export const selectCompletion = (goal: Goal) =>
  (selectProgress(goal) / goal.target) * 100

export const selectPercentLabel = (goal: Goal) => `${Math.round(selectCompletion(goal))}%`

