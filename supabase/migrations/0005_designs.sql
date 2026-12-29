insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('designs','designs',false,2000000,array['image/webp'])
on conflict (id) do nothing;
