export type Lang = "ar" | "en"

export type TranslationKey =
  | "site.name"
  | "site.tagline"
  | "nav.home"
  | "nav.grades"
  | "nav.certificates"
  | "nav.login"
  | "nav.logout"
  | "nav.dashboard_student"
  | "nav.teacher_classes"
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
  | "features.certificates.title"
  | "features.certificates.desc"
  | "features.arabic.title"
  | "features.arabic.desc"
  | "testimonials.title"
  | "testimonials.subtitle"
  | "cta.title"
  | "cta.subtitle"
  | "cta.button"
  | "grades.title"
  | "grades.subtitle"
  | "grades.term"
  | "grades.start_learning"
  | "lesson.back"
  | "lesson.lesson_not_found"
  | "lesson.no_lessons"
  | "lesson.back_to_grades"
  | "lesson.prev"
  | "lesson.next"
  | "lesson.finish"
  | "lesson.correct"
  | "lesson.incorrect"
  | "dashboard.title"
  | "dashboard.subtitle"
  | "dashboard.view_certificates"
  | "dashboard.upcoming_lesson"
  | "dashboard.next_lesson"
  | "dashboard.quick_actions"
  | "dashboard.start_lesson"
  | "dashboard.teacher_dashboard"
  | "dashboard.my_certificates"
  | "dashboard.all_lessons"
  | "dashboard.recent_activity"
  | "dashboard.no_activity"
  | "admin.title"
  | "admin.subtitle"
  | "admin.account_isolation"
  | "admin.no_account_data_access"
  | "admin.howto"
  | "admin.create_admin"
  | "admin.enable_google"
  | "admin.run_schema"
  | "admin.back_home"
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
  | "common.language"
  | "common.english"
  | "common.arabic"
  | "common.loading"
  | "common.logout"
  | "common.back"
  | "common.required_field"
  | "supabase_banner.title"
  | "supabase_banner.desc"

