import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import { ArrowLeft, CheckCircle2, Pencil } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/client'
import { ticketApi } from '../api/endpoints'
import { Avatar, OverdueBadge, PriorityBadge, StatusBadge } from '../components/badges'
import { TicketForm } from '../components/TicketForm'
import { Alert, Button, Card, Modal, Spinner } from '../components/ui'
import { formatDateTime, label } from '../lib/format'
import NotFoundPage from './NotFoundPage'
import { AssigneeControl } from './ticket/AssigneeControl'
import { Conversation } from './ticket/Conversation'
import { History } from './ticket/History'
import { Interventions } from './ticket/Interventions'
import { StatusActions } from './ticket/StatusActions'

type Tab = 'conversation' | 'interventions' | 'history'

export default function TicketDetailPage() {
  const id = Number(useParams().id)
  const queryClient = useQueryClient()
  const [tab, setTab] = useState<Tab>('conversation')
  const [editing, setEditing] = useState(false)
  const ticket = useQuery({ queryKey: ['ticket', id], queryFn: () => ticketApi.get(id), enabled: Number.isFinite(id) })

  const update = useMutation({
    mutationFn: (data: Parameters<typeof ticketApi.update>[1]) => ticketApi.update(id, data),
    onSuccess: (updated) => {
      queryClient.setQueryData(['ticket', id], updated)
      queryClient.invalidateQueries({ queryKey: ['ticket', id] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      setEditing(false)
    },
  })

  if (ticket.isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    )
  }
  if (ticket.error instanceof ApiError && ticket.error.status === 404) return <NotFoundPage />
  if (ticket.error) return <Alert>{ticket.error.message}</Alert>

  const t = ticket.data!
  const tabs: { key: Tab; label: string }[] = [
    { key: 'conversation', label: 'Conversation' },
    { key: 'interventions', label: 'Interventions' },
    { key: 'history', label: 'History' },
  ]

  return (
    <>
      <Link to="/tickets" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700">
        <ArrowLeft className="size-4" />
        Back to tickets
      </Link>

      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-slate-500">{t.reference}</span>
            <StatusBadge status={t.status} />
            <PriorityBadge priority={t.priority} />
            {t.overdue && <OverdueBadge />}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight break-words text-slate-900">{t.title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {t.actions.edit && (
            <Button variant="secondary" onClick={() => setEditing(true)}>
              <Pencil className="size-4" />
              Edit
            </Button>
          )}
          <StatusActions ticket={t} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="p-5">
            <div className="flex items-center gap-2 text-sm">
              <Avatar name={t.requester.fullName} size="sm" />
              <span className="font-medium text-slate-900">{t.requester.fullName}</span>
              <span className="text-slate-500">opened this {label(t.type).toLowerCase()}</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700">{t.description}</p>
          </Card>

          {t.resolution && (
            <div className="rounded-xl bg-emerald-50 p-5 ring-1 ring-emerald-200">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="size-4" />
                Resolution
              </div>
              <p className="mt-2 text-sm whitespace-pre-wrap text-emerald-900">{t.resolution}</p>
            </div>
          )}

          <Card>
            <div className="flex gap-6 border-b border-slate-100 px-5">
              {tabs.map((item) => (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={clsx(
                    '-mb-px border-b-2 py-3 text-sm font-medium transition-colors',
                    tab === item.key ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            {tab === 'conversation' && <Conversation ticket={t} />}
            {tab === 'interventions' && <Interventions ticket={t} />}
            {tab === 'history' && <History ticketId={t.id} />}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="divide-y divide-slate-100">
            <Detail label="Assignee">
              <AssigneeControl ticket={t} />
            </Detail>
            <Detail label="Requester">
              <div className="flex items-center gap-2">
                <Avatar name={t.requester.fullName} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm text-slate-700">{t.requester.fullName}</p>
                  <p className="truncate text-xs text-slate-500">{t.requester.email}</p>
                </div>
              </div>
            </Detail>
            <Detail label="Category">{label(t.category)}</Detail>
            <Detail label="Type">{label(t.type)}</Detail>
            <Detail label="Created">{formatDateTime(t.createdAt)}</Detail>
            <Detail label="Due">
              <span className={clsx(t.overdue && 'font-medium text-rose-600')}>{formatDateTime(t.dueAt)}</span>
            </Detail>
            {t.resolvedAt && <Detail label="Resolved">{formatDateTime(t.resolvedAt)}</Detail>}
            {t.closedAt && <Detail label="Closed">{formatDateTime(t.closedAt)}</Detail>}
            <Detail label="Last update">{formatDateTime(t.updatedAt)}</Detail>
          </Card>
        </div>
      </div>

      <Modal open={editing} wide title={`Edit ${t.reference}`} onClose={() => setEditing(false)}>
        <TicketForm
          initial={{ title: t.title, description: t.description, type: t.type, category: t.category, priority: t.priority }}
          canSetPriority={t.actions.changePriority}
          submitLabel="Save changes"
          pending={update.isPending}
          error={update.error}
          onSubmit={(data) => update.mutate(data)}
          onCancel={() => setEditing(false)}
        />
      </Modal>
    </>
  )
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="px-5 py-3.5">
      <p className="mb-1 text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
      <div className="text-sm text-slate-700">{children}</div>
    </div>
  )
}
