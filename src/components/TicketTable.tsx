import { Inbox } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type { TicketSummary } from '../api/types'
import { formatShortDate, label, timeAgo } from '../lib/format'
import { Avatar, OverdueBadge, PriorityBadge, StatusBadge } from './badges'
import { EmptyState } from './ui'

export function TicketTable({
  tickets,
  showRequester = true,
  emptyTitle = 'No tickets found',
  emptyHint = 'Try changing the filters.',
}: {
  tickets: TicketSummary[]
  showRequester?: boolean
  emptyTitle?: string
  emptyHint?: string
}) {
  const navigate = useNavigate()

  if (!tickets.length) {
    return <EmptyState icon={<Inbox className="size-10" />} title={emptyTitle} description={emptyHint} />
  }

  return (
    <>
      <ul className="divide-y divide-slate-100 md:hidden">
        {tickets.map((t) => (
          <li key={t.id}>
            <Link to={`/tickets/${t.id}`} className="block px-4 py-3 hover:bg-slate-50">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500">{t.reference}</span>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-1 font-medium text-slate-900">{t.title}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <PriorityBadge priority={t.priority} />
                {t.overdue && <OverdueBadge />}
                <span>{timeAgo(t.updatedAt)}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-slate-100 text-xs font-medium tracking-wide text-slate-500 uppercase">
            <th className="py-3 pr-3 pl-5 font-medium">Ticket</th>
            <th className="px-3 py-3 font-medium">Status</th>
            <th className="px-3 py-3 font-medium">Priority</th>
            {showRequester && <th className="px-3 py-3 font-medium">Requester</th>}
            <th className="px-3 py-3 font-medium">Assignee</th>
            <th className="py-3 pr-5 pl-3 font-medium">Due</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {tickets.map((t) => (
            <tr key={t.id} onClick={() => navigate(`/tickets/${t.id}`)} className="cursor-pointer hover:bg-slate-50">
              <td className="max-w-md py-3 pr-3 pl-5">
                <Link to={`/tickets/${t.id}`} className="font-medium text-slate-900 hover:text-indigo-600" onClick={(e) => e.stopPropagation()}>
                  {t.title}
                </Link>
                <p className="mt-0.5 text-xs text-slate-500">
                  {t.reference} · {label(t.category)} · {label(t.type)}
                </p>
              </td>
              <td className="px-3 py-3">
                <StatusBadge status={t.status} />
              </td>
              <td className="px-3 py-3">
                <PriorityBadge priority={t.priority} />
              </td>
              {showRequester && (
                <td className="px-3 py-3 text-slate-600">
                  <div className="flex items-center gap-2">
                    <Avatar name={t.requester.fullName} size="sm" />
                    <span className="truncate">{t.requester.fullName}</span>
                  </div>
                </td>
              )}
              <td className="px-3 py-3 text-slate-600">
                {t.assignee ? (
                  <div className="flex items-center gap-2">
                    <Avatar name={t.assignee.fullName} size="sm" />
                    <span className="truncate">{t.assignee.fullName}</span>
                  </div>
                ) : (
                  <span className="text-slate-400">Unassigned</span>
                )}
              </td>
              <td className="py-3 pr-5 pl-3 whitespace-nowrap">
                {t.overdue ? (
                  <OverdueBadge />
                ) : (
                  <span className={t.status === 'RESOLVED' || t.status === 'CLOSED' ? 'text-slate-400' : 'text-slate-600'}>
                    {formatShortDate(t.dueAt)}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
