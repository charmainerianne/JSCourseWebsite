begin;

create schema if not exists jsbasics_auth;
revoke all on schema jsbasics_auth from public, anon, authenticated;

create table if not exists jsbasics_auth.login_usernames (
    user_id uuid primary key references auth.users(id) on delete cascade,
    username text not null unique check (username ~ '^[a-z0-9_]{3,24}$')
);
alter table jsbasics_auth.login_usernames enable row level security;
revoke all on jsbasics_auth.login_usernames from public, anon, authenticated;

create or replace function jsbasics_auth.reserve_signup_username()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
    requested text := lower(trim(new.raw_user_meta_data ->> 'username'));
begin
    if requested is not null and (new.raw_app_meta_data ->> 'provider') = 'email' then
        if requested !~ '^[a-z0-9_]{3,24}$' then
            raise exception 'Invalid username' using errcode = '22023';
        end if;
        insert into jsbasics_auth.login_usernames (user_id, username) values (new.id, requested);
    end if;
    return new;
end;
$$;

revoke all on function jsbasics_auth.reserve_signup_username() from public, anon, authenticated;
drop trigger if exists jsbasics_reserve_signup_username on auth.users;
create trigger jsbasics_reserve_signup_username
after insert on auth.users
for each row execute function jsbasics_auth.reserve_signup_username();

create or replace function public.jsbasics_resolve_username(requested text)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
    select user_id
    from jsbasics_auth.login_usernames
    where username = lower(trim(requested))
$$;

revoke all on function public.jsbasics_resolve_username(text) from public, anon, authenticated;
grant execute on function public.jsbasics_resolve_username(text) to service_role;

create or replace function public.jsbasics_my_username()
returns text
language sql
stable
security definer
set search_path = ''
as $$
    select username from jsbasics_auth.login_usernames where user_id = (select auth.uid())
$$;

revoke all on function public.jsbasics_my_username() from public, anon, authenticated;
grant execute on function public.jsbasics_my_username() to authenticated;

create or replace function public.jsbasics_claim_username(requested text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
    member_id uuid := auth.uid();
    normalized text := lower(trim(requested));
    claimed text;
begin
    if member_id is null or not exists (
        select 1 from auth.users where id = member_id and email_confirmed_at is not null
    ) then
        raise exception 'Email verification is required' using errcode = '42501';
    end if;
    if normalized is null or normalized !~ '^[a-z0-9_]{3,24}$' then
        raise exception 'Invalid username' using errcode = '22023';
    end if;

    insert into jsbasics_auth.login_usernames (user_id, username)
    values (member_id, normalized)
    on conflict (user_id) do nothing;

    select username into claimed
    from jsbasics_auth.login_usernames
    where user_id = member_id;
    return claimed;
end;
$$;

revoke all on function public.jsbasics_claim_username(text) from public, anon, authenticated;
grant execute on function public.jsbasics_claim_username(text) to authenticated;

commit;
