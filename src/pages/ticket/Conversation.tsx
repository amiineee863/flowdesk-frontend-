import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import clsx from 'clsx'
import { Lock, MessageSquare } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ticketApi } from '../../api/endpoints'
import type { Ticket } from '../../api/types'
import { Avatar } from '../../components/badges'
import { Alert, Button, EmptyState, Spinner, Textarea } from '../../components/ui'
import { formatDateTime, timeAgo } from '../../lib/format'

export function Conversation({ ticket }: { ticket: Ticket }) {
  const queryClient = useQueryClient()
  const [body, setBody] = useState('')
  const [internal, setInternal] = useState(false)
  const comments = useQuery({ queryKey: ['ticket', ticket.id, 'comments'], queryFn: () => ticketApi.comments(ticket.id) })

  const add = useMutation({
    mutationFn: () => ticketApi.addComment(ticket.id, body.trim(), internal),
    onSuccess: () => {
      setBody('')
      setInternal(false)
      queryClient.invalidateQueries({ queryKey: ['ticket', ticket.id] })
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
  })

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (body.trim()) add.mutate()
  }

  return (
    <div>
      {comments.isLoading ? (
        <div className="flex justify-center py-10">
          <Spinner />
        </div>
      ) : !comments.data?.length ? (
        <EmptyState icon={<MessageSquare className="size-8" />} title="No messages yet" />
      ) : (
        <ul className="space-y-4 p-5">
          {comments.data.map((c) => (
            <li key={c.id} className="flex gap-3">
              <Avatar name={c.author.fullName} />
              <div
                className={clsx(
                  'min-w-0 flex-1 rounded-lg px-4 py-3 ring-1',
                  c.internal ? 'bg-amber-50 ring-amber-200' : 'bg-slate-50 ring-slate-200',
                )}
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <span className="font-medium text-slate-900">{c.author.fullName}</span>
                  <span className="text-slate-500" title={formatDateTime(c.createdAt)}>
                    {timeAgo(c.createdAt)}
                  </span>
                  {c.internal && (
                    <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                      <Lock className="size-3" />
                      Internal note
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm whitespace-pre-wrap text-slate-700">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}

      {ticket.actions.comment && (
        <form onSubmit={submit} className="space-y-3 border-t border-slate-100 p-5">
          {add.error && <Alert>{add.error.message}</Alert>}
          <Textarea
            rows={3}
            placeholder={internal ? 'Internal note, only visible to the support team' : 'Write a reply...'}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className={clsx(internal && 'bg-amber-50/50 ring-amber-300')}
          />
          <div className="flex items-center justify-between gap-3">
            {ticket.actions.internalComment ? (
              <label className="inline-flex items-center gap-2 text-sm text-slate-600">
                <input
                  type="checkbox"
                  checked={internal}
                  onChange={(e) => setInternal(e.target.checked)}
                  className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Internal note
              </label>
            ) : (
              <span />
            )}
            <Button type="submit" loading={add.isPending} disabled={!body.trim()}>
              {internal ? 'Add note' : 'Send'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
