import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken } from './api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  const [unreachable, setUnreachable] = useState(false)

  const loadUser = () => {
    if (!getToken()) return
    setLoading(true)
    setUnreachable(false)
    api
      .get('/auth/me')
      .then(setUser)
      .catch(err => {
        // Only a rejected token ends the session; an outage or cold start must not.
        if (err.status === 401) setToken(null)
        else setUnreachable(true)
      })
      .finally(() => setLoading(false))
  }

  useEffect(loadUser, [])

  const authenticate = async (path, body) => {
    const { user, token } = await api.post(path, body)
    setToken(token)
    setUser(user)
  }

  const value = {
    user,
    loading,
    unreachable,
    retry: loadUser,
    login: (email, password) => authenticate('/auth/login', { email, password }),
    register: (name, email, password) => authenticate('/auth/register', { name, email, password }),
    logout: () => {
      setToken(null)
      setUser(null)
      setUnreachable(false)
    },
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
