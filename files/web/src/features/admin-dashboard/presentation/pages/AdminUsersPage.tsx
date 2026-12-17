import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  useAdminUsersQuery,
  useCreateAdminUserMutation,
  useDeleteAdminUserMutation,
  useUpdateAdminUserMutation,
} from '@/features/admin-dashboard/application/useAdminUsers'
import type {
  PublicUser,
  UpdateAdminUserPayload,
  UserRole,
} from '@/features/admin-dashboard/domain/adminUser.types'
import {
  createAdminUserSchema,
  updateAdminUserSchema,
  type CreateAdminUserSchemaValues,
  type UpdateAdminUserSchemaValues,
} from '@/features/admin-dashboard/domain/adminUserSchema'
import { ApiError } from '@/shared/api/axiosClient'
import EmptyState from '@/shared/ui/EmptyState'
import ErrorState from '@/shared/ui/ErrorState'
import Pagination from '@/shared/ui/Pagination'
import PasswordInput from '@/shared/ui/PasswordInput'

const USERS_PER_PAGE = 10

function formatApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return 'Terlalu banyak permintaan dalam waktu singkat. Silakan tunggu sebentar lalu coba lagi.'
    }
    return error.message || fallback
  }
  if (error instanceof Error) return error.message
  return fallback
}

interface UserFormModalProps {
  mode: 'create' | 'edit'
  editingUser: PublicUser | null
  isSubmitting: boolean
  submitError: string
  onClose: () => void
  onSubmitCreate: (values: CreateAdminUserSchemaValues) => Promise<void>
  onSubmitEdit: (
    user: PublicUser,
    values: UpdateAdminUserSchemaValues,
  ) => Promise<void>
}

