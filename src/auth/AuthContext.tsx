import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler, tokenStore } from '../api/client'
import { authApi } from '../api/endpoints'
import type { AuthResponse } from '../api/types'
import { AuthContext, type AuthState } from './context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState(() => tokenStore.get())

  const { data: user, isLoading } = useQuery({
    queryKey: ['me', token],
    queryFn: authApi.me,
    enabled: !!token,
    staleTime: 60_000,
    retry: false,
  })

  const signOut = useCallback(() => {
    tokenStore.clear()
    setToken(null)
    queryClient.clear()
  }, [queryClient])

  useEffect(() => setUnauthorizedHandler(signOut), [signOut])

  const signIn = useCallback(
    (auth: AuthResponse) => {
      tokenStore.set(auth.token)
      queryClient.setQueryData(['me', auth.token], auth.user)
      setToken(auth.token)
    },
    [queryClient],
  )

  const value = useMemo<AuthState>(() => {
    const current = token ? (user ?? null) : null
    return {
      user: current,
      loading: !!token && isLoading,
      signIn,
      signOut,
      can: (permission) => !!current?.permissions.includes(permission),
      hasRole: (role) => !!current?.roles.includes(role),
    }
  }, [token, user, isLoading, signIn, signOut])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
