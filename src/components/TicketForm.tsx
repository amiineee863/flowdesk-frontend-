import clsx from 'clsx'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import type { TicketInput } from '../api/types'
import { CATEGORIES, PRIORITIES, TYPES, label } from '../lib/format'
import { Alert, Button, Field, Input, Select, Textarea } from './ui'

const typeHints: Record<string, string> = {
  INCIDENT: 'Something is broken or not working as expected',
  SERVICE_REQUEST: 'You need access, equipment, software or a change',
}

export function TicketForm({
  initial,
  submitLabel,
  canSetPriority = true,
  pending,
  error,
  onSubmit,
  onCancel,
}: {
  initial?: TicketInput
  submitLabel: string
  canSetPriority?: boolean
  pending: boolean
  error: Error | null
  onSubmit: (data: TicketInput) => void
  onCancel?: () => void
}) {
  const [form, setForm] = useState<TicketInput>(
    initial ?? { title: '', description: '', type: 'INCIDENT', category: 'HARDWARE', priority: 'MEDIUM' },
  )
  const fieldErrors = error instanceof ApiError ? (error.fieldErrors ?? {}) : {}

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit({ ...form, title: form.title.trim(), description: form.description.trim() })
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {error && !Object.keys(fieldErrors).length && <Alert>{error.message}</Alert>}

      <div>
        <span className="mb-1.5 block text-sm font-medium text-slate-700">Type</span>
        <div className="grid gap-3 sm:grid-cols-2">
          {TYPES.map((type) => (
            <button
              type="button"
              key={type}
              onClick={() => setForm({ ...form, type })}
              className={clsx(
                'rounded-lg p-3 text-left ring-1 transition-colors',
                form.type === type ? 'bg-indigo-50 ring-2 ring-indigo-500' : 'bg-white ring-slate-300 hover:bg-slate-50',
              )}
            >
              <p className="text-sm font-medium text-slate-900">{label(type)}</p>
              <p className="mt-0.5 text-xs text-slate-500">{typeHints[type]}</p>
            </button>
          ))}
        </div>
      </div>

      <Field label="Title" error={fieldErrors.title}>
        <Input
          required
          maxLength={200}
          placeholder="Short summary, e.g. Cannot connect to VPN"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
      </Field>

      <Field label="Description" error={fieldErrors.description}>
        <Textarea
          required
          rows={6}
          maxLength={10000}
          placeholder="What happened, since when, error messages, what you already tried..."
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category">
          <Select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as TicketInput['category'] })}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {label(c)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Priority" hint={canSetPriority ? undefined : 'Only support staff can change the priority'}>
          <Select
            value={form.priority}
            disabled={!canSetPriority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as TicketInput['priority'] })}
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {label(p)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button type="button" variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={pending}>
          {submitLabel}
        </Button>
      </div>
    </form>
  )
}
