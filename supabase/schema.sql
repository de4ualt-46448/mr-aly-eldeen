-- Supabase schema for "Mr. Aly Eldeen" math learning platform
-- Run this in the Supabase SQL editor. Safe to re-run: every statement is idempotent.
-- RLS policies enforce: students see their own data, teachers see their classes/students,
-- admins see everything. The frontend talks to Supabase with the anon key only; service-role
-- key must never be exposed in the browser.

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'admin')) default 'student',
  avatar_url text,
  student_phone text,
  parent_phone text,
  relationship text check (relationship in ('father', 'mother', 'other')),
  created_at timestamptz default now()
);

alter table profiles enable row level security;

do $$
begin
  drop policy if exists "profiles: self read" on profiles;
  create policy "profiles: self read" on profiles
    for select using (auth.uid() = id);

  drop policy if exists "profiles: admin read all" on profiles;
  create policy "profiles: admin read all" on profiles
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "profiles: self update" on profiles;
  create policy "profiles: self update" on profiles
    for update using (auth.uid() = id)
    with check (
      auth.uid() = id and (
        role = 'student' or
        exists (select 1 from profiles where id = auth.uid() and role = 'admin')
      )
    );

  drop policy if exists "profiles: insert from auth" on profiles;
  create policy "profiles: insert from auth" on profiles
    for insert with check (auth.uid() = id and role = 'student');

  drop policy if exists "profiles: admins insert any" on profiles;
  create policy "profiles: admins insert any" on profiles
    for insert with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "profiles: admins update any" on profiles;
  create policy "profiles: admins update any" on profiles
    for update using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Classes
-- ---------------------------------------------------------------------------
create table if not exists classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade text not null,
  teacher_id uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table classes enable row level security;

do $$
begin
  drop policy if exists "classes: teachers read own" on classes;
  create policy "classes: teachers read own" on classes
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
    );

  drop policy if exists "classes: students read enrolled" on classes;
  create policy "classes: students read enrolled" on classes
    for select using (
      exists (
        select 1 from enrollments e
        where e.class_id = classes.id and e.student_id = auth.uid()
      )
    );

  drop policy if exists "classes: admin read all" on classes;
  create policy "classes: admin read all" on classes
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "classes: teachers create own" on classes;
  create policy "classes: teachers create own" on classes
    for insert with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
    );

  drop policy if exists "classes: teachers update own" on classes;
  create policy "classes: teachers update own" on classes
    for update using (
      exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
    )
    with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
    );
end $$;

-- ---------------------------------------------------------------------------
-- Enrollments (student <-> class)
-- ---------------------------------------------------------------------------
create table if not exists enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references classes(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (class_id, student_id)
);

alter table enrollments enable row level security;

do $$
begin
  drop policy if exists "enrollments: students read own" on enrollments;
  create policy "enrollments: students read own" on enrollments
    for select using (auth.uid() = student_id);

  drop policy if exists "enrollments: teachers read own classes" on enrollments;
  create policy "enrollments: teachers read own classes" on enrollments
    for select using (
      exists (
        select 1 from classes c
        where c.id = class_id and c.teacher_id = auth.uid()
      )
    );

  drop policy if exists "enrollments: admin read all" on enrollments;
  create policy "enrollments: admin read all" on enrollments
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "enrollments: teachers manage own classes" on enrollments;
  create policy "enrollments: teachers manage own classes" on enrollments
    for insert with check (
      exists (
        select 1 from classes c
        join profiles p on p.id = c.teacher_id
        where c.id = class_id and p.id = auth.uid() and p.role = 'teacher'
      )
    );
end $$;

-- ---------------------------------------------------------------------------
-- Lessons / content
-- ---------------------------------------------------------------------------
create table if not exists lessons (
  id text primary key,
  grade_id text not null,
  title text not null,
  content text,
  order_index int not null default 0,
  mcq jsonb,
  created_at timestamptz default now()
);

alter table lessons add column if not exists mcq jsonb;

alter table lessons enable row level security;

do $$
begin
  drop policy if exists "lessons: read all authenticated" on lessons;
  create policy "lessons: read all authenticated" on lessons
    for select using (auth.role() = 'authenticated');
end $$;

-- ---------------------------------------------------------------------------
-- Progress (student lesson completion)
-- ---------------------------------------------------------------------------
create table if not exists progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  lesson_id text references lessons(id) on delete cascade,
  completed boolean not null default false,
  score int check (score between 0 and 100),
  updated_at timestamptz default now(),
  unique (student_id, lesson_id)
);

alter table progress enable row level security;

