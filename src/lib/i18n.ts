export type Lang = "en"

export type TranslationKey =
  | "site.name"
  | "site.tagline"
  | "nav.home"
  | "nav.levels"
  | "nav.login"
  | "nav.logout"
  | "nav.dashboard_student"
  | "nav.teacher_dashboard"
  | "nav.admin_dashboard"
  | "hero.title"
  | "hero.subtitle"
  | "hero.start_learning"
  | "hero.browse_grades"
  | "stats.students"
  | "stats.lessons"
  | "stats.success_rate"
  | "stats.support"
  | "features.title"
  | "features.subtitle"
  | "features.interactive_lessons.title"
  | "features.interactive_lessons.desc"
  | "features.instant_tests.title"
  | "features.instant_tests.desc"
  | "features.progress_tracking.title"
  | "features.progress_tracking.desc"
    | "features.teacher_dashboard.title"
    | "features.teacher_dashboard.desc"
    | "cta.title"
  | "cta.subtitle"
  | "cta.button"
  | "grades.title"
  | "grades.subtitle"
  | "grades.term"
  | "grades.start_learning"
  | "levels.title"
  | "levels.subtitle"
  | "levels.choose_level"
  | "courses.title"
  | "courses.subtitle"
  | "courses.choose_course"
  | "courses.no_courses"
  | "lesson.back"
  | "lesson.lesson_not_found"
  | "lesson.no_lessons"
  | "lesson.back_to_grades"
  | "lesson.prev"
  | "lesson.next"
  | "lesson.finish"
  | "lesson.correct"
  | "lesson.incorrect"
  | "lesson.video_categories"
  | "lesson.watch_video"
  | "lesson.video_watched"
  | "lesson.homework"
  | "lesson.homework_done"
  | "lesson.exam"
  | "lesson.exam_done"
  | "lesson.open_google_sheet"
  | "dashboard.title"
  | "dashboard.subtitle"
  | "dashboard.upcoming_lesson"
  | "dashboard.next_lesson"
  | "dashboard.quick_actions"
  | "dashboard.start_lesson"
  | "dashboard.all_lessons"
  | "dashboard.recent_activity"
  | "dashboard.no_activity"
  | "dashboard.lessons_done"
  | "dashboard.videos_watched"
  | "dashboard.homework_done"
  | "dashboard.exams_done"
  | "admin.title"
  | "admin.subtitle"
  | "admin.account_isolation"
  | "admin.no_account_data_access"
  | "admin.howto"
  | "admin.create_admin"
  | "admin.enable_google"
  | "admin.run_schema"
  | "admin.back_home"
  | "admin.add_level"
  | "admin.add_course"
  | "admin.add_lesson"
  | "admin.add_video"
  | "admin.add_homework"
  | "admin.add_exam"
  | "admin.view_students"
  | "admin.student_progress"
  | "admin.cannot_see_password"
  | "admin.level_name"
  | "admin.course_name"
  | "admin.lesson_title"
  | "admin.video_name"
  | "admin.video_url"
  | "admin.homework_question"
  | "admin.google_sheet_url"
  | "admin.exam_title"
  | "login.title"
  | "login.subtitle"
  | "login.email"
  | "login.password"
  | "login.sign_in"
  | "login.signing_in"
  | "login.google"
  | "login.apple"
  | "login.apple_coming"
  | "login.no_account"
  | "login.create_account"
  | "login.success"
  | "login.welcome_back"
  | "login.failed"
  | "login.check_credentials"
  | "login.configure_supabase"
  | "login.google_failed"
  | "login.enable_google_provider"
  | "signup.title"
  | "signup.subtitle"
  | "signup.create_account"
  | "signup.start_journey"
  | "signup.full_name"
  | "signup.email"
  | "signup.password"
  | "signup.confirm_password"
  | "signup.student_name"
  | "signup.student_phone"
  | "signup.parent_phone"
  | "signup.relationship"
  | "signup.role"
  | "signup.create_account_btn"
  | "signup.creating"
  | "signup.have_account"
  | "signup.sign_in"
  | "signup.account_created"
  | "signup.welcome"
  | "signup.profile_failed"
  | "signup.signup_failed"
  | "signup.check_data"
  | "signup.mismatch_passwords"
  | "signup.complete_fields"
  | "signup.father"
  | "signup.mother"
  | "signup.other"
  | "signup.student"
  | "signup.parent"
  | "signup.teacher"
  | "common.language"
  | "common.english"
  | "common.loading"
  | "common.logout"
  | "common.back"
  | "common.required_field"
  | "supabase_banner.title"
  | "supabase_banner.desc"
  | "auth.remember_me"
  | "auth.forgot_password"
  | "auth.signing_in"
  | "auth.session_secure"
  | "auth.passwords_must_match"
  | "auth.passwords_match"
  | "auth.who_owns_number"
  | "auth.terms_required"
  | "auth.terms_required_desc"
  | "auth.passwords_do_not_match"
  | "auth.passwords_do_not_match_short"
  | "auth.i_accept"
  | "auth.terms"
  | "auth.and"
  | "auth.privacy"
  | "auth.account_ready"
  | "auth.reset_password"
  | "auth.reset_instructions"
  | "auth.enter_valid_email"
  | "auth.reset_sent"
  | "auth.reset_sent_desc"
  | "auth.reset_email_sent"
  | "auth.reset_check_email"
  | "auth.reset_if_not_received"
  | "auth.send_reset_link"
  | "auth.sending"
  | "auth.back_to_sign_in"

