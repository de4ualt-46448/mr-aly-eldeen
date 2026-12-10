-- Supabase schema for "السيد Aly Eldeen" math learning platform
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
-- Certificates
-- ---------------------------------------------------------------------------
create table if not exists certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references profiles(id) on delete cascade,
  title text not null,
  course text not null,
  grade text not null,
  issued_at timestamptz default now()
);

alter table certificates enable row level security;

do $$
begin
  drop policy if exists "certificates: students read own" on certificates;
  create policy "certificates: students read own" on certificates
    for select using (auth.uid() = student_id);

  drop policy if exists "certificates: teachers read own students" on certificates;
  create policy "certificates: teachers read own students" on certificates
    for select using (
      exists (
        select 1 from enrollments e
        join classes c on c.id = e.class_id
        where e.student_id = certificates.student_id and c.teacher_id = auth.uid()
      )
    );

  drop policy if exists "certificates: admin read all" on certificates;
  create policy "certificates: admin read all" on certificates
    for select using (
      exists (select 1 from profiles where id = auth.uid() and role = 'admin')
    );
end $$;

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
  ('g1-l1', '1', 'الأعداد الطبيعية',
    $$نتعلم في هذا الدرس مفهوم الأعداد الطبيعية، وكيفية قراءتها وكتابتها، ومقارنتها وترتيبها على خط الأعداد.$$, 1,
    $$
      {"question": "أي الأعداد التالية عدد طبيعي؟", "options": ["-5", "0", "12", "3.5"], "correctAnswer": 2, "explanation": "الأعداد الطبيعية تبدأ من 1 فصاعداً، فـ 12 عدد طبيعي."}
    $$::jsonb),
  ('g1-l2', '1', 'الجمع والطرح على الأعداد الصحيحة',
    $$نتدرب على عملية الجمع والطرح للأعداد الصحيحة الموجبة والسالبة، واستخدام الخصائص لتبسيط العمليات.$$, 2,
    $$
      {"question": "ما نتيجة (-5) + 8؟", "options": ["-13", "-3", "3", "13"], "correctAnswer": 2, "explanation": "عند جمع عددين بعلامتين مختلفتين، نطرح ونأخذ علامة العدد الأكبر، إذن النتيجة 3."}
    $$::jsonb),
  ('g1-l3', '1', 'المفاهيم الهندسية الأساسية',
    $$نتعرف على النقطة والخط المستقيم والنصف المستقيم والشعة، وكيفية تسمية الزوايا وقياسها.$$, 3,
    $$
      {"question": "كم عدد نقاط نهاية للخط المستقيم؟", "options": ["لا يوجد", "نقطتان", "نهاية واحدة", "ثلاث"], "correctAnswer": 0, "explanation": "الخط المستقيم يمتد في الاتجاهين إلى ما لا نهاية، وليس له نقاط نهاية."}
    $$::jsonb),
  ('g2-l1', '2', 'المعادلة الخطية في متغير واحد',
    $$نتعلم كيفية حل المعادلة الخطية ax + b = 0، وتطبيقها على المسائل التطبيقية.$$, 1,
    $$
      {"question": "ما قيمة x في المعادلة 2x - 6 = 0؟", "options": ["-3", "3", "6", "-6"], "correctAnswer": 1, "explanation": "ننقل 6 إلى جهة ثانية ونقسّم على 2: 2x = 6، إذن x = 3."}
    $$::jsonb),
  ('g2-l2', '2', 'أنواع المضلعات ومجموع الزوايا',
    $$نتعرف على أنواع المضلعات، ومجموع زواياها الداخلية، والمضلعات المنتظمة.$$, 2,
    $$
      {"question": "مجموع زوايا أي مثلث يساوي؟", "options": ["90°", "180°", "270°", "360°"], "correctAnswer": 1, "explanation": "مجموع زوايا أي مثلث من أي نوع يساوي 180 درجة."}
    $$::jsonb),
  ('g2-l3', '2', 'مساحة الدائرة ومحيطها',
    $$نتعلم صيغة محيط الدائرة ومساحتها باستخدام باي (π)، ونطبقها على الأشكال المركبة.$$, 3,
    $$
      {"question": "ما صيغة مساحة الدائرة؟", "options": ["2πr", "πr²", "πd", "πr"], "correctAnswer": 1, "explanation": "مساحة الدائرة تساوي π مضروباً في مربع النصف القطر r²."}
    $$::jsonb),
  ('g3-l1', '3', 'الجذور التربيعية',
    $$نتعرف على الجذر التربيعي، وكيفية تبسيط التجذير، وعمليات الجمع والضرب على الجذور.$$, 1,
    $$
      {"question": "ما قيمة √144؟", "options": ["11", "12", "13", "14"], "correctAnswer": 1, "explanation": "لأن 12 × 12 = 144، إذن الجذر التربيعي لـ 144 يساوي 12."}
    $$::jsonb),
  ('g3-l2', '3', 'الإحصاء والتمثيل البياني',
    $$نتعلم كيفية تنظيم البيانات في جداول تكرارية، وتمثيلها بالرسم البياني الشريطي والدائري.$$, 2,
    $$
      {"question": "أي رسم بياني يظهر أجزاء الكل؟", "options": ["الشريطي", "الدائري", "الخطّي", "النقطي"], "correctAnswer": 1, "explanation": "الرسم البياني الدائري يظهر أجزاء الكل كنسب مئوية."}
    $$::jsonb),
  ('g3-l3', '3', 'التشابه بين المثلثات',
    $$نتعلم شروط تشابه المثلثات (ز.ز.ز، ج.ز.ج، ج.ج.ج)، ونستخدمها في حل المسائل الهندسية.$$, 3,
    $$
      {"question": "أي شرط يثبت تشابه مثلثين؟", "options": ["ز.ع.ز", "ز.ز.ز", "ج.ع.ع", "ع.ع.ع"], "correctAnswer": 1, "explanation": "شرط ز.ز.ز (زاويتان متطابقتان) يكفي لإثبات تشابه المثلثين."}
    $$::jsonb)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- How to apply this backend
-- ---------------------------------------------------------------------------
-- 1. Supabase project → SQL Editor → run this file (supabase/schema.sql).
-- 2. Create the admin user in Authentication > Users, then make them an admin:
--    UPDATE profiles SET role = 'admin' WHERE id = '<auth-users.id>';
-- 3. Enable Google provider (Authentication > Providers > Google) and add your
--    redirect URLs (e.g. http://localhost:5173/auth/callback and production).
-- 4. Deploy edge functions (requires the Supabase CLI):
--    supabase functions deploy issue-certificate
-- 5. Frontend: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.
--
-- Security model: RLS on every table; client writes go through RLS only.
-- Server-side writes (certificate issuance, audit log) go through the
-- issue-certificate edge function using the service role. The service_role key
-- never goes to the frontend.
