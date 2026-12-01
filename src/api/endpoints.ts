import { http } from './client'
import type {
  AuthResponse,
  Comment,
  CurrentUser,
  DashboardSummary,
  HistoryEntry,
  Intervention,
  Page,
  Permission,
  PersonalSummary,
  Role,
  Ticket,
  TicketInput,
  TicketStatus,
  TicketSummary,
  User,
  UserSummary,
} from './types'

export interface TicketQuery {
  search?: string
  status?: string[]
  priority?: string[]
  category?: string
  type?: string
  assigneeId?: string
  unassigned?: boolean
  overdue?: boolean
  assignedToMe?: boolean
  mine?: boolean
  page?: number
  size?: number
  sort?: string
}

export const authApi = {
  login: (email: string, password: string) => http.post<AuthResponse>('/auth/login', { email, password }),
  register: (data: { firstName: string; lastName: string; email: string; password: string }) =>
    http.post<AuthResponse>('/auth/register', data),
  me: () => http.get<CurrentUser>('/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    http.put<void>('/auth/me/password', { currentPassword, newPassword }),
}

export const ticketApi = {
  search: (q: TicketQuery) => http.get<Page<TicketSummary>>('/tickets', { ...q }),
  get: (id: number) => http.get<Ticket>(`/tickets/${id}`),
  create: (data: TicketInput) => http.post<Ticket>('/tickets', data),
  update: (id: number, data: TicketInput) => http.put<Ticket>(`/tickets/${id}`, data),
  changeStatus: (id: number, status: TicketStatus, resolution?: string) =>
    http.patch<Ticket>(`/tickets/${id}/status`, { status, resolution }),
  assign: (id: number, assigneeId: number | null) => http.patch<Ticket>(`/tickets/${id}/assignee`, { assigneeId }),
  comments: (id: number) => http.get<Comment[]>(`/tickets/${id}/comments`),
  addComment: (id: number, body: string, internal: boolean) =>
    http.post<Comment>(`/tickets/${id}/comments`, { body, internal }),
  interventions: (id: number) => http.get<Intervention[]>(`/tickets/${id}/interventions`),
  logIntervention: (id: number, data: { description: string; timeSpentMinutes: number }) =>
    http.post<Intervention>(`/tickets/${id}/interventions`, data),
  history: (id: number) => http.get<HistoryEntry[]>(`/tickets/${id}/history`),
}

export const userApi = {
  search: (q: { search?: string; role?: string; enabled?: boolean; page?: number; size?: number }) =>
    http.get<Page<User>>('/users', { ...q }),
  supportStaff: () => http.get<UserSummary[]>('/users/support-staff'),
  create: (data: { firstName: string; lastName: string; email: string; password: string; roles: string[] }) =>
    http.post<User>('/users', data),
  update: (
    id: number,
    data: { firstName: string; lastName: string; email: string; roles: string[]; enabled: boolean },
  ) => http.put<User>(`/users/${id}`, data),
  resetPassword: (id: number, password: string) => http.put<void>(`/users/${id}/password`, { password }),
}

export const roleApi = {
  roles: () => http.get<Role[]>('/roles'),
  permissions: () => http.get<Permission[]>('/permissions'),
  updatePermissions: (id: number, permissions: string[]) =>
    http.put<Role>(`/roles/${id}/permissions`, { permissions }),
}

export const dashboardApi = {
  summary: () => http.get<DashboardSummary>('/dashboard/summary'),
  me: () => http.get<PersonalSummary>('/dashboard/me'),
}
