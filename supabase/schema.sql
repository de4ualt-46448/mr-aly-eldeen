-- Supabase schema for "السيد Aly Eldeen" math learning platform
-- Run this in the Supabase SQL editor. Enable Realtime only if you need live updates.
-- RLS policies below enforce: students see their own data, teachers see their classes/students,
-- admins see everything. The frontend talks to Supabase with the anon key only; service-role
-- key must never be exposed in the browser.

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('student', 'teacher', 'admin')) default 'student',
  avatar_url text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

-- Users can read their own profile; admins read all.
create policy "profiles: self read" on profiles
  for select using (auth.uid() = id);
create policy "profiles: admin read all" on profiles
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "profiles: self update" on profiles
  for update using (auth.uid() = id);
create policy "profiles: insert from auth" on profiles
  for insert with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Classes (table only first; policies reference enrollments, created next)
-- ---------------------------------------------------------------------------
create table classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grade text not null, -- e.g. 'الصف الأول الإعدادي'
  teacher_id uuid references profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table classes enable row level security;

-- ---------------------------------------------------------------------------
-- Enrollments (student <-> class)
-- ---------------------------------------------------------------------------
create table enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid references classes(id) on delete cascade,
  student_id uuid references profiles(id) on delete cascade,
  created_at timestamptz default now(),
  unique (class_id, student_id)
);

alter table enrollments enable row level security;

create policy "enrollments: students read own" on enrollments
  for select using (auth.uid() = student_id);
create policy "enrollments: teachers read own classes" on enrollments
  for select using (
    exists (
      select 1 from classes c
      where c.id = class_id and c.teacher_id = auth.uid()
    )
  );
create policy "enrollments: admin read all" on enrollments
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ---------------------------------------------------------------------------
-- Classes policies (now that enrollments exists)
-- ---------------------------------------------------------------------------
create policy "classes: teachers read own" on classes
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
  );
create policy "classes: students read enrolled" on classes
  for select using (
    exists (
      select 1 from enrollments e
      where e.class_id = classes.id and e.student_id = auth.uid()
    )
  );
create policy "classes: admin read all" on classes
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "classes: teachers create own" on classes
  for insert with check (
    exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
  );
create policy "classes: teachers update own" on classes
  for update using (
    exists (select 1 from profiles where id = auth.uid() and role = 'teacher' and id = teacher_id)
  );

-- ---------------------------------------------------------------------------
-- Extended profile fields (student / parent signup)
-- Collected on SignupPage and stored via auth.signUp user_metadata + profiles row.
-- ---------------------------------------------------------------------------
alter table profiles
  add column if not exists student_phone text;

alter table profiles
  add column if not exists parent_phone text;

alter table profiles
  add column if not exists relationship text
    check (relationship in ('father', 'mother', 'other'));

-- ---------------------------------------------------------------------------
-- Admin setup (run once in Supabase, not in the frontend)
-- 1. Create the admin user in Authentication > Users (email + password).
-- 2. Insert/update their profiles row with role = 'admin'.
--    INSERT INTO profiles (id, email, full_name, role)
--    VALUES ('<auth-users.id>', '<email>', '<name>', 'admin')
--    ON CONFLICT (id) DO UPDATE SET role = 'admin';
-- 3. Frontend never stores a hardcoded admin password; access is role-gated.
--
-- Google provider setup (run once in Supabase dashboard)
-- Authentication > Providers > Google: enable, set Client ID/Secret,
-- and add the redirect URL (e.g. http://localhost:5175/auth/callback
-- and your production URL) to Redirect URLs.
--
-- ---------------------------------------------------------------------------
-- Lessons / content (same as src/data/lessons.ts source of truth)
-- ---------------------------------------------------------------------------
create table lessons (
  id text primary key,
  grade_id text not null,
  title text not null,
  content text,
  order_index int not null default 0,
  created_at timestamptz default now()
);

alter table lessons enable row level security;

create policy "lessons: read all authenticated" on lessons
  for select using (auth.role() = 'authenticated');

-- ---------------------------------------------------------------------------
-- Progress (student lesson completion)
-- ---------------------------------------------------------------------------
create table progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  lesson_id text references lessons(id) on delete cascade,
  completed boolean not null default false,
  score int check (score between 0 and 100),
  updated_at timestamptz default now(),
  unique (student_id, lesson_id)
);

alter table progress enable row level security;

create policy "progress: students read own" on progress
  for select using (auth.uid() = student_id);
create policy "progress: teachers read own students" on progress
  for select using (
    exists (
      select 1 from enrollments e
      join classes c on c.id = e.class_id
      where e.student_id = progress.student_id and c.teacher_id = auth.uid()
    )
  );
create policy "progress: admin read all" on progress
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );
create policy "progress: students upsert own" on progress
  for all using (auth.uid() = student_id)
  with check (auth.uid() = student_id);

-- ---------------------------------------------------------------------------
-- Certificates
-- ---------------------------------------------------------------------------
create table certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  title text not null,
  course text not null,
  grade text not null,
  issued_at timestamptz default now()
);

alter table certificates enable row level security;

create policy "certificates: students read own" on certificates
  for select using (auth.uid() = student_id);
create policy "certificates: teachers read own students" on certificates
  for select using (
    exists (
      select 1 from enrollments e
      join classes c on c.id = e.class_id
      where e.student_id = certificates.student_id and c.teacher_id = auth.uid()
    )
  );
create policy "certificates: admin read all" on certificates
  for select using (
    exists (select 1 from profiles where id = auth.uid() and role = 'admin')
  );

-- ---------------------------------------------------------------------------
-- Helper: grant authenticated role basic access (already default in Supabase)
-- ---------------------------------------------------------------------------
-- No service-role key anywhere in the frontend. All writes go through RLS.
