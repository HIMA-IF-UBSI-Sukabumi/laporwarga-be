import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { useLoginMutation } from '@/features/auth/application/useLoginForm'
import {
  loginSchema,
  type LoginSchemaValues,
} from '@/features/auth/domain/authValidator'
import AuthShell from '@/features/auth/presentation/components/AuthShell'
import PasswordInput from '@/shared/ui/PasswordInput'

function LoginPage() {
  const [authError, setAuthError] = useState('')
  const [uiPreviewNotice, setUiPreviewNotice] = useState('')

  const loginMutation = useLoginMutation()
  const isLoading = loginMutation.isPending

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginSchemaValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const runLoginAttempt = async (
    values: LoginSchemaValues,
    simulateCredentialError = false,
  ) => {
    setAuthError('')
    setUiPreviewNotice('')

    if (simulateCredentialError) {
      setValue('password', '')
      setAuthError(
        'Email atau kata sandi yang Anda masukkan tidak sesuai. Silakan periksa kembali ejaan email dan kata sandi Anda.',
      )
      return
    }

    try {
      await loginMutation.mutateAsync(values)
      setValue('password', '')
      setUiPreviewNotice(
        'Format email dan kata sandi valid. Halaman masuk ini masih berupa UI Sementara (belum terhubung ke backend Auth), sehingga tidak ada sesi login palsu atau kata sandi yang disimpan.',
      )
    } catch (error) {
      setValue('password', '')
      setAuthError(
        error instanceof Error
          ? error.message
          : 'Email atau kata sandi yang Anda masukkan tidak sesuai.',
      )
    }
  }

  return (
    <AuthShell
      eyebrow="Autentikasi Pengguna"
      title="Masuk ke Akun LaporWarga"
      subtitle={
        <p>
          Belum memiliki akun warga?{' '}
          <Link
            id="login-to-register-link"
            to="/daftar"
            className="font-semibold text-teal hover:text-teal-800 underline underline-offset-2"
          >
            Daftar akun baru
          </Link>
        </p>
      }
    >
      <form
        id="login-form"
        noValidate
        onSubmit={handleSubmit((values) => void runLoginAttempt(values, false))}
        className="space-y-5"
      >
        {authError && (
          <div
            role="alert"
            className="p-4 rounded-md border border-danger/45 bg-danger-soft space-y-1"
          >
            <p className="text-sm font-bold text-danger-ink">Gagal Masuk</p>
            <p className="text-body-sm text-danger-ink">{authError}</p>
          </div>
        )}

        {uiPreviewNotice && (
          <div
            role="status"
            aria-live="polite"
            className="p-4 rounded-md border border-teal-200 bg-teal-50 space-y-1"
          >
            <p className="text-sm font-bold text-teal-800">
              Mode Antarmuka Sementara
            </p>
            <p className="text-body-sm text-teal-900">{uiPreviewNotice}</p>
          </div>
        )}

        <div className="form-group">
          <label htmlFor="login-email-input" className="form-label">
            Alamat Email <span className="form-required">*</span>
          </label>
          <input
            id="login-email-input"
            type="email"
            inputMode="email"
            autoComplete="email"
            disabled={isLoading}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            placeholder="Contoh: nama.warga@email.com"
            className={`input-field ${errors.email ? 'input-error' : ''}`}
            {...register('email')}
          />
          {errors.email && (
            <p id="login-email-error" role="alert" className="form-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password-input"
          label="Kata Sandi"
          disabled={isLoading}
          placeholder="Masukkan kata sandi Anda"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <div className="pt-1 space-y-3">
          <button
            id="login-submit-btn"
            type="submit"
            disabled={isLoading}
            className="btn btn-primary btn-lg btn-block"
          >
            {isLoading && (
              <span
                aria-hidden="true"
                className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"
              />
            )}
            <span>{isLoading ? 'Memproses...' : 'Masuk'}</span>
          </button>

          <button
            id="login-simulate-error-btn"
            type="button"
            disabled={isLoading}
            onClick={handleSubmit((values) => void runLoginAttempt(values, true))}
            className="btn btn-outline btn-sm btn-block text-danger border-danger/35 hover:bg-danger-soft"
          >
            Uji Tampilan Error Kredensial
          </button>
        </div>

        <div className="pt-4 border-t border-line space-y-2.5 text-xs text-muted">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>Belum punya akun LaporWarga?</span>
            <Link
              id="login-bottom-register-link"
              to="/daftar"
              className="font-semibold text-navy hover:text-teal transition-colors"
            >
              Buat Akun Warga &rarr;
            </Link>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-line/70">
            <span>Mode Pratinjau UI (Tanpa Sesi Login):</span>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                id="login-preview-user-dashboard-link"
                to="/dashboard"
                className="font-semibold text-teal hover:text-teal-800 transition-colors"
              >
                Dashboard Warga &rarr;
              </Link>
              <Link
                id="login-preview-admin-dashboard-link"
                to="/admin"
                className="font-semibold text-navy hover:text-teal transition-colors"
              >
                Dashboard Admin &rarr;
              </Link>
            </div>
          </div>
        </div>
      </form>
    </AuthShell>
  )
}

export default LoginPage
