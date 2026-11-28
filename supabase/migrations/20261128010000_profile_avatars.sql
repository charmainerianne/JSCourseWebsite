begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('jsbasics-avatars', 'jsbasics-avatars', false, 1048576, array['image/jpeg'])
on conflict (id) do nothing;

drop policy if exists "JSBasics avatar read" on storage.objects;
create policy "JSBasics avatar read" on storage.objects
for select to authenticated
using (bucket_id = 'jsbasics-avatars' and owner_id = (select auth.uid()::text));

drop policy if exists "JSBasics avatar upload" on storage.objects;
create policy "JSBasics avatar upload" on storage.objects
for insert to authenticated
with check (
    bucket_id = 'jsbasics-avatars'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and storage.extension(name) = 'jpg'
);

drop policy if exists "JSBasics avatar delete" on storage.objects;
create policy "JSBasics avatar delete" on storage.objects
for delete to authenticated
using (bucket_id = 'jsbasics-avatars' and owner_id = (select auth.uid()::text));

commit;
