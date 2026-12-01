import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Gauge, Inbox, Timer, UserX } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dashboardApi } from '../api/endpoints'
import type { DashboardSummary } from '../api/types'
import { Avatar } from '../components/badges'
import { StatTile } from '../components/StatTile'
import { Alert, Card, CardHeader, PageHeader, Spinner } from '../components/ui'
import { formatMinutes, formatShortDate, label } from '../lib/format'

const CREATED = '#257de0'
const RESOLVED = '#f47230'
const BAR = '#257de0'
const AXIS = { fontSize: 12, fill: '#64748b' }

export default function DashboardPage() {
  const summary = useQuery({ queryKey: ['dashboard', 'summary'], queryFn: dashboardApi.summary, refetchInterval: 60_000 })

  if (summary.isLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    )
  }
  if (summary.error) return <Alert>{summary.error.message}</Alert>
  const d = summary.data!
  const t = d.totals

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Support activity and team workload" />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatTile label="Active tickets" value={t.active} icon={Inbox} to="/tickets?status=OPEN&status=IN_PROGRESS&status=PENDING" />
        <StatTile label="Unassigned" value={t.unassigned} icon={UserX} to="/tickets?assignee=none&status=OPEN&status=IN_PROGRESS&status=PENDING" />
        <StatTile label="Overdue" value={t.overdue} icon={AlertTriangle} tone={t.overdue ? 'warning' : 'default'} to="/tickets?overdue=1" />
        <StatTile
          label="SLA compliance"
          value={t.slaCompliance == null ? '–' : `${Math.round(t.slaCompliance * 100)}%`}
          hint="Resolved on time, last 30 days"
          icon={Gauge}
        />
        <StatTile
          label="Avg. resolution"
          value={t.averageResolutionHours == null ? '–' : `${t.averageResolutionHours.toFixed(1)} h`}
          hint="Last 30 days"
          icon={Timer}
        />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Created vs resolved, last 14 days"
            action={
              <div className="flex gap-4 text-xs text-slate-600">
                <Legend color={CREATED} text={`Created · ${d.activity.reduce((s, a) => s + a.created, 0)}`} />
                <Legend color={RESOLVED} text={`Resolved · ${d.activity.reduce((s, a) => s + a.resolved, 0)}`} />
              </div>
            }
          />
          <div className="h-72 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={d.activity} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="created" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={CREATED} stopOpacity={0.18} />
                    <stop offset="100%" stopColor={CREATED} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="day" tickFormatter={formatShortDate} tick={AXIS} axisLine={false} tickLine={false} minTickGap={24} />
                <YAxis allowDecimals={false} tick={AXIS} axisLine={false} tickLine={false} />
                <Tooltip
                  labelFormatter={(v) => formatShortDate(String(v))}
                  contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }}
                  cursor={{ stroke: '#94a3b8', strokeDasharray: '3 3' }}
                />
                <Area type="monotone" dataKey="created" name="Created" stroke={CREATED} strokeWidth={2} fill="url(#created)" activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke={RESOLVED} strokeWidth={2} fill="none" activeDot={{ r: 4, strokeWidth: 2, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <BreakdownCard title="Tickets by status" data={d.byStatus} />
      </div>

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <BreakdownCard title="Active tickets by priority" data={d.byPriority} />
        <BreakdownCard title="Active tickets by category" data={d.byCategory} />
      </div>

      <Workload workload={d.workload} />
    </>
  )
}

function Legend({ color, text }: { color: string; text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: color }} />
      {text}
    </span>
  )
}

function BreakdownCard({ title, data }: { title: string; data: Record<string, number> }) {
  const rows = Object.entries(data).map(([key, value]) => ({ key, name: label(key), value }))
  return (
    <Card>
      <CardHeader title={title} />
      <div className="h-64 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} layout="vertical" margin={{ top: 0, right: 24, left: 8, bottom: 0 }} barCategoryGap={6}>
            <XAxis type="number" hide allowDecimals={false} />
            <YAxis type="category" dataKey="name" width={90} tick={AXIS} axisLine={false} tickLine={false} />
            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
            <Bar
              dataKey="value"
              name="Tickets"
              radius={[0, 4, 4, 0]}
              maxBarSize={18}
              label={{ position: 'right', fontSize: 12, fill: '#334155' }}
              fill={BAR}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

function Workload({ workload }: { workload: DashboardSummary['workload'] }) {
  const max = Math.max(1, ...workload.map((w) => w.active))
  return (
    <Card>
      <CardHeader title="Team workload" />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs font-medium tracking-wide text-slate-500 uppercase">
              <th className="py-3 pr-3 pl-5 font-medium">Agent</th>
              <th className="px-3 py-3 font-medium">Active</th>
              <th className="px-3 py-3 text-right font-medium">Overdue</th>
              <th className="px-3 py-3 text-right font-medium">Resolved (30d)</th>
              <th className="py-3 pr-5 pl-3 text-right font-medium">Time logged (30d)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {workload.map((w) => (
              <tr key={w.agentId}>
                <td className="py-3 pr-3 pl-5">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={w.name} size="sm" />
                    <span className="font-medium whitespace-nowrap text-slate-900">{w.name}</span>
                  </div>
                </td>
                <td className="w-1/3 px-3 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-[#257de0]" style={{ width: `${(w.active / max) * 100}%` }} />
                    </div>
                    <span className="w-6 text-right text-slate-700 tabular-nums">{w.active}</span>
                  </div>
                </td>
                <td className="px-3 py-3 text-right tabular-nums">
                  <span className={w.overdue ? 'font-medium text-rose-600' : 'text-slate-500'}>{w.overdue}</span>
                </td>
                <td className="px-3 py-3 text-right text-slate-700 tabular-nums">{w.resolvedLast30Days}</td>
                <td className="py-3 pr-5 pl-3 text-right whitespace-nowrap text-slate-700 tabular-nums">
                  {formatMinutes(w.minutesLast30Days)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
