import { lazy, Suspense } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router'
import { RequireAuth, RequirePermission } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import { Spinner } from './components/ui'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'

const HomePage = lazy(() => import('./pages/HomePage'))
const TicketsPage = lazy(() => import('./pages/TicketsPage'))
const NewTicketPage = lazy(() => import('./pages/NewTicketPage'))
const TicketDetailPage = lazy(() => import('./pages/TicketDetailPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const UsersPage = lazy(() => import('./pages/admin/UsersPage'))
const RolesPage = lazy(() => import('./pages/admin/RolesPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))

function Lazy() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-24">
          <Spinner />
        </div>
      }
    >
      <Outlet />
    </Suspense>
  )
}

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          {
            element: <Lazy />,
            children: [
              { path: '/', element: <HomePage /> },
              { path: '/tickets', element: <TicketsPage /> },
              { path: '/tickets/new', element: <NewTicketPage /> },
              { path: '/tickets/:id', element: <TicketDetailPage /> },
              { path: '/account', element: <AccountPage /> },
              {
                element: <RequirePermission permission="DASHBOARD_VIEW" />,
                children: [{ path: '/dashboard', element: <DashboardPage /> }],
              },
              {
                element: <RequirePermission permission="USER_MANAGE" />,
                children: [{ path: '/admin/users', element: <UsersPage /> }],
              },
              {
                element: <RequirePermission permission="ROLE_MANAGE" />,
                children: [{ path: '/admin/roles', element: <RolesPage /> }],
              },
              { path: '*', element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
