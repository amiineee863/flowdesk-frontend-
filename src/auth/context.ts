import { createContext, useContext } from 'react'
import type { AuthResponse, CurrentUser } from '../api/types'

export interface AuthState {
  user: CurrentUser | null
  loading: boolean
  signIn: (auth: AuthResponse) => void
  signOut: () => void
  can: (permission: string) => boolean
  hasRole: (role: string) => boolean
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
