import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import { authApi } from '../api/endpoints'
import { useAuth } from '../auth/context'
import { Avatar, RoleBadge } from '../components/badges'
import { Alert, Button, Card, CardHeader, Field, Input, PageHeader } from '../components/ui'
import { label } from '../lib/format'

export default function AccountPage() {
  const { user } = useAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')

  const change = useMutation({
    mutationFn: () => authApi.changePassword(current, next),
    onSuccess: () => {
      setCurrent('')
      setNext('')
      setConfirm('')
    },
  })
  const errors = change.error instanceof ApiError ? (change.error.fieldErrors ?? {}) : {}
  const mismatch = confirm.length > 0 && confirm !== next

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!mismatch) change.mutate()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Account" />

      <Card className="flex items-center gap-4 p-5">
        <Avatar name={user!.fullName} />
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-900">{user!.fullName}</p>
          <p className="text-sm text-slate-500">{user!.email}</p>
        </div>
        <div className="flex flex-wrap gap-1">
          {user!.roles.map((r) => (
            <RoleBadge key={r} role={r} />
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Change password" />
        <form onSubmit={submit} className="space-y-4 p-5">
          {change.isSuccess && <Alert tone="success">Your password has been changed.</Alert>}
          {change.error && !Object.keys(errors).length && <Alert>{change.error.message}</Alert>}
          <Field label="Current password">
            <Input type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
          </Field>
          <Field label="New password" error={errors.newPassword} hint="At least 8 characters">
            <Input type="password" autoComplete="new-password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} />
          </Field>
          <Field label="Confirm new password" error={mismatch ? 'Passwords do not match' : undefined}>
            <Input type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </Field>
          <div className="flex justify-end">
            <Button type="submit" loading={change.isPending} disabled={mismatch}>
              Update password
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader title="Your permissions" />
        <div className="flex flex-wrap gap-1.5 p-5">
          {user!.permissions.map((p) => (
            <span key={p} className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">
              {p}
            </span>
          ))}
        </div>
        <p className="px-5 pb-5 text-xs text-slate-500">Granted through: {user!.roles.map(label).join(', ')}</p>
      </Card>
    </div>
  )
}