function UserFormModal({
  mode,
  editingUser,
  isSubmitting,
  submitError,
  onClose,
  onSubmitCreate,
  onSubmitEdit,
}: UserFormModalProps) {
  const isEdit = mode === 'edit' && editingUser !== null

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateAdminUserSchemaValues | UpdateAdminUserSchemaValues>({
    resolver: zodResolver(
      isEdit ? updateAdminUserSchema : createAdminUserSchema,
    ),
    defaultValues: isEdit
      ? {
          fullName: editingUser.fullName,
          email: editingUser.email,
          password: '',
          role: editingUser.role,
        }
      : {
          fullName: '',
          email: '',
          password: '',
          role: 'warga',
        },
  })

  const handleFormSubmit = async (
    values: CreateAdminUserSchemaValues | UpdateAdminUserSchemaValues,
  ) => {
    try {
      if (isEdit) {
        await onSubmitEdit(editingUser, values as UpdateAdminUserSchemaValues)
      } else {
        await onSubmitCreate(values as CreateAdminUserSchemaValues)
      }
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409 || error.code === 'EMAIL_ALREADY_EXISTS') {
          setError('email', { type: 'server', message: error.message })
        }
        if (error.fieldErrors) {
          const validFields = ['fullName', 'email', 'password', 'role'] as const
          for (const field of validFields) {
            const messages = error.fieldErrors[field]
            if (messages && messages.length > 0) {
              setError(field, { type: 'server', message: messages[0] })
            }
          }
        }
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-modal-title"
        className="card max-w-lg w-full shadow-modal overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-line flex items-center justify-between gap-3 bg-surface">
          <h2 id="user-modal-title" className="heading-3">
            {isEdit ? 'Ubah Data Pengguna' : 'Tambah Pengguna Baru'}
          </h2>
          <button
            id="user-modal-close-btn"
            type="button"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Tutup modal pengguna"
            className="w-9 h-9 rounded-md text-muted hover:text-ink hover:bg-surface-subtle flex items-center justify-center cursor-pointer"
          >
            &times;
          </button>
        </div>

        <form
          id="admin-user-form"
          noValidate
          onSubmit={handleSubmit((values) => void handleFormSubmit(values))}
          className="p-6 space-y-4"
        >
          {submitError && (
            <div
              role="alert"
              className="p-3.5 rounded-md border border-danger/45 bg-danger-soft text-body-sm text-danger-ink"
            >
              {submitError}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="admin-user-fullname" className="form-label">
              Nama Lengkap <span className="form-required">*</span>
            </label>
            <input
              id="admin-user-fullname"
              type="text"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.fullName)}
              placeholder="Contoh: Siti Aminah"
              className={`input-field ${errors.fullName ? 'input-error' : ''}`}
              {...register('fullName')}
            />
            {errors.fullName && (
              <p role="alert" className="form-error">
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="admin-user-email" className="form-label">
              Alamat Email <span className="form-required">*</span>
            </label>
            <input
              id="admin-user-email"
              type="email"
              inputMode="email"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.email)}
              placeholder="Contoh: siti@example.com"
              className={`input-field ${errors.email ? 'input-error' : ''}`}
              {...register('email')}
            />
            {errors.email && (
              <p role="alert" className="form-error">
                {errors.email.message}
              </p>
            )}
          </div>

          <PasswordInput
            id="admin-user-password"
            label={
              isEdit ? 'Kata Sandi Baru (Opsional)' : 'Kata Sandi'
            }
            required={!isEdit}
            disabled={isSubmitting}
            placeholder={
              isEdit
                ? 'Kosongkan jika tidak ingin mengubah kata sandi'
                : 'Minimal 8 karakter, kombinasi huruf & angka'
            }
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />

          <div className="form-group">
            <label htmlFor="admin-user-role" className="form-label">
              Peran Akun <span className="form-required">*</span>
            </label>
            <select
              id="admin-user-role"
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.role)}
              className="select-field"
              {...register('role')}
            >
              <option value="warga">Warga (Masyarakat)</option>
              <option value="admin">Admin (Pengelola)</option>
            </select>
            {errors.role && (
              <p role="alert" className="form-error">
                {errors.role.message}
              </p>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              id="admin-user-cancel-btn"
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="btn btn-outline btn-sm"
            >
              Batal
            </button>
            <button
              id="admin-user-save-btn"
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary btn-sm"
            >
              {isSubmitting
                ? 'Menyimpan...'
                : isEdit
                  ? 'Simpan Perubahan'
                  : 'Tambah Pengguna'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function RoleLabel({ role }: { role: UserRole }) {
  if (role === 'admin') {
    return <span className="badge badge-verified">Admin</span>
  }
  return <span className="badge badge-neutral">Warga</span>
}

function AdminUsersPage() {
  const [page, setPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState('')

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null)
  const [editingUser, setEditingUser] = useState<PublicUser | null>(null)
  const [modalError, setModalError] = useState('')
  const [deletingUser, setDeletingUser] = useState<PublicUser | null>(null)
  const [feedbackBanner, setFeedbackBanner] = useState('')
  const [errorBanner, setErrorBanner] = useState('')

  const usersQuery = useAdminUsersQuery({
    page,
    limit: USERS_PER_PAGE,
    search: searchQuery,
  })
  const createMutation = useCreateAdminUserMutation()
  const updateMutation = useUpdateAdminUserMutation()
  const deleteMutation = useDeleteAdminUserMutation()

  useEffect(() => {
    if (!modalMode && !deletingUser) return undefined

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModalMode(null)
        setEditingUser(null)
        setDeletingUser(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [modalMode, deletingUser])

  const handleResetSearch = () => {
    setSearchQuery('')
    setPage(1)
  }

  const openCreateModal = () => {
    setModalError('')
    setEditingUser(null)
    setModalMode('create')
  }

  const openEditModal = (user: PublicUser) => {
    setModalError('')
    setEditingUser(user)
    setModalMode('edit')
  }

  const closeModal = () => {
    setModalMode(null)
    setEditingUser(null)
    setModalError('')
  }

  const handleCreateUser = async (values: CreateAdminUserSchemaValues) => {
    setModalError('')
    setErrorBanner('')
    try {
      const created = await createMutation.mutateAsync(values)
      setFeedbackBanner(
        `Pengguna "${created.fullName}" (${created.email}) berhasil ditambahkan.`,
      )
      closeModal()
    } catch (error) {
      setModalError(
        formatApiErrorMessage(error, 'Gagal menambahkan pengguna.'),
      )
      throw error
    }
  }

  const handleUpdateUser = async (
    user: PublicUser,
    values: UpdateAdminUserSchemaValues,
  ) => {
    setModalError('')
    setErrorBanner('')

    const payload: UpdateAdminUserPayload = {}
    if (values.fullName.trim() !== user.fullName) {
      payload.fullName = values.fullName.trim()
    }
    if (values.email.trim().toLowerCase() !== user.email.toLowerCase()) {
      payload.email = values.email.trim().toLowerCase()
    }
    if (values.password.trim() !== '') {
      payload.password = values.password
    }
    if (values.role !== user.role) {
      payload.role = values.role
    }

    if (Object.keys(payload).length === 0) {
      setModalError('Ubah minimal satu field sebelum menyimpan.')
      return
    }

    try {
      const updated = await updateMutation.mutateAsync({
        id: user.id,
        payload,
      })
      setFeedbackBanner(`Data pengguna "${updated.fullName}" berhasil diperbarui.`)
      closeModal()
    } catch (error) {
      setModalError(
        formatApiErrorMessage(error, 'Gagal memperbarui data pengguna.'),
      )
      throw error
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingUser) return
    setErrorBanner('')
    try {
      await deleteMutation.mutateAsync(deletingUser.id)
      setFeedbackBanner(`Pengguna "${deletingUser.fullName}" berhasil dihapus.`)
      setDeletingUser(null)
    } catch (error) {
      setErrorBanner(
        formatApiErrorMessage(error, 'Gagal menghapus pengguna.'),
      )
      setDeletingUser(null)
    }
  }

  const users = usersQuery.data?.data ?? []
  const meta = usersQuery.data?.meta
  const hasSearch = searchQuery.trim() !== ''

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-eyebrow text-teal">Manajemen Akses</p>
          <h1 className="heading-1 mt-0.5">Manajemen Pengguna</h1>
          <p className="text-body text-muted mt-1 max-w-2xl">
            Kelola akun warga dan pengelola (admin) yang terdaftar pada
            LaporWarga.
          </p>
        </div>

        <button
          id="admin-add-user-btn"
          type="button"
          onClick={openCreateModal}
          className="btn btn-primary shrink-0 self-start sm:self-auto"
        >
          Tambah Pengguna
        </button>
      </div>

      {feedbackBanner && (
        <div
          role="status"
          className="p-4 rounded-xl bg-success-soft border border-success/35 flex items-center justify-between gap-3 text-body-sm text-success-ink"
        >
          <span className="font-medium">{feedbackBanner}</span>
          <button
            type="button"
            onClick={() => setFeedbackBanner('')}
            aria-label="Tutup notifikasi"
            className="text-xs font-bold hover:underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {errorBanner && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-danger-soft border border-danger/35 flex items-center justify-between gap-3 text-body-sm text-danger-ink"
        >
          <span className="font-medium">{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner('')}
            aria-label="Tutup pesan error"
            className="text-xs font-bold hover:underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="bg-surface border border-line rounded-xl p-4 sm:p-5 space-y-3">
        <div className="form-group">
          <label htmlFor="admin-user-search-input" className="form-label">
            Cari Pengguna (Nama Lengkap atau Email)
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
            </span>
            <input
              id="admin-user-search-input"
              type="search"
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value)
                setPage(1)
              }}
              placeholder="Ketik nama lengkap atau email pengguna..."
              className="input-field pl-9 pr-9"
            />
            {hasSearch && (
              <button
                id="admin-user-clear-search-btn"
                type="button"
                onClick={handleResetSearch}
                aria-label="Bersihkan pencarian"
                className="absolute inset-y-0 right-2 my-auto w-7 h-7 rounded-xs text-muted hover:text-ink hover:bg-surface-subtle flex items-center justify-center cursor-pointer"
              >
                &times;
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
          <span>
            Menampilkan <strong className="text-ink">{users.length}</strong>{' '}
            {meta ? (
              <>
                dari <strong className="text-ink">{meta.totalItems}</strong>{' '}
              </>
            ) : null}
            pengguna
          </span>
          {hasSearch && (
            <button
              id="admin-user-reset-search-btn"
              type="button"
              onClick={handleResetSearch}
              className="font-semibold text-teal hover:text-teal-800 underline underline-offset-2 cursor-pointer"
            >
              Reset Pencarian
            </button>
          )}
        </div>
      </div>

      {usersQuery.isLoading && (
        <div
          role="status"
          className="bg-surface border border-line rounded-xl p-5 space-y-3 animate-pulse"
        >
          <div className="text-xs font-medium text-muted">
            Memuat daftar pengguna...
          </div>
          {[1, 2, 3, 4].map((row) => (
            <div
              key={row}
              className="h-12 rounded-md bg-surface-subtle border border-line"
            />
          ))}
        </div>
      )}

      {!usersQuery.isLoading && usersQuery.isError && (
        <ErrorState
          title="Gagal Memuat Daftar Pengguna"
          message={formatApiErrorMessage(
            usersQuery.error,
            'Terjadi kendala saat mengambil daftar pengguna.',
          )}
          onRetry={() => void usersQuery.refetch()}
        />
      )}

      {!usersQuery.isLoading && !usersQuery.isError && users.length === 0 && (
        <EmptyState
          title={hasSearch ? 'Pengguna Tidak Ditemukan' : 'Belum Ada Pengguna'}
          description={
            hasSearch
              ? 'Tidak ada pengguna dengan nama atau email yang cocok dengan kata kunci tersebut.'
              : 'Belum ada data pengguna yang tercatat.'
          }
          onReset={hasSearch ? handleResetSearch : undefined}
        />
      )}

      {!usersQuery.isLoading && !usersQuery.isError && users.length > 0 && (
        <div className="space-y-4">
          <div className="hidden md:block bg-surface border border-line rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left border-collapse">
                <thead>
                  <tr className="bg-surface-subtle border-b border-line text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="py-3.5 px-5">Nama Lengkap</th>
                    <th className="py-3.5 px-5">Email</th>
                    <th className="py-3.5 px-5">Peran</th>
                    <th className="py-3.5 px-5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-canvas/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-ink">
                        {user.fullName}
                      </td>
                      <td className="py-3.5 px-5 text-ink-secondary">
                        {user.email}
                      </td>
                      <td className="py-3.5 px-5">
                        <RoleLabel role={user.role} />
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            id={`edit-user-btn-${user.id}`}
                            type="button"
                            onClick={() => openEditModal(user)}
                            className="btn btn-outline btn-sm"
                          >
                            Ubah
                          </button>
                          <button
                            id={`delete-user-btn-${user.id}`}
                            type="button"
                            onClick={() => setDeletingUser(user)}
                            className="btn btn-outline btn-sm text-danger border-danger/35 hover:bg-danger-soft"
                          >
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 md:hidden">
            {users.map((user) => (
              <article
                key={user.id}
                className="bg-surface border border-line rounded-xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="heading-4 truncate">{user.fullName}</h3>
                    <p className="text-xs text-muted truncate mt-0.5">
                      {user.email}
                    </p>
                  </div>
                  <RoleLabel role={user.role} />
                </div>

                <div className="pt-2 border-t border-line flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(user)}
                    className="btn btn-outline btn-sm flex-1"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingUser(user)}
                    className="btn btn-outline btn-sm flex-1 text-danger border-danger/35 hover:bg-danger-soft"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <Pagination
              currentPage={meta.page}
              totalPages={meta.totalPages}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

      {modalMode && (
        <UserFormModal
          mode={modalMode}
          editingUser={editingUser}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          submitError={modalError}
          onClose={closeModal}
          onSubmitCreate={handleCreateUser}
          onSubmitEdit={handleUpdateUser}
        />
      )}

      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50">
          <div
            role="alertdialog"
            aria-modal="true"
            className="card p-6 max-w-md w-full shadow-modal space-y-4"
          >
            <h2 className="heading-3">Hapus Pengguna?</h2>
            <p className="text-body-sm text-muted">
              Akun <strong>{deletingUser.fullName}</strong> ({deletingUser.email}
              ) akan dihapus secara permanen.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                id="cancel-del-user-btn"
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => setDeletingUser(null)}
                className="btn btn-outline btn-sm"
              >
                Batal
              </button>
              <button
                id="confirm-del-user-btn"
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => void handleConfirmDelete()}
                className="btn btn-danger btn-sm"
              >
                {deleteMutation.isPending ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminUsersPage
