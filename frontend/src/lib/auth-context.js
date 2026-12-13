import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

export const authEnabled = !import.meta.env.DEV || import.meta.env.VITE_AUTH_ENABLED === 'true'

export const developmentUser = {
  id: null,
  email: 'development@localhost',
  display_name: 'Development User',
  role: 'export_manager',
  is_super_admin: false,
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
