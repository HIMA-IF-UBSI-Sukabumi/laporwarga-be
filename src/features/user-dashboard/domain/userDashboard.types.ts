export interface UserProfile {
  id: string
  fullName: string
  initials: string
  email: string
  role: 'warga' | 'admin'
  roleLabel: string
  joinedAt: string
}
