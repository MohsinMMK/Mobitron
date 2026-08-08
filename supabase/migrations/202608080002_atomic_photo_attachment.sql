begin;

create or replace function public.attach_repair_photos(
  p_request_id uuid,
  p_status_token text,
  p_photo_paths text[]
)
returns boolean
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  expected_path_prefix text := (
    'repair-photos/requests/' || p_request_id::text || '/'
  );
begin
  if coalesce(cardinality(p_photo_paths), 0) not between 1 and 3 then
    return false;
  end if;

  if exists (
    select 1
    from unnest(p_photo_paths) as photo(storage_path)
    where photo.storage_path is null
      or left(photo.storage_path, length(expected_path_prefix))
        <> expected_path_prefix
  ) then
    return false;
  end if;

  if (
    select count(distinct photo.storage_path)
    from unnest(p_photo_paths) as photo(storage_path)
  ) <> cardinality(p_photo_paths) then
    return false;
  end if;

  perform 1
  from public.repair_requests
  where id = p_request_id
    and status_token = p_status_token
  for update;

  if not found then
    return false;
  end if;

  if exists (
    select 1
    from public.repair_photos
    where repair_request_id = p_request_id
  ) then
    return false;
  end if;

  insert into public.repair_photos (repair_request_id, storage_path)
  select p_request_id, photo.storage_path
  from unnest(p_photo_paths) as photo(storage_path);

  return true;
end;
$$;

revoke execute on function public.attach_repair_photos(uuid, text, text[])
from public, anon, authenticated;
grant execute on function public.attach_repair_photos(uuid, text, text[])
to service_role;

commit;
