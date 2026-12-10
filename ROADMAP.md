# Mr. Aly Eldeen — Project Roadmap

Mathematics learning platform for preparatory grades (1st, 2nd, 3rd). Built with React 18 + TypeScript + Vite 5, Tailwind CSS v3, and shadcn/ui. RTL (Arabic) first, dark theme.

---

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | React 18 + TypeScript (~5.5) |
| Build tool | Vite 5 |
| Styling | Tailwind CSS v3 + PostCSS + Autoprefixer |
| UI primitives | shadcn/ui (radix-nova preset, `rtl: true`) |
| Routing | React Router DOM v6 |
| Icons | Lucide React |
| Fonts | Geist Variable (via @fontsource) + Noto Sans Arabic fallback |
| Backend/Auth | Supabase (client only; anon key in frontend, service-role never exposed) |
| Language | Arabic (RTL) default |

---

## Stage 1 — Foundation & Design (complete, verified)

Scaffolded the React/TypeScript/Vite project and configured the design system.

**Files:**
- `index.html` — `lang="ar" dir="rtl"`, `#root`
- `vite.config.ts` — React plugin, `@` alias to `./src`, port 5173, `open: true`
- `tsconfig.json` / `tsconfig.app.json` / `tsconfig.node.json` — strict mode
- `src/main.tsx` — ReactDOM root in StrictMode
- `src/App.tsx` — router entry point (see Stages 2–5)
- `src/index.css` — `@tailwind` directives + `@import shadcn/tailwind.css` + design tokens
- `tailwind.config.js` — darkMode `class`, design tokens (background/surface/accent/text/muted/border) + shadcn color roles
- `postcss.config.js` — tailwindcss + autoprefixer
- `src/lib/utils.ts` — `cn()` (tailwind-merge + clsx)
- `src/lib/supabase.ts` — Supabase client reading `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`
- `src/components/ui/button.tsx` — shadcn button (cva + Slot)
- `components.json` — shadcn config (radix-nova, rtl)
- `.env.example` — Supabase env var placeholders
- `.gitignore` — node_modules, dist, .env, logs

**Design tokens:**
- `--background: #111923`, `--surface: #202C39`, `--accent: #C3A46B`, `--text: #E9EDF2`, `--muted: #94a3b8`, `--border: #2d3a4d`

**Security notes (documented in supabase.ts):** anon key only in frontend; RLS on every table; private Storage + signed URLs; auditable admin actions via service-role (server-side only).

---

## Stage 2 — Student Learning: Grades, Lessons, MCQ, Auth (complete, verified)

**New files:**
- `src/data/lessons.ts` — `GRADES` (3 preparatory grades) + `LESSONS` mock data (title, content, MCQ question/options/correct answer/explanation)
- `src/pages/home/HomePage.tsx` — landing hero + features
- `src/pages/grades/GradePage.tsx` — 3 grade cards with subject tiles, term, lesson count, "ابدأ التعلم" CTA → lesson
- `src/pages/lesson/LessonPage.tsx` — lesson view with MCQ practice, immediate feedback, progress (`idx / total`), prev/next
- `src/pages/auth/LoginPage.tsx` — email/password login, social buttons (Google/Apple), link to signup
- `src/pages/auth/SignupPage.tsx` — name/email/password/confirm signup, link to login

**Routing added to `src/App.tsx`:** `/`, `/grades`, `/lesson/:gradeId`, `/login`, `/signup`

**RTL navbar:** الرئيسية, الصفوف, لوحة الطالب, لوحة المعلم, الشهادات, تسجيل الدخول

---

## Stage 3 — Student Dashboard & Landing Polish (complete, verified)

**New files:**
- `src/pages/dashboard/DashboardPage.tsx` — "إحصائياتك الشخصية" stats (study hours, completed lessons, average grade, certificates), upcoming lesson, quick actions, recent activity table
- `src/pages/home/HomePage.tsx` — polished landing: hero ("المنصة الرائدة للتعليم الرياضي"), 6-feature grid, stats (students/courses/success rate/support), 2 testimonials, CTA

**Routing:** `/dashboard`, `/` uses HomePage

---

## Stage 4 — Teacher / Class Management (complete, verified)

**New files:**
- `src/pages/teacher/TeacherDashboardPage.tsx` — teacher stats (classes, students, active assignments, avg class progress), quick actions (create class, view classes, view lessons), recent classes table
- `src/pages/teacher/ClassManagementPage.tsx` — class list (name, grade, student count, progress), create-class form (name + grade), view-details action

