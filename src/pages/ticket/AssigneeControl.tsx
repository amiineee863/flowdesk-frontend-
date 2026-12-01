import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ticketApi, userApi } from '../../api/endpoints'
import type { Ticket } from '../../api/types'
import { useAuth } from '../../auth/context'
import { Avatar } from '../../components/badges'
import { Button, Select } from '../../components/ui'

export function AssigneeControl({ ticket }: { ticket: Ticket }) {
  const { user, can } = useAuth()
  const queryClient = useQueryClient()
  const agents = useQuery({ queryKey: ['support-staff'], queryFn: userApi.supportStaff, enabled: ticket.actions.assign })

  const assign = useMutation({
    mutationFn: (assigneeId: number | null) => ticketApi.assign(ticket.id, assigneeId),
    onSuccess: (updated) => {
      queryClient.setQueryData(['ticket', ticket.id], updated)
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })

  const mine = ticket.assignee?.id === user?.id
  const canRelease = mine && can('TICKET_ASSIGN_SELF') && ticket.status !== 'CLOSED'

  if (ticket.actions.assign) {
    return (
      <div className="space-y-1">
        <Select
          value={ticket.assignee?.id ?? ''}
          disabled={assign.isPending}
          onChange={(e) => assign.mutate(e.target.value ? Number(e.target.value) : null)}
          aria-label="Assignee"
        >
          <option value="">Unassigned</option>
          {ticket.assignee && !agents.data?.some((a) => a.id === ticket.assignee!.id) && (
            <option value={ticket.assignee.id}>{ticket.assignee.fullName}</option>
          )}
          {agents.data?.map((a) => (
            <option key={a.id} value={a.id}>
              {a.fullName}
              {a.id === user?.id ? ' (me)' : ''}
            </option>
          ))}
        </Select>
        {assign.error && <p className="text-xs text-rose-600">{assign.error.message}</p>}
      </div>
    )
  }

  return (
    <div className="flex items-center justify-between gap-2">
      {ticket.assignee ? (
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={ticket.assignee.fullName} size="sm" />
          <span className="truncate text-sm text-slate-700">{ticket.assignee.fullName}</span>
        </div>
      ) : (
        <span className="text-sm text-slate-400">Not assigned yet</span>
      )}
      {ticket.actions.takeOver && (
        <Button variant="secondary" className="px-2.5 py-1 text-xs" loading={assign.isPending} onClick={() => assign.mutate(user!.id)}>
          Assign to me
        </Button>
      )}
      {canRelease && (
        <Button variant="ghost" className="px-2.5 py-1 text-xs" loading={assign.isPending} onClick={() => assign.mutate(null)}>
          Release
        </Button>
      )}
    </div>
  )
}
