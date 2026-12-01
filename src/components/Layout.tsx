import clsx from 'clsx'
import { BarChart3, Home, KeyRound, LogOut, Menu, Plus, ShieldCheck, Ticket, Users, X } from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/context'
import { label } from '../lib/format'
import { Avatar } from './badges'

interface NavItem {
  to: string
  label: string
  icon: ComponentType<{ className?: string }>
  permission?: string
}

export function Layout() {
  const { user, can, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const [lastPath, setLastPath] = useState(location.pathname)
  if (lastPath !== location.pathname) {
    setLastPath(location.pathname)
    setOpen(false)
  }

  const items: NavItem[] = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/tickets', label: can('TICKET_READ_ALL') ? 'Tickets' : 'My requests', icon: Ticket },
    { to: '/dashboard', label: 'Dashboard', icon: BarChart3, permission: 'DASHBOARD_VIEW' },
    { to: '/admin/users', label: 'Users', icon: Users, permission: 'USER_MANAGE' },
    { to: '/admin/roles', label: 'Roles & permissions', icon: ShieldCheck, permission: 'ROLE_MANAGE' },
  ]

  const sidebar = (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <img src="/favicon.svg" alt="" className="size-8" />
        <span className="text-lg font-semibold text-white">FlowDesk</span>
      </div>

      {can('TICKET_CREATE') && (
        <div className="px-3 pb-2">
          <Link
            to="/tickets/new"
            className="flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500"
          >
            <Plus className="size-4" />
            New ticket
          </Link>
        </div>
      )}

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {items
          .filter((item) => !item.permission || can(item.permission))
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive ? 'bg-slate-800 text-white' : 'hover:bg-slate-800/60 hover:text-white',
                )
              }
            >
              <item.icon className="size-4.5" />
              {item.label}
            </NavLink>
          ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <Avatar name={user!.fullName} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{user!.fullName}</p>
            <p className="truncate text-xs text-slate-400">{user!.roles.map(label).join(', ')}</p>
          </div>
        </div>
        <div className="mt-1 flex gap-1">
          <NavLink
            to="/account"
            className="flex flex-1 items-center justify-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-slate-800 hover:text-white"
          >
            <KeyRound className="size-3.5" />
            Account
          </NavLink>
          <button
            onClick={signOut}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg px-2 py-1.5 text-xs hover:bg-slate-800 hover:text-white"
          >
            <LogOut className="size-3.5" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-full">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">{sidebar}</aside>

      <div
        className={clsx('fixed inset-0 z-40 lg:hidden', open ? 'pointer-events-auto' : 'pointer-events-none')}
        aria-hidden={!open}
      >
        <div
          className={clsx('absolute inset-0 bg-slate-900/50 transition-opacity', open ? 'opacity-100' : 'opacity-0')}
          onClick={() => setOpen(false)}
        />
        <div
          className={clsx(
            'absolute inset-y-0 left-0 w-64 transition-transform',
            open ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          {sidebar}
          <button onClick={() => setOpen(false)} className="absolute top-4 -right-10 text-white" aria-label="Close menu">
            <X className="size-6" />
          </button>
        </div>
      </div>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu className="size-5 text-slate-600" />
          </button>
          <span className="font-semibold text-slate-900">FlowDesk</span>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
