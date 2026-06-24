import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { api, ApiError } from "@/lib/api"

interface User {
  id: string
  email: string
  full_name: string
  role: string
  phone?: string
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: { email: string; full_name: string; password: string; role?: string; phone?: string }) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Check existing session on mount
  useEffect(() => {
    api.me()
      .then((res) => {
        if (res.success && res.data) setUser(res.data)
      })
      .catch(() => {
        // Silencioso en caso de no estar autenticado
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password)
    if (res.success && res.data) {
      setUser(res.data.user)
    } else {
      throw new Error(res.error || "Login failed")
    }
  }, [])

  const register = useCallback(async (data: { email: string; full_name: string; password: string; role?: string; phone?: string }) => {
    const res = await api.register(data)
    if (res.success && res.data) {
      setUser(res.data.user)
    } else {
      throw new Error(res.error || "Registration failed")
    }
  }, [])

  const logout = useCallback(() => {
    api.logout()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
