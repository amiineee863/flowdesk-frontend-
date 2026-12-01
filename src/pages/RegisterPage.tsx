import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { ApiError } from '../api/client'
import { authApi } from '../api/endpoints'
import { useAuth } from '../auth/context'
import { Alert, Button, Field, Input } from '../components/ui'
import { AuthLayout } from './AuthLayout'

export default function RegisterPage() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' })

  const register = useMutation({
    mutationFn: () => authApi.register(form),
    onSuccess: (auth) => {
      signIn(auth)
      navigate('/', { replace: true })
    },
  })

  if (user) return <Navigate to="/" replace />

  const errors = register.error instanceof ApiError ? (register.error.fieldErrors ?? {}) : {}
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    register.mutate()
  }

  return (
    <AuthLayout title="Create your account" subtitle="Submit and follow your IT requests">
      <form onSubmit={submit} className="space-y-4">
        {register.error && !Object.keys(errors).length && <Alert>{register.error.message}</Alert>}
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" error={errors.firstName}>
            <Input required value={form.firstName} onChange={set('firstName')} />
          </Field>
          <Field label="Last name" error={errors.lastName}>
            <Input required value={form.lastName} onChange={set('lastName')} />
          </Field>
        </div>
        <Field label="Work email" error={errors.email}>
          <Input type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Password" error={errors.password} hint="At least 8 characters">
          <Input type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={set('password')} />
        </Field>
        <Button type="submit" className="w-full" loading={register.isPending}>
          Create account
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  )
}
