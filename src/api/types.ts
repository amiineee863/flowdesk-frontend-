export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'PENDING' | 'RESOLVED' | 'CLOSED'
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
export type TicketType = 'INCIDENT' | 'SERVICE_REQUEST'
export type TicketCategory = 'HARDWARE' | 'SOFTWARE' | 'NETWORK' | 'ACCESS' | 'EMAIL' | 'OTHER'
export type TicketEventType =
  | 'CREATED'
  | 'UPDATED'
  | 'STATUS_CHANGED'
  | 'PRIORITY_CHANGED'
  | 'ASSIGNED'
  | 'UNASSIGNED'
  | 'COMMENTED'
  | 'INTERVENTION_LOGGED'

export interface Page<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface CurrentUser {
  id: number
  email: string
  firstName: string
  lastName: string
  fullName: string
  roles: string[]
  permissions: string[]
}

export interface AuthResponse {
  token: string
  tokenType: string
  expiresAt: string
  user: CurrentUser
}

export interface UserSummary {
  id: number
  fullName: string
  email: string
}

export interface User {
  id: number
  firstName: string
  lastName: string
  fullName: string
  email: string
  enabled: boolean
  roles: string[]
  createdAt: string
}

export interface TicketSummary {
  id: number
  reference: string
  title: string
  type: TicketType
  category: TicketCategory
  priority: TicketPriority
  status: TicketStatus
  requester: UserSummary
  assignee: UserSummary | null
  dueAt: string
  overdue: boolean
  createdAt: string
  updatedAt: string
}

export interface TicketActions {
  edit: boolean
  changePriority: boolean
  assign: boolean
  takeOver: boolean
  transitions: TicketStatus[]
  comment: boolean
  internalComment: boolean
  logIntervention: boolean
}

export interface Ticket extends TicketSummary {
  description: string
  resolution: string | null
  resolvedAt: string | null
  closedAt: string | null
  actions: TicketActions
}

export interface TicketInput {
  title: string
  description: string
  type: TicketType
  category: TicketCategory
  priority: TicketPriority
}

export interface Comment {
  id: number
  author: UserSummary
  body: string
  internal: boolean
  createdAt: string
}

export interface Intervention {
  id: number
  agent: UserSummary
  description: string
  timeSpentMinutes: number
  performedAt: string
  createdAt: string
}

export interface HistoryEntry {
  id: number
  type: TicketEventType
  actor: UserSummary
  oldValue: string | null
  newValue: string | null
  createdAt: string
}

export interface Role {
  id: number
  name: string
  description: string | null
  permissions: string[]
}

export interface Permission {
  id: number
  name: string
  description: string | null
}

export interface DashboardSummary {
  totals: {
    active: number
    unassigned: number
    overdue: number
    createdLast7Days: number
    resolvedLast7Days: number
    averageResolutionHours: number | null
    slaCompliance: number | null
  }
  byStatus: Record<TicketStatus, number>
  byPriority: Record<TicketPriority, number>
  byCategory: Record<TicketCategory, number>
  workload: {
    agentId: number
    name: string
    active: number
    overdue: number
    resolvedLast30Days: number
    minutesLast30Days: number
  }[]
  activity: { day: string; created: number; resolved: number }[]
}

export interface PersonalSummary {
  openRequests: number
  awaitingMyReply: number
  assignedToMe: number
  assignedOverdue: number
  resolvedByMeLast30Days: number
}
