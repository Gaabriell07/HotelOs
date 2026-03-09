import { useState } from 'react'
import { Button } from '@heroui/react'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import type { LoginDto } from '../types'

export function LoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [form, setForm] = useState<LoginDto>({ email: '', password: '' })
  const [error, setError] = useState('')

  const { mutate: doLogin, isPending } = useMutation({
    mutationFn: authApi.login,
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken)
      navigate('/')
    },
    onError: () => {
      setError('Email o contraseña incorrectos')
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!form.email || !form.password) return
    doLogin(form)
  }

  return (
    <div className="login-page">
      <div className="login-card animate-slide-up">
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, #3b82f6, #00c97a)',
            borderRadius: 16,
            display: 'grid',
            placeItems: 'center',
            fontSize: 24,
            margin: '0 auto 16px',
          }}>
            <i className="fas fa-hotel" style={{ color: '#fff', fontSize: 22 }} />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 800, letterSpacing: 1, textTransform: 'uppercase' }}>
            HotelOS
          </div>
          <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', letterSpacing: 2, marginTop: 4 }}>
            SISTEMA DE RECEPCIÓN
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="recepcion@hotel.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
            />
          </div>

          {error && (
            <div style={{
              background: 'rgba(244,63,94,0.08)',
              border: '1px solid rgba(244,63,94,0.25)',
              borderRadius: 'var(--radius-md)',
              padding: '10px 14px',
              fontSize: 13,
              color: 'var(--color-occupied)',
              fontFamily: 'var(--font-mono)',
            }}>
              ⚠️ {error}
            </div>
          )}

          <Button
            type="submit"
            color="primary"
            fullWidth
            isLoading={isPending}
            style={{ fontFamily: 'var(--font-body)', fontWeight: 600, height: 46, marginTop: 8 }}
          >
            Ingresar al Sistema
          </Button>
        </form>

        <div style={{ marginTop: 24, textAlign: 'center', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
          Solo para recepcionistas autorizados
        </div>
      </div>
    </div>
  )
}
