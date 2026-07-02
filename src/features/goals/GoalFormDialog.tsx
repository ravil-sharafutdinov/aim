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
import { goalInputSchema } from '../../lib/goals'
import { cn } from '../../lib/utils'

type GoalFormValues = z.infer<typeof goalInputSchema>

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  submitLabel: string
  defaultValues?: Partial<GoalFormValues>
  onSubmit: (values: GoalFormValues) => Promise<void> | void
}

export function GoalFormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  defaultValues,
  onSubmit,
}: Props) {
  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalInputSchema),
    defaultValues: {
      title: '',
      target: 0,
      unit: '',
      ...defaultValues,
    },
  })

  useEffect(() => {
    if (!open) return
    form.reset({
      title: '',
      target: 0,
      unit: '',
      ...defaultValues,
    })
  }, [defaultValues, form, open])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="space-y-2">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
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
            <Label htmlFor="title">Goal title</Label>
            <Input id="title" placeholder="Read a book" {...form.register('title')} />
            {form.formState.errors.title ? (
              <p className="text-sm text-red-300">{form.formState.errors.title.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
            <div className="space-y-2">
              <Label htmlFor="target">Target value</Label>
              <Input
                id="target"
                type="number"
                min={0}
                step="any"
                placeholder="1000"
                {...form.register('target', { valueAsNumber: true })}
              />
              {form.formState.errors.target ? (
                <p className="text-sm text-red-300">{form.formState.errors.target.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit</Label>
              <Input id="unit" placeholder="pages" {...form.register('unit')} />
              {form.formState.errors.unit ? (
                <p className="text-sm text-red-300">{form.formState.errors.unit.message}</p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Tip</Label>
            <Textarea
              id="notes"
              readOnly
              value="Targets are numeric. Use the unit field for pages, minutes, km, dollars, or anything else."
              className="min-h-20 text-zinc-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className={cn('min-w-28')}>
              {submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
