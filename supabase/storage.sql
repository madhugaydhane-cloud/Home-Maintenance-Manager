-- Document & photo storage bucket + policies
-- Run after schema.sql

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'home-docs',
  'home-docs',
  false,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf'
  ]
)
on conflict (id) do nothing;

-- Path convention: {user_id}/{home_id}/{filename}
create policy "home_docs_select_own"
on storage.objects for select
using (
  bucket_id = 'home-docs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "home_docs_insert_own"
on storage.objects for insert
with check (
  bucket_id = 'home-docs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "home_docs_update_own"
on storage.objects for update
using (
  bucket_id = 'home-docs'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "home_docs_delete_own"
on storage.objects for delete
using (
  bucket_id = 'home-docs'
  and auth.uid()::text = (storage.foldername(name))[1]
);
