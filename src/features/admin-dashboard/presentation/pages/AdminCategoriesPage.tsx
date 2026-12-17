import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useOutletContext } from 'react-router-dom'
import {
  adminCategorySchema,
  type AdminCategorySchemaValues,
} from '@/features/admin-dashboard/domain/adminCategorySchema'
import type {
  AdminCategory,
  AdminOutletContext,
} from '@/features/admin-dashboard/domain/adminDashboard.types'

function AdminCategoriesPage() {
  const {
    reports,
    categories,
    isMutatingCategory,
    onAddCategory,
    onUpdateCategory,
    onDeleteCategory,
  } = useOutletContext<AdminOutletContext>()

  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(
    null,
  )
  const [confirmDeleteCat, setConfirmDeleteCat] =
    useState<AdminCategory | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminCategorySchemaValues>({
    resolver: zodResolver(adminCategorySchema),
    defaultValues: { name: '', description: '', hint: '' },
  })

  const handleStartEdit = (cat: AdminCategory) => {
    setEditingCategory(cat)
    reset({
      name: cat.name,
      description: cat.description,
      hint: cat.hint ?? '',
    })
  }

  const handleCancelEdit = () => {
    setEditingCategory(null)
    reset({ name: '', description: '', hint: '' })
  }

  const handleSaveCategory = async (data: AdminCategorySchemaValues) => {
    try {
      if (editingCategory) {
        await onUpdateCategory(editingCategory.id, data)
        setEditingCategory(null)
      } else {
        await onAddCategory(data)
      }
      reset({ name: '', description: '', hint: '' })
    } catch {
      // Pesan error ditampilkan melalui banner error admin
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-eyebrow text-teal">Master Data Pengaduan</p>
        <h1 className="heading-1 mt-0.5">Manajemen Kategori Laporan</h1>
        <p className="text-body text-muted mt-1 max-w-2xl">
          Tambah, ubah, atau hapus kategori permasalahan fasilitas umum yang
          digunakan pada formulir pelaporan warga.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          id="admin-add-category-form"
          noValidate
          onSubmit={handleSubmit((data) => {
            void handleSaveCategory(data)
          })}
          className="lg:col-span-5 bg-surface border border-line rounded-xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="heading-3">
              {editingCategory
                ? 'Ubah Kategori Laporan'
                : 'Tambah Kategori Baru'}
            </h2>
            {editingCategory && (
              <button
                id="admin-cancel-edit-category-btn"
                type="button"
                disabled={isMutatingCategory}
                onClick={handleCancelEdit}
                className="text-xs font-semibold text-muted hover:text-ink cursor-pointer"
              >
                Batal Ubah
              </button>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="admin-cat-name" className="form-label">
              Nama Kategori <span className="form-required">*</span>
            </label>
            <input
              id="admin-cat-name"
              type="text"
              disabled={isMutatingCategory}
              aria-invalid={Boolean(errors.name)}
              placeholder="Contoh: Rambu & Marka Jalan"
              className={`input-field ${errors.name ? 'input-error' : ''}`}
              {...register('name')}
            />
            {errors.name && (
              <p role="alert" className="form-error">
                {errors.name.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="admin-cat-desc" className="form-label">
              Deskripsi Cakupan <span className="form-required">*</span>
            </label>
            <textarea
              id="admin-cat-desc"
              rows={3}
              disabled={isMutatingCategory}
              aria-invalid={Boolean(errors.description)}
              placeholder="Jelaskan contoh permasalahan yang termasuk dalam kategori ini..."
              className={`textarea-field ${errors.description ? 'input-error' : ''}`}
              {...register('description')}
            />
            {errors.description && (
              <p role="alert" className="form-error">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="admin-cat-hint" className="form-label">
              Petunjuk Foto / Pelaporan (Opsional)
            </label>
            <input
              id="admin-cat-hint"
              type="text"
              disabled={isMutatingCategory}
              placeholder="Contoh: Foto kondisi kerusakan dengan patokan lokasi sekitar."
              className="input-field"
              {...register('hint')}
            />
          </div>

          <button
            id="admin-submit-category-btn"
            type="submit"
            disabled={isMutatingCategory}
            className="btn btn-primary btn-block"
          >
            {isMutatingCategory
              ? 'Menyimpan...'
              : editingCategory
                ? 'Simpan Perubahan Kategori'
                : 'Simpan Kategori'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-surface border border-line rounded-xl divide-y divide-line">
          {categories.map((cat) => {
            const usedCount = reports.filter(
              (r) =>
                r.categorySlug === cat.id ||
                (cat.slug && r.categorySlug === cat.slug),
            ).length

            return (
              <div
                key={cat.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h3 className="heading-4">{cat.name}</h3>
                    <span className="text-xs font-medium text-muted">
                      ({usedCount} laporan)
                    </span>
                  </div>
                  <p className="text-body-sm text-muted">{cat.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                  <button
                    id={`edit-cat-btn-${cat.id}`}
                    type="button"
                    disabled={isMutatingCategory}
                    onClick={() => handleStartEdit(cat)}
                    className="btn btn-outline btn-sm"
                  >
                    Ubah
                  </button>

                  {usedCount === 0 && (
                    <button
                      id={`delete-cat-btn-${cat.id}`}
                      type="button"
                      disabled={isMutatingCategory}
                      onClick={() => setConfirmDeleteCat(cat)}
                      className="btn btn-outline btn-sm text-danger border-danger/35 hover:bg-danger-soft"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {confirmDeleteCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50">
          <div
            role="alertdialog"
            aria-modal="true"
            className="card p-6 max-w-md w-full shadow-modal space-y-4"
          >
            <h2 className="heading-3">Hapus Kategori?</h2>
            <p className="text-body-sm text-muted">
              Kategori <strong>{confirmDeleteCat.name}</strong> akan dihapus
              secara permanen dari daftar kategori.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                id="cancel-del-cat-btn"
                type="button"
                disabled={isMutatingCategory}
                onClick={() => setConfirmDeleteCat(null)}
                className="btn btn-outline btn-sm"
              >
                Batal
              </button>
              <button
                id="confirm-del-cat-btn"
                type="button"
                disabled={isMutatingCategory}
                onClick={() => {
                  const targetId = confirmDeleteCat.id
                  void onDeleteCategory(targetId)
                    .catch(() => {})
                    .finally(() => {
                      if (editingCategory?.id === targetId) {
                        handleCancelEdit()
                      }
                      setConfirmDeleteCat(null)
                    })
                }}
                className="btn btn-danger btn-sm"
              >
                {isMutatingCategory ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminCategoriesPage
