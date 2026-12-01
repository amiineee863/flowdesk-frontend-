import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { ticketApi } from '../../api/endpoints'
import type { Ticket, TicketStatus } from '../../api/types'
import { useAuth } from '../../auth/context'
import { Alert, Button, Field, Modal, Textarea } from '../../components/ui'

const ORDER: TicketStatus[] = ['IN_PROGRESS', 'PENDING', 'RESOLVED', 'CLOSED', 'OPEN']

export function StatusActions({ ticket }: { ticket: Ticket }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [resolving, setResolving] = useState(false)
  const [resolution, setResolution] = useState('')
  const isRequester = ticket.requester.id === user?.id

  const change = useMutation({
    mutationFn: ({ status, resolution }: { status: TicketStatus; resolution?: string }) =>
      ticketApi.changeStatus(ticket.id, status, resolution),
    onSuccess: (updated) => {
      queryClient.setQueryData(['ticket', ticket.id], updated)
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setResolving(false)
      setResolution('')
    },
  })

  const labelFor = (status: TicketStatus) => {
    switch (status) {
      case 'IN_PROGRESS':
        return ticket.status === 'OPEN' ? 'Start work' : 'Resume work'
      case 'PENDING':
        return 'Wait for requester'
      case 'RESOLVED':
        return 'Resolve'
      case 'CLOSED':
        if (ticket.status === 'RESOLVED') return isRequester ? 'Confirm and close' : 'Close'
        return isRequester ? 'Cancel request' : 'Close'
      case 'OPEN':
        return ticket.status === 'RESOLVED' && isRequester ? 'Still not fixed' : 'Back to open'
    }
  }

  const transitions = ORDER.filter((s) => ticket.actions.transitions.includes(s))
  if (!transitions.length) return null

  return (
    <div className="space-y-2">
      {change.error && !resolving && <Alert>{change.error.message}</Alert>}
      <div className="flex flex-wrap gap-2">
        {transitions.map((status, i) => (
          <Button
            key={status}
            variant={i === 0 ? 'primary' : 'secondary'}
            loading={change.isPending && change.variables?.status === status}
            disabled={change.isPending}
            onClick={() => (status === 'RESOLVED' ? setResolving(true) : change.mutate({ status }))}
          >
            {labelFor(status)}
          </Button>
        ))}
      </div>

      <Modal open={resolving} title={`Resolve ${ticket.reference}`} onClose={() => setResolving(false)}>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault()
            change.mutate({ status: 'RESOLVED', resolution })
          }}
        >
          {change.error && <Alert>{change.error.message}</Alert>}
          <Field label="Resolution" hint="Explain what was done. The requester will see this.">
            <Textarea required rows={5} value={resolution} onChange={(e) => setResolution(e.target.value)} autoFocus />
          </Field>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setResolving(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={change.isPending}>
              Mark as resolved
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
