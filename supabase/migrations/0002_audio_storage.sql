insert into storage.buckets (id, name, public) values ('audio', 'audio', false)
  on conflict (id) do nothing;

create policy "audio_user_upload" on storage.objects for insert
  to authenticated
  with check (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "audio_user_read" on storage.objects for select
  to authenticated
  using (bucket_id = 'audio' and (storage.foldername(name))[1] = auth.uid()::text);