const translations: Record<Lang, Record<TranslationKey, string>> = {
  ar: {
    "site.name": "السيد Aly Eldeen",
    "site.tagline": "منصة التعلم الرياضي",
    "nav.home": "الرئيسية",
    "nav.grades": "الصفوف",
    "nav.certificates": "الشهادات",
    "nav.login": "تسجيل الدخول",
    "nav.logout": "خروج",
    "nav.dashboard_student": "لوحة الطالب",
    "nav.teacher_classes": "إدارة الفصول",
    "nav.admin_dashboard": "لوحة الأدمن",
    "hero.title": "المنصة الرائدة للتعلم الرياضي",
    "hero.subtitle":
      "منهج رياضيات للصفوف الأولى والثانية والثالثة الإعدادية، شرح تفاعلي، اختبارات فورية، وشهادات معتمدة عند الإكمال.",
    "hero.start_learning": "ابدأ التعلم",
    "hero.browse_grades": "استعرض الصفوف",
    "stats.students": "الطلاب",
    "stats.lessons": "الدروس",
    "stats.success_rate": "معدل النجاح",
    "stats.support": "الدعم",
    "features.title": "لماذا تختار منصتنا؟",
    "features.subtitle": "كل ما يحتاجه الطالب والمعلم في مكان واحد",
    "features.interactive_lessons.title": "دروس تفاعلية",
    "features.interactive_lessons.desc":
      "شرح مبسط لمنهج الصفوف الإعدادية مع أمثلة تطبيقية وتمارين.",
    "features.instant_tests.title": "اختبارات فورية",
    "features.instant_tests.desc":
      "أسئلة اختيار من متعدد مع تغذية راجعة فورية بعد كل إجابة.",
    "features.progress_tracking.title": "تتبع التقدم",
    "features.progress_tracking.desc":
      "افحص دروسك المنجزة ومتوسط درجاتك وشهاداتك أولاً بأول.",
    "features.teacher_dashboard.title": "لوحة المعلم",
    "features.teacher_dashboard.desc":
      "إدارة الفصول الدراسية ومتابعة تقدم الطلاب وإنجازاتهم.",
    "features.certificates.title": "شهادات إتمام",
    "features.certificates.desc":
      "احصل على شهادة عند إكمال الدروس والاختبارات بنجاح.",
    "features.arabic.title": "عربية بالكامل",
    "features.arabic.desc": "منصة باللغة العربية مع واجهة من اليمين إلى اليسار (RTL).",
    "testimonials.title": "آراء المستفيدين",
    "testimonials.subtitle": "",
    "cta.title": "مستعد للبدء؟",
    "cta.subtitle":
      "اختر صفك وابدأ درسك الأول الآن، التسجيل مجاني ومفتوح للجميع.",
    "cta.button": "اختر صفك الدراسي",
    "grades.title": "اختر صفك الدراسي",
    "grades.subtitle":
      "اختر الصف الذي تدرس فيه لبدء استعراض الدروس والاختبارات.",
    "grades.term": "الفصل الدراسي: الأول",
    "grades.start_learning": "ابدأ التعلم",
    "lesson.back": "العودة للصفوف",
    "lesson.lesson_not_found": "الدرس غير موجود",
    "lesson.no_lessons": "لم يتم العثور على دروس لهذا الصف.",
    "lesson.back_to_grades": "العودة إلى الصفوف",
    "lesson.prev": "السابق",
    "lesson.next": "التالي",
    "lesson.finish": "إنهاء",
    "lesson.correct": "إجابة صحيحة!",
    "lesson.incorrect": "إجابة غير صحيحة.",
    "dashboard.title": "لوحة الطالب",
    "dashboard.subtitle": "إحصائياتك الشخصية وتقدمك الدراسي",
    "dashboard.view_certificates": "عرض الشهادات",
    "dashboard.upcoming_lesson": "الدرس القادم",
    "dashboard.next_lesson": "ابدأ الدرس",
    "dashboard.quick_actions": "إجراءات سريعة",
    "dashboard.start_lesson": "ابدأ درساً",
    "dashboard.teacher_dashboard": "لوحة المعلم",
    "dashboard.my_certificates": "شهاداتي",
    "dashboard.all_lessons": "جميع الدروس",
    "dashboard.recent_activity": "النشاط الأخير",
    "dashboard.no_activity": "لا نشاط بعد.",
    "admin.title": "لوحة الأدمن",
    "admin.subtitle": "إدارة الحسابات وعزل البيانات — لا يرى حساب بيانات حساب آخر.",
    "admin.account_isolation": "فصل الحسابات",
    "admin.no_account_data_access":
      "كل مستخدم يرى بياناته الخاصة فقط؛ لا يستطيع أي حساب الاطلاع على بيانات حساب آخر غير حسابه.",
    "admin.howto": "للتعليمات:",
    "admin.create_admin": "أنشئ حساب الأدمن في Supabase وحدد دوره كـ admin.",
    "admin.enable_google":
      "فعّل موفر Google في Supabase من إعدادات المصادقة وأضف رابط إعادة التوجيه.",
    "admin.run_schema": "نفذ ملف supabase/schema.sql في محرر SQL في Supabase لتفعيل سياسات RLS.",
    "admin.back_home": "العودة للرئيسية",
    "login.title": "تسجيل الدخول",
    "login.subtitle": "أدخل بيانات حسابك للوصول إلى لوحتك التعليمية.",
    "login.email": "البريد الإلكتروني",
    "login.password": "كلمة المرور",
    "login.sign_in": "تسجيل الدخول",
    "login.signing_in": "جاري الدخول...",
    "login.google": "Google",
    "login.apple": "Apple",
    "login.apple_coming": "هذا الخيار قيد التجهيز وسيتوفر قريباً. يمكنك استخدام البريد الإلكتروني أو جوجل في الوقت الحالي.",
    "login.no_account": "ليس لديك حساب؟",
    "login.create_account": "أنشئ حساباً جديداً",
    "login.success": "تم تسجيل الدخول",
    "login.welcome_back": "مرحباً بك مرة أخرى.",
    "login.failed": "تعذر تسجيل الدخول",
    "login.check_credentials": "تأكد من البريد الإلكتروني وكلمة المرور.",
    "login.configure_supabase": "للتفعيل الحقيقي، أضف بيانات Supabase في ملف .env.",
    "login.google_failed": "تعذر تسجيل الدخول عبر جوجل",
    "login.enable_google_provider": "فعّل موفر Google في Supabase وأضف رابط إعادة التوجيه في إعدادات المصادقة.",
    "signup.title": "إنشاء حساب جديد",
    "signup.subtitle": "انضم إلى المنصة وسجل تقدمك في دروس الرياضيات.",
    "signup.create_account": "إنشاء حساب",
    "signup.start_journey": "ابدأ رحلتك التعليمية بخطوة واحدة",
    "signup.full_name": "الاسم الكامل",
    "signup.email": "البريد الإلكتروني",
    "signup.password": "كلمة المرور",
    "signup.confirm_password": "تأكيد كلمة المرور",
    "signup.student_name": "اسم الطالب",
    "signup.student_phone": "رقم هاتف الطالب",
    "signup.parent_phone": "رقم هاتف ولي الأمر",
    "signup.relationship": "هذا الرقم لـ",
    "signup.role": "من هو هذا المستخدم؟",
    "signup.create_account_btn": "إنشاء الحساب",
    "signup.creating": "جاري الإنشاء...",
    "signup.have_account": "لديك حساب بالفعل؟",
    "signup.sign_in": "تسجيل الدخول",
    "signup.account_created": "تم إنشاء الحساب",
    "signup.welcome": "مرحباً بك في المنصة.",
    "signup.profile_failed": "تم إنشاء الحساب. تعذر إنشاء ملف التعريف، يرجى مراجعة إعدادات الحساب لاحقاً.",
    "signup.signup_failed": "تعذر إنشاء الحساب",
    "signup.check_data": "تأكد من البيانات.",
    "signup.mismatch_passwords": "كلمات المرور غير متطابقة",
    "signup.complete_fields": "يرجى إكمال جميع الحقول",
    "signup.father": "الأب",
    "signup.mother": "الأم",
    "signup.other": "شخص آخر",
    "signup.student": "طالب",
    "signup.parent": "ولي أمر",
    "common.language": "اللغة",
    "common.english": "English",
    "common.arabic": "العربية",
    "common.loading": "جاري التحميل...",
    "common.logout": "خروج",
    "common.back": "العودة",
    "common.required_field": "حقل مطلوب",
    "supabase_banner.title": "بيانات Supabase غير مضبوطة",
    "supabase_banner.desc":
      "تم اكتشاف أن بيانات Supabase غير مضبوطة بعد. لتفعيل إنشاء الحسابات وتسجيل الدخول، أضف بيانات الاعتماد الحقيقية (VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY) في ملف .env، ثم نفذ supabase/schema.sql في لوحة تحكم Supabase.",
  },
  en: {
    "site.name": "Mr. Aly Eldeen",
    "site.tagline": "Math Learning Platform",
    "nav.home": "Home",
    "nav.grades": "Grades",
    "nav.certificates": "Certificates",
    "nav.login": "Login",
    "nav.logout": "Logout",
    "nav.dashboard_student": "Student Dashboard",
    "nav.teacher_classes": "Manage Classes",
    "nav.admin_dashboard": "Admin Dashboard",
    "hero.title": "The leading math learning platform",
    "hero.subtitle":
      "Math curriculum for first, second, and third preparatory grades. Interactive lessons, instant tests, and accredited certificates upon completion.",
    "hero.start_learning": "Start Learning",
    "hero.browse_grades": "Browse Grades",
    "stats.students": "Students",
    "stats.lessons": "Lessons",
    "stats.success_rate": "Success Rate",
    "stats.support": "Support",
    "features.title": "Why choose our platform?",
    "features.subtitle": "Everything a student and teacher needs in one place",
    "features.interactive_lessons.title": "Interactive Lessons",
    "features.interactive_lessons.desc":
      "Simplified explanations of the preparatory curriculum with practical examples and exercises.",
    "features.instant_tests.title": "Instant Tests",
    "features.instant_tests.desc":
      "Multiple-choice questions with immediate feedback after every answer.",
    "features.progress_tracking.title": "Progress Tracking",
    "features.progress_tracking.desc":
      "Check your completed lessons, grade average, and certificates right away.",
    "features.teacher_dashboard.title": "Teacher Dashboard",
    "features.teacher_dashboard.desc":
      "Manage classrooms and track student progress and achievements.",
    "features.certificates.title": "Completion Certificates",
    "features.certificates.desc":
      "Earn a certificate when you complete lessons and tests successfully.",
    "features.arabic.title": "Full Arabic Support",
    "features.arabic.desc": "A platform in Arabic with a right-to-left (RTL) interface.",
    "testimonials.title": "What our users say",
    "testimonials.subtitle": "",
    "cta.title": "Ready to start?",
    "cta.subtitle":
      "Choose your grade and start your first lesson now. Registration is free and open to everyone.",
    "cta.button": "Choose Your Grade",
    "grades.title": "Choose Your Grade",
    "grades.subtitle": "Select the grade you study to start browsing lessons and tests.",
    "grades.term": "Term: First",
    "grades.start_learning": "Start Learning",
    "lesson.back": "Back to Grades",
    "lesson.lesson_not_found": "Lesson Not Found",
    "lesson.no_lessons": "No lessons found for this grade.",
    "lesson.back_to_grades": "Back to Grades",
    "lesson.prev": "Previous",
    "lesson.next": "Next",
    "lesson.finish": "Finish",
    "lesson.correct": "Correct!",
    "lesson.incorrect": "Incorrect.",
    "dashboard.title": "Student Dashboard",
    "dashboard.subtitle": "Your personal stats and academic progress",
    "dashboard.view_certificates": "View Certificates",
    "dashboard.upcoming_lesson": "Upcoming Lesson",
    "dashboard.next_lesson": "Start Lesson",
    "dashboard.quick_actions": "Quick Actions",
    "dashboard.start_lesson": "Start a Lesson",
    "dashboard.teacher_dashboard": "Teacher Dashboard",
    "dashboard.my_certificates": "My Certificates",
    "dashboard.all_lessons": "All Lessons",
    "dashboard.recent_activity": "Recent Activity",
    "dashboard.no_activity": "No activity yet.",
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
    "common.language": "Language",
    "common.english": "English",
    "common.arabic": "Arabic",
    "common.loading": "Loading...",
    "common.logout": "Logout",
    "common.back": "Back",
    "common.required_field": "Required field",
    "supabase_banner.title": "Supabase not configured",
    "supabase_banner.desc":
      "Supabase credentials have not been configured yet. To enable account creation and login, add real credentials (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) to the .env file, then run supabase/schema.sql in the Supabase dashboard.",
  },
}

export function t(key: TranslationKey, lang: Lang): string {
  return translations[lang][key] ?? key
}
