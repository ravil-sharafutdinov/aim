export type ProgressRecord = {
  id: string
  value: number
  note?: string
  createdAt: string
}

export type Goal = {
  id: string
  title: string
  target: number
  unit?: string
  createdAt: string
  history: ProgressRecord[]
  archivedAt?: string
}

export type SortBy = 'newest' | 'oldest' | 'progress' | 'completion'
export type GoalScope = 'active' | 'archived' | 'all'

export type GoalInput = {
  title: string
  target: number
  unit?: string
}

export type GoalUpdateInput = GoalInput

export type ProgressInput = {
  value: number
  note?: string
}

export type BackupPayload = {
  version: 1
  exportedAt: string
  goals: Goal[]
  settings: {
    autoBackupEnabled: boolean
  }
}

