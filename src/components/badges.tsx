import clsx from 'clsx'
import { AlertTriangle } from 'lucide-react'
import type { TicketPriority, TicketStatus } from '../api/types'
import { initials, label } from '../lib/format'

const statusStyles: Record<TicketStatus, string> = {
  OPEN: 'bg-sky-50 text-sky-700 ring-sky-200',
  IN_PROGRESS: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  RESOLVED: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-600 ring-slate-200',
}

const priorityStyles: Record<TicketPriority, string> = {
  CRITICAL: 'text-rose-700 bg-rose-50 ring-rose-200',
  HIGH: 'text-orange-700 bg-orange-50 ring-orange-200',
  MEDIUM: 'text-yellow-800 bg-yellow-50 ring-yellow-200',
  LOW: 'text-slate-600 bg-slate-50 ring-slate-200',
}

const priorityDots: Record<TicketPriority, string> = {
  CRITICAL: 'bg-rose-500',
  HIGH: 'bg-orange-500',
  MEDIUM: 'bg-yellow-400',
  LOW: 'bg-slate-400',
}

const pill = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap'

export function StatusBadge({ status }: { status: TicketStatus }) {
  return <span className={clsx(pill, statusStyles[status])}>{label(status)}</span>
}

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  return (
    <span className={clsx(pill, priorityStyles[priority])}>
      <span className={clsx('size-1.5 rounded-full', priorityDots[priority])} />
      {label(priority)}
    </span>
  )
}

export function OverdueBadge() {
  return (
    <span className={clsx(pill, 'bg-rose-50 text-rose-700 ring-rose-200')}>
      <AlertTriangle className="size-3" />
      Overdue
    </span>
  )
}

export function RoleBadge({ role }: { role: string }) {
  return <span className={clsx(pill, 'bg-slate-50 text-slate-600 ring-slate-200')}>{label(role)}</span>
}

const avatarColors = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-sky-500', 'bg-rose-500', 'bg-violet-500']

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const color = avatarColors[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % avatarColors.length]
  return (
    <span
      className={clsx(
        'inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white',
        color,
        size === 'sm' ? 'size-6 text-[10px]' : 'size-8 text-xs',
      )}
      title={name}
    >
      {initials(name)}
    </span>
  )
}