do $$
begin
  drop policy if exists "progress: students read own" on progress;
  create policy "progress: students read own" on progress
    for select using (auth.uid() = student_id);

  drop policy if exists "progress: teachers read own students" on progress;
  create policy "progress: teachers read own students" on progress
    for select using (
      exists (
        select 1 from enrollments e
        join classes c on c.id = e.class_id
        where e.student_id = progress.student_id and c.teacher_id = auth.uid()
      )
    );

  drop policy if exists "progress: admin read all" on progress;
  create policy "progress: admin read all" on progress
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "progress: students upsert own" on progress;
  create policy "progress: students insert own" on progress
    for insert with check (auth.uid() = student_id);

  drop policy if exists "progress: students update own" on progress;
  create policy "progress: students update own" on progress
    for update using (auth.uid() = student_id)
    with check (auth.uid() = student_id);
end $$;

-- Students cannot delete progress rows (no DELETE policy exists).
-- Scores should be set server-side before progress writes are wired into the frontend;
-- RLS alone cannot validate score integrity.

-- ---------------------------------------------------------------------------
-- Audit log: server-side writes (edge functions using the service role)
-- record admin/teacher actions. Only the service role inserts rows;
-- admins read everything. No client INSERT policy exists.
-- ---------------------------------------------------------------------------
create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb default '{}',
  created_at timestamptz default now()
);

alter table audit_log enable row level security;

do $$
begin
  drop policy if exists "audit_log: admins read all" on audit_log;
  create policy "audit_log: admins read all" on audit_log
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Storage: private bucket for lesson media
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('lesson-media', 'lesson-media', false)
on conflict (id) do nothing;

do $$
begin
  drop policy if exists "lesson-media: authenticated read" on storage.objects;
  drop policy if exists "lesson-media: lessons read" on storage.objects;

  create policy "lesson-media: lessons read" on storage.objects
    for select using (
      bucket_id = 'lesson-media' and starts_with(name, 'lessons/')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Seed: lessons content (mirrors src/data/lessons.ts)
-- Re-run safely: existing rows are skipped via ON CONFLICT DO NOTHING.
-- ---------------------------------------------------------------------------
insert into lessons (id, grade_id, title, content, order_index, mcq) values
  ('g1-l1', '1', 'Natural Numbers',
    $$In this lesson, we learn the concept of natural numbers, how to read and write them, compare them, and order them on a number line.$$, 1,
    $$
      {"question": "Which of the following is a natural number?", "options": ["-5", "0", "12", "3.5"], "correctAnswer": 2, "explanation": "Natural numbers start from 1 onward, so 12 is a natural number."}
    $$::jsonb),
  ('g1-l2', '1', 'Addition and Subtraction of Integers',
    $$We practice addition and subtraction of positive and negative integers, and use properties to simplify operations.$$, 2,
    $$
      {"question": "What is the result of (-5) + 8?", "options": ["-13", "-3", "3", "13"], "correctAnswer": 2, "explanation": "When adding numbers with different signs, we subtract and take the sign of the larger number, so the result is 3."}
    $$::jsonb),
  ('g1-l3', '1', 'Basic Geometry Concepts',
    $$We learn about points, lines, rays, line segments, and how to name and measure angles.$$, 3,
    $$
      {"question": "How many endpoints does a line have?", "options": ["None", "Two", "One", "Three"], "correctAnswer": 0, "explanation": "A line extends infinitely in both directions and has no endpoints."}
    $$::jsonb),
  ('g2-l1', '2', 'Linear Equation in One Variable',
    $$We learn how to solve linear equations ax + b = 0 and apply them to real-world problems.$$, 1,
    $$
      {"question": "What is x in the equation 2x - 6 = 0?", "options": ["-3", "3", "6", "-6"], "correctAnswer": 1, "explanation": "Move 6 to the other side and divide by 2: 2x = 6, so x = 3."}
    $$::jsonb),
  ('g2-l2', '2', 'Types of Polygons and Sum of Angles',
    $$We learn types of polygons, sum of their interior angles, and regular polygons.$$, 2,
    $$
      {"question": "Sum of angles of any triangle equals?", "options": ["90°", "180°", "270°", "360°"], "correctAnswer": 1, "explanation": "Sum of angles of any triangle equals 180 degrees."}
    $$::jsonb),
  ('g2-l3', '2', 'Circle Area and Circumference',
    $$We learn the formula for circumference and area of a circle using pi (π), and apply to compound shapes.$$, 3,
    $$
      {"question": "What is the formula for circle area?", "options": ["2πr", "πr²", "πd", "πr"], "correctAnswer": 1, "explanation": "Circle area equals π times radius squared r²."}
    $$::jsonb),
  ('g3-l1', '3', 'Square Roots',
    $$We learn about square roots, simplifying radicals, and operations of addition and multiplication on roots.$$, 1,
    $$
      {"question": "What is √144?", "options": ["11", "12", "13", "14"], "correctAnswer": 1, "explanation": "Since 12 × 12 = 144, the square root of 144 is 12."}
    $$::jsonb),
  ('g3-l2', '3', 'Statistics and Graphical Representation',
    $$We learn how to organize data in frequency tables and represent it with bar and pie charts.$$, 2,
    $$
      {"question": "Which chart shows parts of a whole?", "options": ["Bar", "Pie", "Line", "Dot"], "correctAnswer": 1, "explanation": "A pie chart shows parts of a whole as percentages."}
    $$::jsonb),
  ('g3-l3', '3', 'Triangle Similarity',
    $$We learn similarity conditions for triangles (AA, SAS, SSS) and use them to solve geometry problems.$$, 3,
    $$
      {"question": "Which condition proves two triangles are similar?", "options": ["S.A.S", "A.A", "S.S.A", "A.S.S"], "correctAnswer": 1, "explanation": "Condition A.A (two matching angles) is enough to prove triangle similarity."}
    $$::jsonb)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Levels (Middle 1/2/3, Senior 1)
-- ---------------------------------------------------------------------------
create table if not exists levels (
  id text primary key,
  name_ar text not null,
  name_en text not null,
  order_index int not null default 0,
  created_at timestamptz default now()
);

alter table levels enable row level security;

do $$
begin
  drop policy if exists "levels: read all authenticated" on levels;
  create policy "levels: read all authenticated" on levels
    for select using (auth.role() = 'authenticated');

  drop policy if exists "levels: admin manage" on levels;
  create policy "levels: admin manage" on levels
    for all using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    )
    with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Courses (belong to a level, created by admin)
