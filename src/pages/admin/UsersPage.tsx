import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { KeyRound, Pencil, Search, UserPlus, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { roleApi, userApi } from '../../api/endpoints'
import type { User } from '../../api/types'
import { Avatar, RoleBadge } from '../../components/badges'
import { Pagination } from '../../components/Pagination'
import { Alert, Button, Card, EmptyState, Field, Input, Modal, PageHeader, Select, Spinner } from '../../components/ui'
import { formatShortDate, label } from '../../lib/format'
import { useDebounced } from '../../lib/useDebounced'
import { UserFormModal } from './UserFormModal'

export default function UsersPage() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(0)
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [resetting, setResetting] = useState<User | null>(null)
  const q = useDebounced(search)

  const roles = useQuery({ queryKey: ['roles'], queryFn: roleApi.roles })
  const users = useQuery({
    queryKey: ['users', q, role, page],
    queryFn: () => userApi.search({ search: q, role, page, size: 15 }),
    placeholderData: keepPreviousData,
  })

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage accounts and their roles"
        action={
          <Button onClick={() => setEditing('new')}>
            <UserPlus className="size-4" />
            New user
          </Button>
        }
      />

      <Card className="mb-4 flex flex-col gap-3 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search by name or email"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(0)
            }}
          />
        </div>
        <Select
          value={role}
          className="sm:w-48"
          onChange={(e) => {
            setRole(e.target.value)
            setPage(0)
          }}
          aria-label="Role"
        >
          <option value="">All roles</option>
          {roles.data?.map((r) => (
            <option key={r.id} value={r.name}>
              {label(r.name)}
            </option>
          ))}
        </Select>
      </Card>

      <Card>
        {users.isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : users.error ? (
          <div className="p-5">
            <Alert>{users.error.message}</Alert>
          </div>
        ) : !users.data!.content.length ? (
          <EmptyState icon={<Users className="size-10" />} title="No users found" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium tracking-wide text-slate-500 uppercase">
                    <th className="py-3 pr-3 pl-5 font-medium">Name</th>
                    <th className="px-3 py-3 font-medium">Roles</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Joined</th>
                    <th className="py-3 pr-5 pl-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.data!.content.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-3 pl-5">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.fullName} />
                          <div className="min-w-0">
                            <p className="font-medium text-slate-900">{u.fullName}</p>
                            <p className="truncate text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {u.roles.map((r) => (
                            <RoleBadge key={r} role={r} />
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        {u.enabled ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-700">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-slate-500">
                            <span className="size-1.5 rounded-full bg-slate-400" />
                            Disabled
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatShortDate(u.createdAt)}</td>
                      <td className="py-3 pr-5 pl-3">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" className="px-2" onClick={() => setResetting(u)} aria-label="Reset password" title="Reset password">
                            <KeyRound className="size-4" />
                          </Button>
                          <Button variant="ghost" className="px-2" onClick={() => setEditing(u)} aria-label="Edit user" title="Edit">
                            <Pencil className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              page={users.data!.page}
              size={users.data!.size}
              totalPages={users.data!.totalPages}
              totalElements={users.data!.totalElements}
              onChange={setPage}
            />
          </>
        )}
      </Card>

      {editing && <UserFormModal user={editing} roles={roles.data ?? []} onClose={() => setEditing(null)} />}
      {resetting && <ResetPasswordModal user={resetting} onClose={() => setResetting(null)} />}
    </>
  )
}

function ResetPasswordModal({ user, onClose }: { user: User; onClose: () => void }) {
  const [password, setPassword] = useState('')
  const reset = useMutation({ mutationFn: () => userApi.resetPassword(user.id, password), onSuccess: onClose })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    reset.mutate()
  }
  return (
    <Modal open title={`Reset password for ${user.fullName}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {reset.error && <Alert>{reset.error.message}</Alert>}
        <Field label="New password" hint="At least 8 characters. Share it with the user securely.">
          <Input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        </Field>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={reset.isPending}>
            Reset password
          </Button>
        </div>
      </form>
    </Modal>
  )
}
