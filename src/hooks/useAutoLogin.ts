import { useEffect, useState } from 'react'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'

/**
 * Automatically logs in on app startup using credentials from .env
 * (VITE_AUTO_EMAIL / VITE_AUTO_PASSWORD).
 *
 * - If a valid token is already stored in localStorage, skips the login call.
 * - On 401 errors from the API, it will re-authenticate automatically.
 * - Returns `ready: false` while authenticating so the app can show a loading state.
 */
export function useAutoLogin() {
  const { token, setAuth } = useAuthStore()
  const [ready, setReady]   = useState(!!token) // already logged in → ready immediately
  const [error, setError]   = useState<string | null>(null)

  useEffect(() => {
    if (token) {
      setReady(true)
      return
    }

    const email    = import.meta.env.VITE_AUTO_EMAIL    as string | undefined
    const password = import.meta.env.VITE_AUTO_PASSWORD as string | undefined

    if (!email || !password) {
      setError('Faltan VITE_AUTO_EMAIL y VITE_AUTO_PASSWORD en .env')
      setReady(true) // let app render so error is visible
      return
    }

    authApi
      .login({ email, password })
      .then(({ accessToken, user }) => {
        setAuth(user, accessToken)
        setReady(true)
      })
      .catch(() => {
        setError('Error al autenticar con el servidor. Verifica las credenciales en .env')
        setReady(true)
      })
  }, []) // run once on mount

  return { ready, error }
}
