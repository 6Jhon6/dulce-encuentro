import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
  type FC,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { authService, type Role } from '../services/authService'

export type AuthState = {
  user: User | null
  rol: Role | null
  loading: boolean
}

type AuthContextValue = AuthState & {
  signUp: (email: string, password: string, nombre: string, rol?: Role) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    rol: null,
    loading: true,
  })

  useEffect(() => {
    const init = async () => {
      const session = await authService.getSession()
      if (session?.user) {
        const rol = await authService.getUserRole(session.user.id)
        setState({ user: session.user, rol, loading: false })
      } else {
        setState({ user: null, rol: null, loading: false })
      }
    }
    init()

    const { data: sub } = authService.onAuthStateChanged(async (session) => {
      if (session?.user) {
        const rol = await authService.getUserRole(session.user.id)
        setState({ user: session.user, rol, loading: false })
      } else {
        setState({ user: null, rol: null, loading: false })
      }
    })
    return () => sub?.subscription.unsubscribe()
  }, [])

  const signUp = async (email: string, password: string, nombre: string, rol?: Role) => {
    await authService.signUp(email, password, nombre, rol)
  }

  const signIn = async (email: string, password: string) => {
    await authService.signIn(email, password)
  }

  const signOut = async () => {
    await authService.signOut()
    setState({ user: null, rol: null, loading: false })
  }

  return (
    <AuthContext.Provider value={{ ...state, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}
