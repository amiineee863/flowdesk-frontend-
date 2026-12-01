import clsx from 'clsx'
import type { ComponentType, ReactNode } from 'react'
import { Link } from 'react-router'

export function StatTile({
  label,
  value,
  hint,
  icon: Icon,
  to,
  tone = 'default',
}: {
  label: string
  value: ReactNode
  hint?: string
  icon: ComponentType<{ className?: string }>
  to?: string
  tone?: 'default' | 'warning'
}) {
  const body = (
    <div
      className={clsx(
        'h-full rounded-xl bg-white p-5 shadow-xs ring-1 ring-slate-200 transition-shadow',
        to && 'hover:shadow-md hover:ring-slate-300',
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <Icon className={clsx('size-4', tone === 'warning' ? 'text-rose-500' : 'text-slate-400')} />
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  )
  return to ? <Link to={to}>{body}</Link> : body
}
