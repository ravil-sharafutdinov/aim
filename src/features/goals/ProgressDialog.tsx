import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '../../components/ui/dialog'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Label } from '../../components/ui/label'
import { Textarea } from '../../components/ui/textarea'
import { progressInputSchema } from '../../lib/goals'
import { cn } from '../../lib/utils'

type ProgressValues = z.infer<typeof progressInputSchema>

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  goalTitle: string
  onSubmit: (values: ProgressValues) => Promise<void> | void
}

export function ProgressDialog({ open, onOpenChange, goalTitle, onSubmit }: Props) {
  const form = useForm<ProgressValues>({
    resolver: zodResolver(progressInputSchema),
    defaultValues: {
      value: 0,
      note: '',
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset({ value: 0, note: '' })
  }, [form, open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="space-y-2">
          <DialogTitle>Add Progress</DialogTitle>
          <DialogDescription>Update {goalTitle} with a numeric increment.</DialogDescription>
        </div>

        <form
          className="mt-6 space-y-4"
          onSubmit={form.handleSubmit(async (values) => {
            await onSubmit(values)
            onOpenChange(false)
            form.reset()
          })}
        >
          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              min={0}
              step="any"
              placeholder="+20"
              {...form.register('value', { valueAsNumber: true })}
            />
            {form.formState.errors.value ? (
              <p className="text-sm text-red-300">{form.formState.errors.value.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Textarea id="note" placeholder="Morning session" {...form.register('note')} />
            {form.formState.errors.note ? (
              <p className="text-sm text-red-300">{form.formState.errors.note.message}</p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className={cn('min-w-28')}>
              Save
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

