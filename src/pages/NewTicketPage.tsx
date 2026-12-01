import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { ticketApi } from '../api/endpoints'
import { TicketForm } from '../components/TicketForm'
import { Card, PageHeader } from '../components/ui'

export default function NewTicketPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const create = useMutation({
    mutationFn: ticketApi.create,
    onSuccess: (ticket) => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      navigate(`/tickets/${ticket.id}`)
    },
  })

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="New ticket" subtitle="Describe your issue or request, the support team will get back to you." />
      <Card className="p-6">
        <TicketForm
          submitLabel="Submit ticket"
          pending={create.isPending}
          error={create.error}
          onSubmit={(data) => create.mutate(data)}
          onCancel={() => navigate(-1)}
        />
      </Card>
    </div>
  )
}