-- ---------------------------------------------------------------------------
create table if not exists courses (
  id uuid primary key default gen_random_uuid(),
  level_id text not null references levels(id) on delete cascade,
  name text not null,
  description text,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

alter table courses enable row level security;

do $$
begin
  drop policy if exists "courses: read all authenticated" on courses;
  create policy "courses: read all authenticated" on courses
    for select using (auth.role() = 'authenticated');

  drop policy if exists "courses: admin manage" on courses;
  create policy "courses: admin manage" on courses
    for all using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    )
    with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Lessons (extend existing: add course_id)
-- ---------------------------------------------------------------------------
alter table lessons add column if not exists course_id uuid references courses(id) on delete set null;

-- ---------------------------------------------------------------------------
-- Video categories within a lesson
-- ---------------------------------------------------------------------------
create table if not exists video_categories (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references lessons(id) on delete cascade,
  name text not null,
  video_url text not null,
  order_index int not null default 0,
  created_at timestamptz default now()
);

alter table video_categories enable row level security;

do $$
begin
  drop policy if exists "video_categories: read all authenticated" on video_categories;
  create policy "video_categories: read all authenticated" on video_categories
    for select using (auth.role() = 'authenticated');

  drop policy if exists "video_categories: admin manage" on video_categories;
  create policy "video_categories: admin manage" on video_categories
    for all using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    )
    with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Homework questions (Google Sheet per question)
-- ---------------------------------------------------------------------------
create table if not exists homework_questions (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references lessons(id) on delete cascade,
  question text not null,
  google_sheet_url text not null,
  order_index int not null default 0,
  created_at timestamptz default now()
);

alter table homework_questions enable row level security;

do $$
begin
  drop policy if exists "homework_questions: read all authenticated" on homework_questions;
  create policy "homework_questions: read all authenticated" on homework_questions
    for select using (auth.role() = 'authenticated');

  drop policy if exists "homework_questions: admin manage" on homework_questions;
  create policy "homework_questions: admin manage" on homework_questions
    for all using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    )
    with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Exams (Google Sheet per exam)
-- ---------------------------------------------------------------------------
create table if not exists exams (
  id uuid primary key default gen_random_uuid(),
  lesson_id text not null references lessons(id) on delete cascade,
  title text not null,
  google_sheet_url text not null,
  order_index int not null default 0,
  created_at timestamptz default now()
);

alter table exams enable row level security;

do $$
begin
  drop policy if exists "exams: read all authenticated" on exams;
  create policy "exams: read all authenticated" on exams
    for select using (auth.role() = 'authenticated');

  drop policy if exists "exams: admin manage" on exams;
  create policy "exams: admin manage" on exams
    for all using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    )
    with check (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

-- ---------------------------------------------------------------------------
-- Student lesson progress
-- ---------------------------------------------------------------------------
create table if not exists student_progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  lesson_id text not null references lessons(id) on delete cascade,
  status text not null default 'not_started' check (status in ('not_started','in_progress','done')),
  score int check (score between 0 and 100),
  updated_at timestamptz default now(),
  unique (student_id, lesson_id)
);