const translations: Record<Lang, Record<TranslationKey, string>> = {
  en: {
    "site.name": "Mr. Aly Eldeen",
    "site.tagline": "Math Learning Platform",
    "nav.home": "Home",
    "nav.levels": "Levels",
    "nav.login": "Login",
    "nav.logout": "Logout",
    "nav.dashboard_student": "Student Dashboard",
    "nav.teacher_dashboard": "Teacher Dashboard",
    "nav.admin_dashboard": "Admin Dashboard",
    "hero.title": "Math Learning Platform",
    "hero.subtitle":
      "Math curriculum for school grades. Interactive lessons, instant tests, and progress tracking.",
    "hero.start_learning": "Start Learning",
    "hero.browse_grades": "Browse Grades",
    "stats.students": "Students",
    "stats.lessons": "Lessons",
    "stats.success_rate": "Success Rate",
    "stats.support": "Support",
    "features.title": "Learning becomes easier when everything connects.",
    "features.subtitle": "A space where students can learn, practice, and improve — while teachers stay connected to every step of the journey.",
    "features.interactive_lessons.title": "Learn at your own pace",
    "features.interactive_lessons.desc":
      "Understand school topics through clear explanations, examples, and interactive learning materials.",
    "features.instant_tests.title": "Practice with purpose",
    "features.instant_tests.desc":
      "Put what you've learned into practice with assessments designed to test your understanding.",
    "features.progress_tracking.title": "See how far you've come",
    "features.progress_tracking.desc":
      "Keep track of your learning journey, completed work, and academic performance.",
    "features.teacher_dashboard.title": "Teaching, without the clutter",
    "features.teacher_dashboard.desc":
      "Give teachers a central space to organize classrooms, follow student performance, and manage learning activities.",
    "cta.title": "Your classroom, reimagined.",
    "cta.subtitle":
      "Whether you're here to teach or to learn, your next step starts here.",
    "cta.button": "Join the platform and make every learning session count.",
    "grades.title": "Choose Your Grade",
    "grades.subtitle": "Select the grade you study to start browsing lessons and tests.",
    "grades.term": "Term: First",
    "grades.start_learning": "Start Learning",
    "levels.title": "Choose Your Level",
    "levels.subtitle": "Select your year level to start browsing courses and lessons.",
    "levels.choose_level": "Choose Level",
    "courses.title": "Choose Your Course",
    "courses.subtitle": "Select a course to browse its lessons.",
    "courses.choose_course": "Choose Course",
    "courses.no_courses": "No courses available for this level yet.",
    "lesson.back": "Back to Grades",
    "lesson.lesson_not_found": "Lesson Not Found",
    "lesson.no_lessons": "No lessons found for this grade.",
    "lesson.back_to_grades": "Back to Grades",
    "lesson.prev": "Previous",
    "lesson.next": "Next",
    "lesson.finish": "Finish",
    "lesson.correct": "Correct!",
    "lesson.incorrect": "Incorrect.",
    "lesson.video_categories": "Video Categories",
    "lesson.watch_video": "Watch Video",
    "lesson.video_watched": "Video marked as watched",
    "lesson.homework": "Homework",
    "lesson.homework_done": "Homework marked as done",
    "lesson.exam": "Exam",
    "lesson.exam_done": "Exam marked as done",
    "lesson.open_google_sheet": "Open Google Sheet",
    "dashboard.title": "Student Dashboard",
    "dashboard.subtitle": "Your personal stats and academic progress",
    "dashboard.upcoming_lesson": "Upcoming Lesson",
    "dashboard.next_lesson": "Start Lesson",
    "dashboard.quick_actions": "Quick Actions",
    "dashboard.start_lesson": "Start a Lesson",
    "dashboard.all_lessons": "All Lessons",
    "dashboard.recent_activity": "Recent Activity",
    "dashboard.no_activity": "No activity yet.",
    "dashboard.lessons_done": "Lessons Done",
    "dashboard.videos_watched": "Videos Watched",
    "dashboard.homework_done": "Homework Done",
    "dashboard.exams_done": "Exams Done",
    "admin.title": "Admin Dashboard",
    "admin.subtitle": "Manage accounts and data isolation — no account sees another account's data.",
    "admin.account_isolation": "Account Isolation",
    "admin.no_account_data_access":
      "Each user sees only their own data; no account can view another account's data.",
    "admin.howto": "Instructions:",
    "admin.create_admin": "Create an admin account in Supabase and set its role to admin.",
    "admin.enable_google": "Enable the Google provider in Supabase authentication settings and add the redirect URL.",
    "admin.run_schema": "Run supabase/schema.sql in the Supabase SQL Editor to enable RLS policies.",
    "admin.back_home": "Back to Home",
    "admin.add_level": "Add Level",
    "admin.add_course": "Add Course",
    "admin.add_lesson": "Add Lesson",
    "admin.add_video": "Add Video Category",
    "admin.add_homework": "Add Homework",
    "admin.add_exam": "Add Exam",
    "admin.view_students": "View Students",
    "admin.student_progress": "Student Progress",
    "admin.cannot_see_password": "Admin cannot view student passwords.",
    "admin.level_name": "Level Name",
    "admin.course_name": "Course Name",
    "admin.lesson_title": "Lesson Title",
    "admin.video_name": "Video Name",
    "admin.video_url": "Video URL",
    "admin.homework_question": "Homework Question",
    "admin.google_sheet_url": "Google Sheet URL",
    "admin.exam_title": "Exam Title",
    "login.title": "Login",
    "login.subtitle": "Enter your account details to access your learning dashboard.",
    "login.email": "Email Address",
    "login.password": "Password",
    "login.sign_in": "Sign In",
    "login.signing_in": "Signing in...",
    "login.google": "Google",
    "login.apple": "Apple",
    "login.apple_coming": "This option is being prepared and will be available soon. You can use email or Google for now.",
    "login.no_account": "Don't have an account?",
    "login.create_account": "Create a new account",
    "login.success": "Logged in",
    "login.welcome_back": "Welcome back.",
    "login.failed": "Login failed",
    "login.check_credentials": "Check your email and password.",
    "login.configure_supabase": "For real activation, add Supabase credentials in the .env file.",
    "login.google_failed": "Google login failed",
    "login.enable_google_provider": "Enable the Google provider in Supabase and add the redirect URL in authentication settings.",
    "signup.title": "Create New Account",
    "signup.subtitle": "Join the platform and track your progress in math lessons.",
    "signup.create_account": "Create Account",
    "signup.start_journey": "Start your educational journey in one step",
    "signup.full_name": "Full Name",
    "signup.email": "Email Address",
    "signup.password": "Password",
    "signup.confirm_password": "Confirm Password",
    "signup.student_name": "Student Name",
    "signup.student_phone": "Student Phone Number",
    "signup.parent_phone": "Parent Phone Number",
    "signup.relationship": "This number is for",
    "signup.role": "Who is this user?",
    "signup.create_account_btn": "Create Account",
    "signup.creating": "Creating...",
    "signup.have_account": "Already have an account?",
    "signup.sign_in": "Sign In",
    "signup.account_created": "Account created",
    "signup.welcome": "Welcome to the platform.",
    "signup.profile_failed": "Account created. Failed to create profile; please review account settings later.",
    "signup.signup_failed": "Failed to create account",
    "signup.check_data": "Check your data.",
    "signup.mismatch_passwords": "Passwords do not match",
    "signup.complete_fields": "Please complete all fields",
    "signup.father": "Father",
    "signup.mother": "Mother",
    "signup.other": "Other",
    "signup.student": "Student",
    "signup.parent": "Parent",
    "signup.teacher": "Teacher",
    "common.language": "Language",
    "common.english": "English",
    "common.loading": "Loading...",
    "common.logout": "Logout",
    "common.back": "Back",
    "common.required_field": "Required field",
    "supabase_banner.title": "Supabase not configured",
    "supabase_banner.desc":
      "Supabase credentials have not been configured yet. To enable account creation and login, add real credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to the .env file, then run supabase/schema.sql in the Supabase dashboard.",
    "auth.remember_me": "Remember me",
    "auth.forgot_password": "Forgot password?",
    "auth.signing_in": "Signing in...",
    "auth.session_secure": "Session secured",
    "auth.passwords_must_match": "Passwords must match",
    "auth.passwords_match": "Passwords match",
    "auth.who_owns_number": "Who owns this number?",
    "auth.terms_required": "Terms required",
    "auth.terms_required_desc": "Please accept the terms and conditions to continue.",
    "auth.passwords_do_not_match": "Passwords do not match",
    "auth.passwords_do_not_match_short": "Passwords do not match",
    "auth.i_accept": "I accept the",
    "auth.terms": "Terms of Service",
    "auth.and": "and",
    "auth.privacy": "Privacy Policy",
    "auth.account_ready": "Account ready",
    "auth.reset_password": "Reset password",
    "auth.reset_instructions": "Enter the email address on your account and we will send you a link to reset your password.",
    "auth.enter_valid_email": "Please enter a valid email address.",
    "auth.reset_sent": "Reset email sent",
    "auth.reset_sent_desc": "If an account exists for this email, you will receive a reset link shortly.",
    "auth.reset_email_sent": "Reset link sent",
    "auth.reset_check_email": "Check your inbox for a link to reset your password.",
    "auth.reset_if_not_received": "If you don't see an email, check your spam folder or try again.",
    "auth.send_reset_link": "Send reset link",
    "auth.sending": "Sending...",
    "auth.back_to_sign_in": "Back to sign in",
  },
}

export function t(key: TranslationKey, lang: Lang): string {
  return translations[lang][key] ?? key
}
