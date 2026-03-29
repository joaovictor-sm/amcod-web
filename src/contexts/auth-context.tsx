import { createContext, useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'

interface User {
  sub: string
  role: 'admin' | 'user'
}

interface AuthContextData {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData)

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    const storedToken = localStorage.getItem('@amcod:token')
    if (storedToken) {
      const payload = JSON.parse(atob(storedToken.split('.')[1]))
      setUser({ sub: payload.sub, role: payload.role })
      setToken(storedToken)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const response = await api
      .post('auth/login', {
        json: { email, password },
      })
      .json<{ token: string }>()

    const payload = JSON.parse(atob(response.token.split('.')[1]))

    localStorage.setItem('@amcod:token', response.token)
    setToken(response.token)
    setUser({ sub: payload.sub, role: payload.role })
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('@amcod:token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isAdmin: user?.role === 'admin',
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
