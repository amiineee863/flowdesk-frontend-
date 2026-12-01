import { createBrowserRouter, RouterProvider } from 'react-router'
import { RequireAuth, RequirePermission } from './auth/RequireAuth'
import { Layout } from './components/Layout'
import AccountPage from './pages/AccountPage'
import RolesPage from './pages/admin/RolesPage'
import UsersPage from './pages/admin/UsersPage'
import DashboardPage from './pages/DashboardPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NewTicketPage from './pages/NewTicketPage'
import NotFoundPage from './pages/NotFoundPage'
import RegisterPage from './pages/RegisterPage'
import TicketDetailPage from './pages/TicketDetailPage'
import TicketsPage from './pages/TicketsPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: '/', element: <HomePage /> },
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
          { path: '/account', element: <AccountPage /> },
          { path: '/tickets', element: <TicketsPage /> },
          { path: '/tickets/new', element: <NewTicketPage /> },
          { path: '/tickets/:id', element: <TicketDetailPage /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
