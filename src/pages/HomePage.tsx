import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, Clock, Inbox, MessageCircleQuestion, UserCheck } from 'lucide-react'
import { Link } from 'react-router'
import { dashboardApi, ticketApi } from '../api/endpoints'
import { useAuth } from '../auth/context'
import { StatTile } from '../components/StatTile'
import { TicketTable } from '../components/TicketTable'
import { Card, CardHeader, PageHeader, Spinner } from '../components/ui'

function greeting() {
  const hour = new Date().getHours()
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export default function HomePage() {
  const { user, can } = useAuth()
  const staff = can('TICKET_READ_ALL')
  const me = useQuery({ queryKey: ['dashboard', 'me'], queryFn: dashboardApi.me })

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user!.firstName}`}
        subtitle={staff ? "Here's what needs your attention today." : 'Follow the progress of your IT requests.'}
      />

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {staff ? (
          <>
            <StatTile label="Assigned to me" value={me.data?.assignedToMe ?? '–'} icon={UserCheck} to="/tickets?assignee=me&status=OPEN&status=IN_PROGRESS&status=PENDING" />
            <StatTile
              label="Overdue"
              value={me.data?.assignedOverdue ?? '–'}
              icon={AlertTriangle}
              tone={me.data?.assignedOverdue ? 'warning' : 'default'}
              to="/tickets?assignee=me&overdue=1"
            />
            <StatTile label="Resolved by me" value={me.data?.resolvedByMeLast30Days ?? '–'} hint="Last 30 days" icon={CheckCircle2} />
            <StatTile label="My own requests" value={me.data?.openRequests ?? '–'} icon={Inbox} to="/tickets?mine=1" />
          </>
        ) : (
          <>
            <StatTile label="Open requests" value={me.data?.openRequests ?? '–'} icon={Inbox} to="/tickets" />
            <StatTile
              label="Waiting for you"
              value={me.data?.awaitingMyReply ?? '–'}
              hint="Pending reply or confirmation"
              icon={MessageCircleQuestion}
              tone={me.data?.awaitingMyReply ? 'warning' : 'default'}
              to="/tickets?status=PENDING&status=RESOLVED"
            />
          </>
        )}
      </div>

      <div className="space-y-6">
        {staff ? (
          <>
            <TicketPanel
              title="My active tickets"
              link="/tickets?assignee=me&status=OPEN&status=IN_PROGRESS&status=PENDING&sort=priority,desc"
              query={{ assignedToMe: true, status: ['OPEN', 'IN_PROGRESS', 'PENDING'], sort: 'priority,desc', size: 5 }}
            />
            {can('TICKET_ASSIGN_SELF') && (
              <TicketPanel
                title="Unassigned queue"
                link="/tickets?assignee=none&status=OPEN&sort=priority,desc"
                query={{ unassigned: true, status: ['OPEN', 'IN_PROGRESS', 'PENDING'], sort: 'priority,desc', size: 5 }}
              />
            )}
          </>
        ) : (
          <TicketPanel title="Recent requests" link="/tickets" query={{ sort: 'updatedAt,desc', size: 5 }} showRequester={false} />
        )}
      </div>
    </>
  )
}

function TicketPanel({
  title,
  link,
  query,
  showRequester = true,
}: {
  title: string
  link: string
  query: Parameters<typeof ticketApi.search>[0]
  showRequester?: boolean
}) {
  const tickets = useQuery({ queryKey: ['tickets', query], queryFn: () => ticketApi.search(query) })
  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <Clock className="size-4 text-slate-400" />
            {title}
            {tickets.data && <span className="text-xs font-normal text-slate-500">({tickets.data.totalElements})</span>}
          </span>
        }
        action={
          <Link to={link} className="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            View all
          </Link>
        }
      />
      {tickets.isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : (
        <TicketTable tickets={tickets.data?.content ?? []} showRequester={showRequester} emptyTitle="Nothing here" emptyHint="You're all caught up." />
      )}
    </Card>
  )
}
