import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../hooks/use-auth'
import { Login } from '../pages/login'
import { Partituras } from '../pages/partituras'
import { NovaPartitura } from '../pages/partituras/nova'
import { PartituraPdf } from '../pages/partituras/partitura-pdf'
import { Register } from '../pages/register'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth()
  return !isAuthenticated ? (
    <>{children}</>
  ) : (
    <Navigate to="/partituras" replace />
  )
}

export function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/partituras"
          element={
            <PrivateRoute>
              <Partituras />
            </PrivateRoute>
          }
        />
        <Route
          path="/partituras/:id/pdf"
          element={
            <PrivateRoute>
              <PartituraPdf />
            </PrivateRoute>
          }
        />
        <Route
          path="/partituras/nova"
          element={
            <PrivateRoute>
              <NovaPartitura />
            </PrivateRoute>
          }
        />
        <Route path="*" element={<Navigate to="/partituras" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