**Routing:** `/teacher`, `/teacher/classes`, `/teacher/classes/create`, `/teacher/classes/:id`

---

## Stage 5 — Certificates & Achievements (complete, verified)

**New files:**
- `src/pages/certificates/CertificatesPage.tsx` — certificates & achievements page

**Routing:** `/certificates`

---

## Cross-Stage Integration (complete, verified)

All 5 stages are wired into a single React Router app in `src/App.tsx`. The full app builds cleanly:

```
npm run build   # tsc + vite build  →  ✓ built in ~1s
```

The dev server served all routes successfully on `http://localhost:5173` (falls to 5174 if 5173 is in use).

**Verified routes:** `/`, `/grades`, `/lesson/:id`, `/login`, `/signup`, `/dashboard`, `/teacher`, `/teacher/classes`, `/certificates`

---

## Folder Structure

```
src/
├── main.tsx
├── App.tsx
├── index.css
├── vite-env.d.ts
├── data/
│   └── lessons.ts
├── lib/
│   ├── utils.ts          # cn()
│   └── supabase.ts       # Supabase client
├── components/
│   └── ui/
│       └── button.tsx    # shadcn
├── pages/
│   ├── home/
│   │   └── HomePage.tsx
│   ├── grades/
│   │   └── GradePage.tsx
│   ├── lesson/
│   │   └── LessonPage.tsx
│   ├── auth/
│   │   ├── LoginPage.tsx
│   │   └── SignupPage.tsx
│   ├── dashboard/
│   │   └── DashboardPage.tsx
│   ├── teacher/
│   │   ├── TeacherDashboardPage.tsx
│   │   └── ClassManagementPage.tsx
│   └── certificates/
│       └── CertificatesPage.tsx
├── styles/   (empty — reserved)
├── hooks/    (empty — reserved)
├── store/    (empty — reserved)
├── types/    (empty — reserved)
└── assets/   (empty — reserved)
```

---

## Current Status

| Stage | Status | Verified |
|-------|--------|----------|
| 1 — Foundation & Design | Complete | Build passes |
| 2 — Grades / Lessons / MCQ / Auth | Complete | Build passes + dev server served |
| 3 — Dashboard & Landing | Complete | Build passes + dev server served |
| 4 — Teacher / Class Mgmt | Complete | Build passes + dev server served |
| 5 — Certificates & Achievements | Complete | Build passes + dev server served |
| Cross-stage integration | Complete | Single router, all routes load |
| Backend — Supabase schema, RLS policies, lesson seed, issue-certificate edge function | Implemented locally | Pending application (run supabase/schema.sql in Supabase SQL Editor) |

## Upcoming / Next Steps

### Immediate (housekeeping)
- [ ] Initialize git repository and commit Stage 1–5 work
- [ ] Create `.env` from `.env.example` with real Supabase credentials
- [✓] Enable Row Level Security (RLS) on all Supabase tables; write explicit policies for students, teachers, and admins — defined in supabase/schema.sql, pending application to the project
- [ ] Populate empty reserved folders (`styles`, `hooks`, `store`, `types`, `assets`) as features are added

### Short term
- [ ] Replace mock data in `src/data/lessons.ts` with live Supabase queries (grades, lessons, MCQ)
- [ ] Wire auth pages to Supabase Auth (signup/login/session persist)
- [ ] Add student profile & progress tracking (completed lessons, scores, certificates earned)
- [ ] Add more shadcn/ui components: Card, Input, Label, Select, Toast, Dialog
- [ ] Responsive polish & mobile testing (375px–1440px)
- [ ] Accessibility review (focus states, contrast 4.5:1, keyboard navigation)

### Medium term
- [ ] Parent portal (view child's progress)
- [ ] Admin panel (manage users, content, view audit log)
- [ ] Certificate generation & PDF export
- [ ] Leaderboard & badges/achievements system
- [ ] Unit + integration tests (Vitest + React Testing Library)

### Deployment
- [ ] Deploy to Vercel / Netlify with environment variables
- [ ] Configure custom domain + SSL
- [ ] CI/CD on push to main

---

## To Run

```bash
cd "C:\Users\mahme\projects\Mr.aly-eldeen"
npm run dev        # http://localhost:5173
npm run build      # tsc + vite build
npm run preview    # preview production build
```

---

*Generated 2026-12-02. Update this file as stages progress.*
