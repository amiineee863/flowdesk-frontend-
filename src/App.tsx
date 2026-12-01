import { createBrowserRouter, RouterProvider } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    element: <RequireAuth />,
    children: [{ path: '/', element: <div className="p-8">Signed in</div> }],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