alter table student_progress enable row level security;

do $$
begin
  drop policy if exists "student_progress: students read own" on student_progress;
  create policy "student_progress: students read own" on student_progress
    for select using (auth.uid() = student_id);

  drop policy if exists "student_progress: admin read all" on student_progress;
  create policy "student_progress: admin read all" on student_progress
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "student_progress: students upsert own" on student_progress;
  create policy "student_progress: students upsert own" on student_progress
    for all using (auth.uid() = student_id)
    with check (auth.uid() = student_id);
end $$;

-- ---------------------------------------------------------------------------
-- Video watch log
-- ---------------------------------------------------------------------------
create table if not exists video_watch_log (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  video_category_id uuid not null references video_categories(id) on delete cascade,
  watched_at timestamptz default now()
);

alter table video_watch_log enable row level security;

do $$
begin
  drop policy if exists "video_watch_log: students read own" on video_watch_log;
  create policy "video_watch_log: students read own" on video_watch_log
    for select using (auth.uid() = student_id);

  drop policy if exists "video_watch_log: admin read all" on video_watch_log;
  create policy "video_watch_log: admin read all" on video_watch_log
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "video_watch_log: students insert own" on video_watch_log;
  create policy "video_watch_log: students insert own" on video_watch_log
    for insert with check (auth.uid() = student_id);
end $$;

-- ---------------------------------------------------------------------------
-- Homework submissions
-- ---------------------------------------------------------------------------
create table if not exists homework_submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  homework_question_id uuid not null references homework_questions(id) on delete cascade,
  submitted_at timestamptz default now(),
  google_sheet_response_url text
);

alter table homework_submissions enable row level security;

do $$
begin
  drop policy if exists "homework_submissions: students read own" on homework_submissions;
  create policy "homework_submissions: students read own" on homework_submissions
    for select using (auth.uid() = student_id);

  drop policy if exists "homework_submissions: admin read all" on homework_submissions;
  create policy "homework_submissions: admin read all" on homework_submissions
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "homework_submissions: students insert own" on homework_submissions;
  create policy "homework_submissions: students insert own" on homework_submissions
    for insert with check (auth.uid() = student_id);
end $$;

-- ---------------------------------------------------------------------------
-- Exam submissions
-- ---------------------------------------------------------------------------
create table if not exists exam_submissions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references profiles(id) on delete cascade,
  exam_id uuid not null references exams(id) on delete cascade,
  submitted_at timestamptz default now(),
  google_sheet_response_url text
);

alter table exam_submissions enable row level security;

do $$
begin
  drop policy if exists "exam_submissions: students read own" on exam_submissions;
  create policy "exam_submissions: students read own" on exam_submissions
    for select using (auth.uid() = student_id);

  drop policy if exists "exam_submissions: admin read all" on exam_submissions;
  create policy "exam_submissions: admin read all" on exam_submissions
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );

  drop policy if exists "exam_submissions: students insert own" on exam_submissions;
  create policy "exam_submissions: students insert own" on exam_submissions
    for insert with check (auth.uid() = student_id);
end $$;

-- ---------------------------------------------------------------------------
-- Seed: levels
-- ---------------------------------------------------------------------------
insert into levels (id, name_ar, name_en, order_index) values
  ('middle1', 'الصف الأول الإعدادي', 'Middle 1', 1),
  ('middle2', 'الصف الثاني الإعدادي', 'Middle 2', 2),
  ('middle3', 'الصف الثالث الإعدادي', 'Middle 3', 3),
  ('senior1', 'الصف الأول الثانوي', 'Senior 1', 4)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- How to apply this backend
-- ---------------------------------------------------------------------------
-- 1. Supabase project → SQL Editor → run this file (supabase/schema.sql).
-- 2. Create the admin user in Authentication > Users (email: admin@admin.com,
--    password: admin1234), then make them an admin:
--    UPDATE profiles SET role = 'admin' WHERE email = 'admin@admin.com';
--    (You may need to insert the profile row manually if it does not exist.)
-- 3. Enable Google provider (Authentication > Providers > Google) and add your
--    redirect URLs (e.g. http://localhost:5173/auth/callback and production).
-- 4. Frontend: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.
--
-- Security model: RLS on every table; client writes go through RLS only.
-- Admin can read all student progress but never sees passwords (Supabase never
-- exposes password hashes to the client).
