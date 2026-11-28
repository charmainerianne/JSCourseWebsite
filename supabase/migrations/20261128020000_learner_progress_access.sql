begin;

alter table public.profiles enable row level security;
alter table public.completed_lessons enable row level security;

revoke all on table public.profiles, public.completed_lessons from public, anon, authenticated;
grant select, insert, update on table public.profiles to authenticated;
grant select, insert on table public.completed_lessons to authenticated;

-- Guard these records even if a previous permissive policy grants broader access.
drop policy if exists "JSBasics profiles owner guard" on public.profiles;
create policy "JSBasics profiles owner guard" on public.profiles
as restrictive for all to anon, authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "JSBasics profiles owner access" on public.profiles;
create policy "JSBasics profiles owner access" on public.profiles
for all to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "JSBasics completions owner guard" on public.completed_lessons;
create policy "JSBasics completions owner guard" on public.completed_lessons
as restrictive for all to anon, authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "JSBasics completions owner access" on public.completed_lessons;
create policy "JSBasics completions owner access" on public.completed_lessons
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Inserts can require USAGE on a serial sequence owned by one of these tables.
do $$
declare
    sequence_name regclass;
begin
    for sequence_name in
        select seq.oid::regclass
        from pg_depend as dependency
        join pg_class as seq on seq.oid = dependency.objid
        where dependency.classid = 'pg_class'::regclass
          and dependency.refclassid = 'pg_class'::regclass
          and dependency.refobjid in ('public.profiles'::regclass, 'public.completed_lessons'::regclass)
          and dependency.deptype in ('a', 'i')
          and seq.relkind = 'S'
    loop
        execute format('grant usage on sequence %s to authenticated', sequence_name);
    end loop;
end;
$$;

commit;
