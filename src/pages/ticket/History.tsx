import { useQuery } from '@tanstack/react-query'
import { ArrowRightLeft, CircleDot, MessageSquare, Pencil, Signal, UserCheck, UserMinus, Wrench } from 'lucide-react'
import type { ComponentType } from 'react'
import { ticketApi } from '../../api/endpoints'
import type { HistoryEntry, TicketEventType } from '../../api/types'
import { Spinner } from '../../components/ui'
import { formatDateTime, label, timeAgo } from '../../lib/format'

const icons: Record<TicketEventType, ComponentType<{ className?: string }>> = {
  CREATED: CircleDot,
  UPDATED: Pencil,
  STATUS_CHANGED: ArrowRightLeft,
  PRIORITY_CHANGED: Signal,
  ASSIGNED: UserCheck,
  UNASSIGNED: UserMinus,
  COMMENTED: MessageSquare,
  INTERVENTION_LOGGED: Wrench,
}

function describe(e: HistoryEntry) {
  const b = (v: string | null) => <span className="font-medium text-slate-900">{v ? label(v) : ''}</span>
  switch (e.type) {
    case 'CREATED':
      return <>created the ticket</>
    case 'UPDATED':
      return <>edited the details</>
    case 'STATUS_CHANGED':
      return (
        <>
          changed status from {b(e.oldValue)} to {b(e.newValue)}
        </>
      )
    case 'PRIORITY_CHANGED':
      return (
        <>
          changed priority from {b(e.oldValue)} to {b(e.newValue)}
        </>
      )
    case 'ASSIGNED':
      if (e.newValue === e.actor.fullName) return <>took the ticket</>
      return (
        <>
          assigned the ticket to <span className="font-medium text-slate-900">{e.newValue}</span>
        </>
      )
    case 'UNASSIGNED':
      return (
        <>
          unassigned <span className="font-medium text-slate-900">{e.oldValue}</span>
        </>
      )
    case 'COMMENTED':
      return e.newValue === 'internal' ? <>added an internal note</> : <>replied</>
    case 'INTERVENTION_LOGGED':
      return <>logged {e.newValue} of work</>
  }
}

export function History({ ticketId }: { ticketId: number }) {
  const history = useQuery({ queryKey: ['ticket', ticketId, 'history'], queryFn: () => ticketApi.history(ticketId) })

  if (history.isLoading) {
    return (
      <div className="flex justify-center py-10">
        <Spinner />
      </div>
    )
  }

  return (
    <ul className="p-5">
      {history.data?.map((e, i) => {
        const Icon = icons[e.type]
        return (
          <li key={e.id} className="relative flex gap-3 pb-5 last:pb-0">
            {i < history.data.length - 1 && <span className="absolute top-7 left-3.5 -ml-px h-full w-px bg-slate-200" />}
            <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 ring-4 ring-white">
              <Icon className="size-3.5 text-slate-500" />
            </span>
            <div className="flex-1 pt-1 text-sm text-slate-600">
              <span className="font-medium text-slate-900">{e.actor.fullName}</span> {describe(e)}
              <span className="ml-2 text-xs text-slate-400" title={formatDateTime(e.createdAt)}>
                {timeAgo(e.createdAt)}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
