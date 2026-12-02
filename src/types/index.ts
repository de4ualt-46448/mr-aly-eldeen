export type Role = "student" | "teacher" | "admin" | "parent"

export interface User {
  id: string
  email: string
  full_name: string
  role: Role
  avatar_url?: string
  created_at: string
}

export interface AuthState {
  user: User | null
  loading: boolean
  authenticated: boolean
}

export interface ApiError {
  message: string
  status?: number
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
}
