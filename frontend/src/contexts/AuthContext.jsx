import { createContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/auth.service'
import { registerAuthHandlers } from '../services/api'

export const AuthContext = createContext(null)

function getStoredTheme() {
  return localStorage.getItem('theme') || 'system'
}

export function AuthProvider({ children }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [theme, setTheme] = useState(getStoredTheme)

  const applyTheme = (nextTheme) => {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const resolvedTheme = nextTheme === 'system' ? (systemDark ? 'dark' : 'light') : nextTheme
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
    localStorage.setItem('theme', nextTheme)
    setTheme(nextTheme)
  }

  const clearAuth = () => {
    setUser(null)
    setIsAuthenticated(false)
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  const loadUser = async () => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      setIsLoading(false)
      return
    }

    try {
      const userData = await authService.getCurrentUser()
      setUser(userData.user)
      setIsAuthenticated(true)
      applyTheme(userData.user?.theme || getStoredTheme())
    } catch {
      clearAuth()
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    registerAuthHandlers({
      onAuthFailure: () => {
        clearAuth()
        navigate('/login')
      }
    })
    applyTheme(theme)
    void loadUser()
  }, [])

  const login = async (email, password, otpCode) => {
    const response = await authService.login({ email, password, otpCode })
    localStorage.setItem('accessToken', response.accessToken)
    localStorage.setItem('refreshToken', response.refreshToken)
    setUser(response.user)
    setIsAuthenticated(true)
    applyTheme(response.user?.theme || getStoredTheme())
    return response
  }

  const register = async (name, email, password) => authService.register({ name, email, password })

  const logout = async () => {
    try {
      await authService.logout()
    } finally {
      clearAuth()
    }
  }

  const refreshUser = async () => {
    const userData = await authService.getCurrentUser()
    setUser(userData.user)
    setIsAuthenticated(true)
    return userData
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      theme,
      login,
      register,
      logout,
      refreshUser,
      applyTheme
    }),
    [user, isAuthenticated, isLoading, theme]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
