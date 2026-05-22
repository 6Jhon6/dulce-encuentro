import { type FC } from 'react'
import { useAuth } from '../context/AuthContext'
import { AlertasStockPanel } from './admin/AlertasStockPanel'
import { ProductosPanel } from './admin/ProductosPanel'

export const Dashboard: FC = () => {
  const { user, rol, signOut } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <span className="text-xl">☕</span>
              <h1 className="text-lg font-bold text-gray-800">Dulce Encuentro</h1>
              {rol && (
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-700 capitalize">
                  {rol}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-500 hidden sm:block">
                {user?.email}
              </span>
              <button
                onClick={signOut}
                className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Contenido */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <section>
          <ProductosPanel />
        </section>

        <section>
          <AlertasStockPanel />
        </section>
      </main>
    </div>
  )
}
