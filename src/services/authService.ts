import { supabase } from '../utils/supabase'
import type { User, Session } from '@supabase/supabase-js'

export type Role = 'admin' | 'empleado' | 'cliente'

export const authService = {
  async signUp(email: string, password: string, nombre: string, rol: Role = 'cliente') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre, rol } },
    })
    if (error) throw error

    if (data.user) {
      await supabase.from('perfiles').insert({
        id: data.user.id,
        email,
        nombre,
        rol,
      })
    }
    return data
  },

  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession(): Promise<Session | null> {
    const { data } = await supabase.auth.getSession()
    return data.session
  },

  async getCurrentUser(): Promise<User | null> {
    const { data } = await supabase.auth.getUser()
    return data.user
  },

  onAuthStateChanged(callback: (session: Session | null) => void) {
    return supabase.auth.onAuthStateChange((_event, session) => callback(session))
  },

  async getUserRole(userId: string): Promise<Role | null> {
    const { data, error } = await supabase
      .from('perfiles')
      .select('rol')
      .eq('id', userId)
      .single()
    if (error) return null
    return data.rol as Role
  },
}
