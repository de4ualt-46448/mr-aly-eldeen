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
  role text not null check (role in ('student', 'parent', 'teacher', 'admin')) default 'student',
  avatar_url text,
  created_at timestamptz default now()
);

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.current_app_role()
returns text language sql stable security definer set search_path = ''
as $$
  select p.role from public.profiles as p
  where p.id = (select auth.uid()) limit 1
$$;
create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select coalesce(private.current_app_role() = 'admin', false) $$;
revoke all on function private.current_app_role() from public;
revoke all on function private.is_admin() from public;
grant execute on function private.current_app_role() to authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  requested_role text := coalesce(new.raw_user_meta_data ->> 'role', 'student');
begin
  insert into public.profiles (id, email, full_name, role, student_phone, parent_phone, relationship)
  values (
    new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when requested_role = 'parent' then 'parent' else 'student' end,
    nullif(new.raw_user_meta_data ->> 'student_phone', ''),
    nullif(new.raw_user_meta_data ->> 'parent_phone', ''),
    case when new.raw_user_meta_data ->> 'relationship' in ('father', 'mother', 'other')
      then new.raw_user_meta_data ->> 'relationship' else null end
  ) on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
  for each row execute function public.handle_new_user();

alter table profiles enable row level security;

-- Users can read their own profile; admins read all.
create policy "profiles: self read" on profiles
  for select using ((select auth.uid()) = id);
create policy "profiles: admin read all" on profiles
  for select using (private.is_admin());
create policy "profiles: self update" on profiles
  for update using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = (select private.current_app_role()));
-- Profile rows are inserted by the trusted auth.users trigger below; no client INSERT policy.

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
  for select using ((select auth.uid()) = student_id);
create policy "enrollments: teachers read own classes" on enrollments
  for select using (
    exists (
      select 1 from classes c
      where c.id = class_id and c.teacher_id = (select auth.uid())
    )
  );
create policy "enrollments: admin read all" on enrollments
  for select using (
    private.is_admin()
  );

-- ---------------------------------------------------------------------------
-- Classes policies (now that enrollments exists)
-- ---------------------------------------------------------------------------
create policy "classes: teachers read own" on classes
  for select using (
    teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher'
  );
create policy "classes: students read enrolled" on classes
  for select using (
    exists (
      select 1 from enrollments e
      where e.class_id = classes.id and e.student_id = (select auth.uid())
    )
  );
create policy "classes: admin read all" on classes
  for select using (
    private.is_admin()
  );
create policy "classes: teachers create own" on classes
  for insert with check (
    teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher'
  );
create policy "classes: teachers update own" on classes
  for update using (
    teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher'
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
  for select using ((select auth.role()) = 'authenticated');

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
  for select using ((select auth.uid()) = student_id);
create policy "progress: teachers read own students" on progress
  for select using (
    exists (
      select 1 from enrollments e
      join classes c on c.id = e.class_id
      where e.student_id = progress.student_id and c.teacher_id = (select auth.uid())
    )
  );
create policy "progress: admin read all" on progress
  for select using (
    private.is_admin()
  );
create policy "progress: students upsert own" on progress
  for all using ((select auth.uid()) = student_id)
  with check ((select auth.uid()) = student_id);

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
  for select using ((select auth.uid()) = student_id);
create policy "certificates: teachers read own students" on certificates
  for select using (
    exists (
      select 1 from enrollments e
      join classes c on c.id = e.class_id
      where e.student_id = certificates.student_id and c.teacher_id = (select auth.uid())
    )
  );
create policy "certificates: admin read all" on certificates
  for select using (
    private.is_admin()
  );

-- ---------------------------------------------------------------------------
-- Helper: grant authenticated role basic access (already default in Supabase)
-- ---------------------------------------------------------------------------
-- No service-role key anywhere in the frontend. All writes go through RLS.

-- Indexes used by RLS policy joins and per-user lookups.
create index if not exists classes_teacher_id_idx on classes (teacher_id);
create index if not exists enrollments_student_id_idx on enrollments (student_id);
create index if not exists enrollments_class_id_idx on enrollments (class_id);
create index if not exists progress_student_id_idx on progress (student_id);
create index if not exists certificates_student_id_idx on certificates (student_id);
