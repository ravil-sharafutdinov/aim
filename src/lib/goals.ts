import { z } from 'zod'
import type { BackupPayload, Goal, GoalInput, ProgressInput } from '../types/goals'
import { clamp } from './utils'

export const goalInputSchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  target: z.number().finite().positive('Target must be greater than 0'),
  unit: z
    .string()
    .trim()
    .max(24, 'Unit is too long')
    .optional()
    .or(z.literal('')),
})

export const progressInputSchema = z.object({
  value: z.number().finite().positive('Amount must be greater than 0'),
  note: z.string().trim().max(120, 'Note is too long').optional().or(z.literal('')),
})

const progressRecordSchema = z.object({
  id: z.string().min(1),
  value: z.number().finite().positive(),
  note: z.string().trim().max(120).optional(),
  createdAt: z.string().min(1),
})

const goalSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1),
  target: z.number().finite().positive(),
  unit: z.string().trim().max(24).optional(),
  createdAt: z.string().min(1),
  history: z.array(progressRecordSchema),
  archivedAt: z.string().min(1).optional(),
})

export const backupPayloadSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string().min(1),
  goals: z.array(goalSchema),
  settings: z.object({
    autoBackupEnabled: z.boolean(),
  }),
})

export function sanitizeGoalInput(input: GoalInput) {
  return {
    title: input.title.trim(),
    target: input.target,
    unit: input.unit?.trim() || undefined,
  }
}

export function sanitizeProgressInput(input: ProgressInput) {
  return {
    value: input.value,
    note: input.note?.trim() || undefined,
  }
}

export function getGoalProgress(goal: Goal) {
  return goal.history.reduce((sum, record) => sum + record.value, 0)
}

export function getGoalCompletion(goal: Goal) {
  return (getGoalProgress(goal) / goal.target) * 100
}

export function getGoalProgressBarValue(goal: Goal) {
  return clamp(getGoalCompletion(goal), 0, 100)
}

export function isGoalCompleted(goal: Goal) {
  return getGoalProgress(goal) >= goal.target
}

export function createExportPayload(goals: Goal[], autoBackupEnabled: boolean): BackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    goals,
    settings: {
      autoBackupEnabled,
    },
  }
}

export function parseImportedPayload(value: unknown) {
  if (Array.isArray(value)) {
    const goals = z.array(goalSchema).parse(value)
    return {
      goals,
      settings: {
        autoBackupEnabled: false,
      },
    }
  }

  const parsed = backupPayloadSchema.parse(value)
  return {
    goals: parsed.goals,
    settings: parsed.settings,
  }
}
