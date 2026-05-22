import type { ReactNode, FC } from 'react'
import { useAuth } from '../context/AuthContext'
import type { Role } from '../services/authService'

type Props = {
  children: ReactNode
  roles?: Role[]
  fallback?: ReactNode
}

export const ProtectedRoute: FC<Props> = ({ children, roles, fallback }) => {
  const { user, rol, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-600" />
      </div>
    )
  }

  if (!user) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="text-center py-20 text-gray-500">
        <p className="text-lg font-medium">Debes iniciar sesión para acceder</p>
      </div>
    )
  }

  if (roles && rol && !roles.includes(rol)) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p className="text-lg font-medium">No tienes permisos para acceder a esta sección</p>
      </div>
    )
  }

  return <>{children}</>
}
