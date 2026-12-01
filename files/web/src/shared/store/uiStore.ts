import { create } from 'zustand'

export interface UiState {
  toastMessage: string | null
  toastType: 'info' | 'success' | 'error'
  showToast: (
    message: string,
    type?: 'info' | 'success' | 'error',
  ) => void
  clearToast: () => void
}

export const useUiStore = create<UiState>((set) => ({
  toastMessage: null,
  toastType: 'info',
  showToast: (message, type = 'info') =>
    set({ toastMessage: message, toastType: type }),
  clearToast: () => set({ toastMessage: null }),
}))
