-- Harden Supabase auth/profile roles, remove RLS init-plan warnings, and index policy joins.
-- Safe to re-run. Does not change or delete user records.
begin;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- SECURITY DEFINER avoids recursive profiles RLS evaluation when checking a role.
create or replace function private.current_app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles as p
  where p.id = (select auth.uid())
  limit 1
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(private.current_app_role() = 'admin', false)
$$;

revoke all on function private.current_app_role() from public;
revoke all on function private.is_admin() from public;
grant execute on function private.current_app_role() to authenticated;
grant execute on function private.is_admin() to authenticated;

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('student', 'parent', 'teacher', 'admin'));

-- The client may request only student/parent. Teacher/admin assignment remains privileged.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text := coalesce(new.raw_user_meta_data ->> 'role', 'student');
  safe_role text;
begin
  safe_role := case when requested_role = 'parent' then 'parent' else 'student' end;

  insert into public.profiles (
    id, email, full_name, role, student_phone, parent_phone, relationship
  ) values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    safe_role,
    nullif(new.raw_user_meta_data ->> 'student_phone', ''),
    nullif(new.raw_user_meta_data ->> 'parent_phone', ''),
    case
      when new.raw_user_meta_data ->> 'relationship' in ('father', 'mother', 'other')
        then new.raw_user_meta_data ->> 'relationship'
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute function public.handle_new_user();

-- Backfill only absent profile rows; existing roles/data are left untouched.
insert into public.profiles (id, email, full_name, role, student_phone, parent_phone, relationship)
select
  u.id,
  coalesce(u.email, ''),
  coalesce(u.raw_user_meta_data ->> 'full_name', ''),
  case when u.raw_user_meta_data ->> 'role' = 'parent' then 'parent' else 'student' end,
  nullif(u.raw_user_meta_data ->> 'student_phone', ''),
  nullif(u.raw_user_meta_data ->> 'parent_phone', ''),
  case
    when u.raw_user_meta_data ->> 'relationship' in ('father', 'mother', 'other')
      then u.raw_user_meta_data ->> 'relationship'
    else null
  end
from auth.users as u
on conflict (id) do nothing;

-- Drop/recreate policies so this migration is repeatable and every auth helper call
-- is evaluated once per statement, as recommended by Supabase's RLS advisor.
drop policy if exists "profiles: self read" on public.profiles;
drop policy if exists "profiles: admin read all" on public.profiles;
drop policy if exists "profiles: self update" on public.profiles;
drop policy if exists "profiles: insert from auth" on public.profiles;
create policy "profiles: self read" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles: admin read all" on public.profiles
  for select to authenticated using (private.is_admin());
create policy "profiles: self update" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and role = (select private.current_app_role()));
-- No client INSERT policy: the auth.users trigger owns profile creation.

drop policy if exists "enrollments: students read own" on public.enrollments;
drop policy if exists "enrollments: teachers read own classes" on public.enrollments;
drop policy if exists "enrollments: admin read all" on public.enrollments;
create policy "enrollments: students read own" on public.enrollments
  for select to authenticated using (student_id = (select auth.uid()));
create policy "enrollments: teachers read own classes" on public.enrollments
  for select to authenticated using (
    exists (
      select 1 from public.classes as c
      where c.id = enrollments.class_id and c.teacher_id = (select auth.uid())
    )
  );
create policy "enrollments: admin read all" on public.enrollments
  for select to authenticated using (private.is_admin());

drop policy if exists "classes: teachers read own" on public.classes;
drop policy if exists "classes: students read enrolled" on public.classes;
drop policy if exists "classes: admin read all" on public.classes;
drop policy if exists "classes: teachers create own" on public.classes;
drop policy if exists "classes: teachers update own" on public.classes;
create policy "classes: teachers read own" on public.classes
  for select to authenticated using (
    teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher'
  );
create policy "classes: students read enrolled" on public.classes
  for select to authenticated using (
    exists (
      select 1 from public.enrollments as e
      where e.class_id = classes.id and e.student_id = (select auth.uid())
    )
  );
create policy "classes: admin read all" on public.classes
  for select to authenticated using (private.is_admin());
create policy "classes: teachers create own" on public.classes
  for insert to authenticated with check (
    teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher'
  );
create policy "classes: teachers update own" on public.classes
  for update to authenticated
  using (teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher')
  with check (teacher_id = (select auth.uid()) and (select private.current_app_role()) = 'teacher');

drop policy if exists "lessons: read all authenticated" on public.lessons;
create policy "lessons: read all authenticated" on public.lessons
  for select to authenticated using ((select auth.role()) = 'authenticated');

drop policy if exists "progress: students read own" on public.progress;
drop policy if exists "progress: teachers read own students" on public.progress;
drop policy if exists "progress: admin read all" on public.progress;
drop policy if exists "progress: students upsert own" on public.progress;
create policy "progress: students read own" on public.progress
  for select to authenticated using (student_id = (select auth.uid()));
create policy "progress: teachers read own students" on public.progress
  for select to authenticated using (
    exists (
      select 1 from public.enrollments as e
      join public.classes as c on c.id = e.class_id
      where e.student_id = progress.student_id and c.teacher_id = (select auth.uid())
    )
  );
create policy "progress: admin read all" on public.progress
  for select to authenticated using (private.is_admin());
create policy "progress: students upsert own" on public.progress
  for all to authenticated
  using (student_id = (select auth.uid()))
  with check (student_id = (select auth.uid()));

drop policy if exists "certificates: students read own" on public.certificates;
drop policy if exists "certificates: teachers read own students" on public.certificates;
drop policy if exists "certificates: admin read all" on public.certificates;
create policy "certificates: students read own" on public.certificates
  for select to authenticated using (student_id = (select auth.uid()));
create policy "certificates: teachers read own students" on public.certificates
  for select to authenticated using (
    exists (
      select 1 from public.enrollments as e
      join public.classes as c on c.id = e.class_id
      where e.student_id = certificates.student_id and c.teacher_id = (select auth.uid())
    )
  );
create policy "certificates: admin read all" on public.certificates
  for select to authenticated using (private.is_admin());

-- Support the policy joins and common per-user progress/certificate lookups.
create index if not exists classes_teacher_id_idx on public.classes (teacher_id);
create index if not exists enrollments_student_id_idx on public.enrollments (student_id);
create index if not exists enrollments_class_id_idx on public.enrollments (class_id);
create index if not exists progress_student_id_idx on public.progress (student_id);
create index if not exists certificates_student_id_idx on public.certificates (student_id);

commit;
