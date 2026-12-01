import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Wrench } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ticketApi } from '../../api/endpoints'
import type { Ticket } from '../../api/types'
import { Avatar } from '../../components/badges'
import { Alert, Button, EmptyState, Field, Input, Spinner, Textarea } from '../../components/ui'
import { formatDateTime, formatMinutes } from '../../lib/format'

export function Interventions({ ticket }: { ticket: Ticket }) {
  const queryClient = useQueryClient()
  const [description, setDescription] = useState('')
  const [minutes, setMinutes] = useState('30')
  const list = useQuery({
    queryKey: ['ticket', ticket.id, 'interventions'],
    queryFn: () => ticketApi.interventions(ticket.id),
  })

  const log = useMutation({
    mutationFn: () => ticketApi.logIntervention(ticket.id, { description: description.trim(), timeSpentMinutes: Number(minutes) }),
    onSuccess: () => {
      setDescription('')
      setMinutes('30')
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] })
    },
  })

  const total = list.data?.reduce((sum, i) => sum + i.timeSpentMinutes, 0) ?? 0

  const submit = (e: FormEvent) => {
    e.preventDefault()
    log.mutate()
  }

  return (
    <div>
      {list.isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : !list.data?.length ? (
        <EmptyState icon={<Wrench className="size-8" />} title="No work logged yet" />
      ) : (
        <>
          <ul className="divide-y divide-slate-100">
            {list.data.map((i) => (
              <li key={i.id} className="flex gap-3 px-5 py-4">
                <Avatar name={i.agent.fullName} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span>
                      <span className="font-medium text-slate-900">{i.agent.fullName}</span>
                      <span className="text-slate-500"> · {formatDateTime(i.performedAt)}</span>
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {formatMinutes(i.timeSpentMinutes)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm whitespace-pre-wrap text-slate-700">{i.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="border-t border-slate-100 px-5 py-3 text-right text-sm text-slate-500">
            Total time spent: <span className="font-medium text-slate-900">{formatMinutes(total)}</span>
          </p>
        </>
      )}

      {ticket.actions.logIntervention && (
        <form onSubmit={submit} className="space-y-3 border-t border-slate-100 p-5">
          {log.error && <Alert>{log.error.message}</Alert>}
          <Field label="Work performed">
            <Textarea rows={3} required value={description} onChange={(e) => setDescription(e.target.value)} />
          </Field>
          <div className="flex items-end justify-between gap-3">
            <Field label="Time spent (minutes)">
              <Input type="number" min={1} max={1440} required value={minutes} onChange={(e) => setMinutes(e.target.value)} className="w-32" />
            </Field>
            <Button type="submit" loading={log.isPending}>
              Log intervention
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
