import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { userApi } from '../../api/endpoints'
import type { Role, User } from '../../api/types'
import { Alert, Button, Field, Input, Modal } from '../../components/ui'
import { label } from '../../lib/format'

export function UserFormModal({ user, roles, onClose }: { user: User | null | 'new'; roles: Role[]; onClose: () => void }) {
  const editing = user && user !== 'new' ? user : null
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    firstName: editing?.firstName ?? '',
    lastName: editing?.lastName ?? '',
    email: editing?.email ?? '',
    password: '',
    roles: editing?.roles ?? ['EMPLOYEE'],
    enabled: editing?.enabled ?? true,
  })

  const save = useMutation({
    mutationFn: () =>
      editing
        ? userApi.update(editing.id, { ...form })
        : userApi.create({ firstName: form.firstName, lastName: form.lastName, email: form.email, password: form.password, roles: form.roles }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      queryClient.invalidateQueries({ queryKey: ['support-staff'] })
      onClose()
    },
  })

  const errors = save.error instanceof ApiError ? (save.error.fieldErrors ?? {}) : {}
  const toggleRole = (name: string) =>
    setForm((f) => ({ ...f, roles: f.roles.includes(name) ? f.roles.filter((r) => r !== name) : [...f.roles, name] }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    save.mutate()
  }

  return (
    <Modal open={!!user} title={editing ? `Edit ${editing.fullName}` : 'New user'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {save.error && !Object.keys(errors).length && <Alert>{save.error.message}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" error={errors.firstName}>
            <Input required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
          </Field>
          <Field label="Last name" error={errors.lastName}>
            <Input required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
          </Field>
        </div>
        <Field label="Email" error={errors.email}>
          <Input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </Field>
        {!editing && (
          <Field label="Temporary password" error={errors.password} hint="At least 8 characters">
            <Input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </Field>
        )}
        <div>
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Roles</span>
          <div className="grid grid-cols-2 gap-2">
            {roles.map((role) => (
              <label key={role.id} className="flex items-start gap-2 rounded-lg p-2 ring-1 ring-slate-200 hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={form.roles.includes(role.name)}
                  onChange={() => toggleRole(role.name)}
                  className="mt-0.5 size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>
                  <span className="block text-sm font-medium text-slate-800">{label(role.name)}</span>
                  <span className="block text-xs text-slate-500">{role.description}</span>
                </span>
              </label>
            ))}
          </div>
          {errors.roles && <span className="mt-1 block text-xs text-rose-600">Select at least one role</span>}
        </div>
        {editing && (
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.enabled}
              onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
              className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Account enabled
          </label>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending} disabled={!form.roles.length}>
            {editing ? 'Save' : 'Create user'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
