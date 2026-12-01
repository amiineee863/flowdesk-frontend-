import { keepPreviousData, useQuery } from '@tanstack/react-query'
import clsx from 'clsx'
import { Search, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ticketApi, userApi, type TicketQuery } from '../api/endpoints'
import { useAuth } from '../auth/context'
import { Pagination } from '../components/Pagination'
import { TicketTable } from '../components/TicketTable'
import { Alert, Button, Card, Input, PageHeader, Select, Spinner } from '../components/ui'
import { CATEGORIES, PRIORITIES, STATUSES, label } from '../lib/format'
import { useDebounced } from '../lib/useDebounced'

const PAGE_SIZE = 15

const SORTS = [
  { value: 'updatedAt,desc', label: 'Recently updated' },
  { value: 'createdAt,desc', label: 'Newest first' },
  { value: 'createdAt,asc', label: 'Oldest first' },
  { value: 'priority,desc', label: 'Highest priority' },
  { value: 'dueAt,asc', label: 'Due soonest' },
]

export default function TicketsPage() {
  const { can } = useAuth()
  const staff = can('TICKET_READ_ALL')
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState(params.get('q') ?? '')
  const debouncedSearch = useDebounced(search)

  const status = params.getAll('status')
  const priority = params.getAll('priority')
  const category = params.get('category') ?? ''
  const assignee = params.get('assignee') ?? ''
  const overdue = params.get('overdue') === '1'
  const sort = params.get('sort') ?? 'updatedAt,desc'
  const page = Number(params.get('page') ?? 0)

  const update = (changes: Record<string, string | string[] | null>) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([key, value]) => {
      next.delete(key)
      if (Array.isArray(value)) value.forEach((v) => next.append(key, v))
      else if (value) next.set(key, value)
    })
    if (!('page' in changes)) next.delete('page')
    setParams(next, { replace: true })
  }

  useEffect(() => {
    setParams(
      (prev) => {
        if ((prev.get('q') ?? '') === debouncedSearch) return prev
        const next = new URLSearchParams(prev)
        if (debouncedSearch) next.set('q', debouncedSearch)
        else next.delete('q')
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }, [debouncedSearch, setParams])

  const query: TicketQuery = {
    search: params.get('q') ?? undefined,
    status,
    priority,
    category: category || undefined,
    assignedToMe: assignee === 'me' || undefined,
    unassigned: assignee === 'none' || undefined,
    assigneeId: /^\d+$/.test(assignee) ? assignee : undefined,
    overdue: overdue || undefined,
    mine: params.get('mine') === '1' || undefined,
    page,
    size: PAGE_SIZE,
    sort,
  }

  const tickets = useQuery({
    queryKey: ['tickets', query],
    queryFn: () => ticketApi.search(query),
    placeholderData: keepPreviousData,
  })
  const agents = useQuery({ queryKey: ['support-staff'], queryFn: userApi.supportStaff, enabled: can('USER_READ') })

  const toggle = (key: 'status' | 'priority', value: string, current: string[]) =>
    update({ [key]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value] })

  const hasFilters = status.length || priority.length || category || assignee || overdue || params.get('q') || params.get('mine')

  return (
    <>
      <PageHeader
        title={staff ? 'Tickets' : 'My requests'}
        subtitle={staff ? 'All support requests across the organisation' : 'Requests you have submitted to IT'}
        action={
          can('TICKET_CREATE') && (
            <Link to="/tickets/new">
              <Button>New ticket</Button>
            </Link>
          )
        }
      />

      <Card className="mb-4 p-4">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="Search by title, description or reference (FD-00012)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <Select value={category} onChange={(e) => update({ category: e.target.value })} aria-label="Category" className="sm:min-w-40">
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {label(c)}
                </option>
              ))}
            </Select>
            {staff && (
              <Select value={assignee} onChange={(e) => update({ assignee: e.target.value })} aria-label="Assignee">
                <option value="">Any assignee</option>
                <option value="me">Assigned to me</option>
                <option value="none">Unassigned</option>
                {agents.data?.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName}
                  </option>
                ))}
              </Select>
            )}
            <Select value={sort} onChange={(e) => update({ sort: e.target.value })} aria-label="Sort" className="sm:min-w-44">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {STATUSES.map((s) => (
            <Chip key={s} active={status.includes(s)} onClick={() => toggle('status', s, status)}>
              {label(s)}
            </Chip>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
          {PRIORITIES.map((p) => (
            <Chip key={p} active={priority.includes(p)} onClick={() => toggle('priority', p, priority)}>
              {label(p)}
            </Chip>
          ))}
          <span className="mx-1 hidden h-5 w-px bg-slate-200 sm:block" />
          <Chip active={overdue} onClick={() => update({ overdue: overdue ? null : '1' })}>
            Overdue
          </Chip>
          {hasFilters ? (
            <button
              onClick={() => {
                setSearch('')
                setParams(sort !== 'updatedAt,desc' ? { sort } : {}, { replace: true })
              }}
              className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              <X className="size-3.5" />
              Clear filters
            </button>
          ) : null}
        </div>
      </Card>

      <Card>
        {tickets.isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        ) : tickets.error ? (
          <div className="p-5">
            <Alert>{tickets.error.message}</Alert>
          </div>
        ) : (
          <div className={clsx(tickets.isFetching && 'opacity-60 transition-opacity')}>
            <TicketTable tickets={tickets.data!.content} showRequester={staff} />
            <Pagination
              page={tickets.data!.page}
              size={tickets.data!.size}
              totalPages={tickets.data!.totalPages}
              totalElements={tickets.data!.totalElements}
              onChange={(p) => update({ page: String(p) })}
            />
          </div>
        )}
      </Card>
    </>
  )
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'rounded-full px-3 py-1 text-xs font-medium ring-1 transition-colors ring-inset',
        active ? 'bg-indigo-600 text-white ring-indigo-600' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50',
      )}
    >
      {children}
    </button>
  )
}
