import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import { useState } from 'react'
import { roleApi } from '../../api/endpoints'
import type { Role } from '../../api/types'
import { Alert, Button, Card, PageHeader, Spinner } from '../../components/ui'
import { label } from '../../lib/format'

export default function RolesPage() {
  const queryClient = useQueryClient()
  const roles = useQuery({ queryKey: ['roles'], queryFn: roleApi.roles })
  const permissions = useQuery({ queryKey: ['permissions'], queryFn: roleApi.permissions })
  const [draft, setDraft] = useState<Record<number, string[]>>({})
  const [saved, setSaved] = useState(false)

  const save = useMutation({
    mutationFn: (changed: Role[]) =>
      Promise.all(changed.map((r) => roleApi.updatePermissions(r.id, draft[r.id] ?? r.permissions))),
    onSuccess: () => {
      setDraft({})
      setSaved(true)
      queryClient.invalidateQueries({ queryKey: ['roles'] })
      queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })

  if (roles.isLoading || permissions.isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    )
  }
  if (roles.error || permissions.error) return <Alert>{(roles.error ?? permissions.error)!.message}</Alert>

  const current = (role: Role) => draft[role.id] ?? role.permissions
  const toggle = (role: Role, permission: string) => {
    setSaved(false)
    const list = current(role)
    setDraft({
      ...draft,
      [role.id]: list.includes(permission) ? list.filter((p) => p !== permission) : [...list, permission],
    })
  }
  const changed = roles.data!.filter((r) => {
    const d = draft[r.id]
    return d && (d.length !== r.permissions.length || d.some((p) => !r.permissions.includes(p)))
  })

  return (
    <>
      <PageHeader
        title="Roles & permissions"
        subtitle="Permissions are checked by the API on every request, changes apply immediately."
        action={
          <div className="flex gap-2">
            {changed.length > 0 && (
              <Button variant="secondary" onClick={() => setDraft({})}>
                Discard
              </Button>
            )}
            <Button disabled={!changed.length} loading={save.isPending} onClick={() => save.mutate(changed)}>
              Save changes
            </Button>
          </div>
        }
      />
      {save.error && (
        <div className="mb-4">
          <Alert>{save.error.message}</Alert>
        </div>
      )}
      {saved && !changed.length && (
        <div className="mb-4">
          <Alert tone="success">Permissions updated.</Alert>
        </div>
      )}

      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="py-3 pr-3 pl-5 text-left text-xs font-medium tracking-wide text-slate-500 uppercase">Permission</th>
              {roles.data!.map((r) => (
                <th key={r.id} className="px-3 py-3 text-center">
                  <span className="block text-sm font-semibold text-slate-900">{label(r.name)}</span>
                  <span className="block text-xs font-normal text-slate-500">{current(r).length} granted</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {permissions.data!.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="py-2.5 pr-3 pl-5">
                  <p className="font-medium text-slate-800">{p.description}</p>
                  <p className="font-mono text-xs text-slate-500">{p.name}</p>
                </td>
                {roles.data!.map((r) => {
                  const on = current(r).includes(p.name)
                  const dirty = on !== r.permissions.includes(p.name)
                  return (
                    <td key={r.id} className={clsx('px-3 py-2.5 text-center', dirty && 'bg-amber-50')}>
                      <input
                        type="checkbox"
                        checked={on}
                        onChange={() => toggle(r, p.name)}
                        aria-label={`${p.name} for ${r.name}`}
                        className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}
