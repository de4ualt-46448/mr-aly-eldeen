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

export type LevelId = "middle1" | "middle2" | "middle3" | "senior1"

export interface Level {
  id: LevelId
  name_ar: string
  name_en: string
  order_index: number
}

export interface Course {
  id: string
  level_id: LevelId
  name: string
  description?: string
  created_by?: string
  created_at: string
}

export interface Lesson {
  id: string
  course_id?: string
  title: string
  content?: string
  order_index: number
  mcq?: {
    question: string
    options: string[]
    correctAnswer: number
    explanation: string
  }
}

export interface VideoCategory {
  id: string
  lesson_id: string
  name: string
  video_url: string
  order_index: number
}

export interface HomeworkQuestion {
  id: string
  lesson_id: string
  question: string
  google_sheet_url: string
  order_index: number
}

export interface Exam {
  id: string
  lesson_id: string
  title: string
  google_sheet_url: string
  order_index: number
}

export interface StudentProgress {
  id: string
  student_id: string
  lesson_id: string
  status: "not_started" | "in_progress" | "done"
  score?: number
  updated_at: string
}

export interface VideoWatchLog {
  id: string
  student_id: string
  video_category_id: string
  watched_at: string
}

export interface HomeworkSubmission {
  id: string
  student_id: string
  homework_question_id: string
  submitted_at: string
  google_sheet_response_url?: string
}

export interface ExamSubmission {
  id: string
  student_id: string
  exam_id: string
  submitted_at: string
  google_sheet_response_url?: string
}
