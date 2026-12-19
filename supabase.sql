-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run

create table if not exists projects (
  id            bigint generated always as identity primary key,
  student_name  text not null,
  roll_no       text,
  class_section text,
  project_title text not null,
  created_at    timestamptz default now()
);

create table if not exists ratings (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references projects(id) on delete cascade,
  rating      int not null check (rating between 1 and 10),
  device_id   text not null,
  created_at  timestamptz default now(),
  unique (project_id, device_id)          -- one rating per device per project
);

-- Results view (average + count per project)
create or replace view project_results as
select p.id, p.student_name, p.roll_no, p.class_section, p.project_title,
       count(r.id)                       as votes,
       coalesce(round(avg(r.rating), 2), 0) as avg_rating
from projects p
left join ratings r on r.project_id = p.id
group by p.id;

-- Security: Row Level Security
alter table projects enable row level security;
alter table ratings  enable row level security;

-- Anyone (scanning the QR) can read project names and submit a rating
create policy "public read projects"  on projects for select using (true);
create policy "public insert ratings" on ratings  for insert with check (rating between 1 and 10);

-- Only logged-in admin can add/edit/delete projects and read raw ratings
create policy "admin write projects" on projects for all
  to authenticated using (true) with check (true);
create policy "admin read ratings" on ratings for select
  to authenticated using (true);

-- View runs with caller's rights, so only admin sees results
alter view project_results set (security_invoker = on);
