begin;

create or replace function public.current_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid())
$$;

revoke all on function public.current_role() from public, anon, authenticated;
grant execute on function public.current_role() to authenticated;

drop policy if exists "technicians update assigned leads"
on public.repair_requests;

drop policy if exists "technicians add assigned timeline events"
on public.timeline_events;

drop policy if exists "technicians read assigned repair photo objects"
on storage.objects;

create policy "technicians read assigned repair photo objects"
on storage.objects for select
to authenticated
using (
  bucket_id = 'repair-photos'
  and public.current_role() = 'technician'
  and exists (
    select 1
    from public.repair_photos
    join public.repair_requests
      on repair_requests.id = repair_photos.repair_request_id
    join public.technicians
      on technicians.id = repair_requests.assigned_technician_id
    where repair_photos.storage_path = (
      storage.objects.bucket_id || '/' || storage.objects.name
    )
      and technicians.profile_id = (select auth.uid())
      and technicians.active = true
  )
);

create or replace function public.persist_repair_request(
  p_request jsonb,
  p_photo_paths text[],
  p_timeline_events jsonb,
  p_warranty jsonb
)
returns void
language plpgsql
volatile
security invoker
set search_path = ''
as $$
declare
  request_id uuid := (p_request ->> 'id')::uuid;
begin
  insert into public.repair_requests (
    id,
    status_token,
    status,
    customer_name,
    phone,
    whatsapp,
    address,
    category_slug,
    brand_slug,
    model_slug,
    issue_slug,
    notes,
    source_path,
    assigned_technician_id,
    quoted_amount,
    quote_accepted,
    payment_status,
    final_amount,
    mobitron_commission,
    created_at,
    updated_at
  )
  values (
    request_id,
    p_request ->> 'status_token',
    (p_request ->> 'status')::public.lead_status,
    p_request ->> 'customer_name',
    p_request ->> 'phone',
    p_request ->> 'whatsapp',
    p_request ->> 'address',
    p_request ->> 'category_slug',
    p_request ->> 'brand_slug',
    p_request ->> 'model_slug',
    p_request ->> 'issue_slug',
    p_request ->> 'notes',
    p_request ->> 'source_path',
    (p_request ->> 'assigned_technician_id')::uuid,
    (p_request ->> 'quoted_amount')::integer,
    (p_request ->> 'quote_accepted')::boolean,
    p_request ->> 'payment_status',
    (p_request ->> 'final_amount')::integer,
    (p_request ->> 'mobitron_commission')::integer,
    (p_request ->> 'created_at')::timestamptz,
    (p_request ->> 'updated_at')::timestamptz
  )
  on conflict (id) do update set
    status_token = excluded.status_token,
    status = excluded.status,
    customer_name = excluded.customer_name,
    phone = excluded.phone,
    whatsapp = excluded.whatsapp,
    address = excluded.address,
    category_slug = excluded.category_slug,
    brand_slug = excluded.brand_slug,
    model_slug = excluded.model_slug,
    issue_slug = excluded.issue_slug,
    notes = excluded.notes,
    source_path = excluded.source_path,
    assigned_technician_id = excluded.assigned_technician_id,
    quoted_amount = excluded.quoted_amount,
    quote_accepted = excluded.quote_accepted,
    payment_status = excluded.payment_status,
    final_amount = excluded.final_amount,
    mobitron_commission = excluded.mobitron_commission,
    created_at = excluded.created_at,
    updated_at = excluded.updated_at;

  delete from public.repair_photos
  where repair_request_id = request_id;

  insert into public.repair_photos (repair_request_id, storage_path)
  select request_id, photo.storage_path
  from unnest(coalesce(p_photo_paths, array[]::text[]))
    as photo(storage_path);

  delete from public.timeline_events
  where repair_request_id = request_id;

  insert into public.timeline_events (
    repair_request_id,
    status,
    label,
    note,
    visible_to_customer,
    created_at
  )
  select
    request_id,
    event.status,
    event.label,
    event.note,
    event.visible_to_customer,
    event.created_at
  from jsonb_to_recordset(coalesce(p_timeline_events, '[]'::jsonb)) as event (
    status text,
    label text,
    note text,
    visible_to_customer boolean,
    created_at timestamptz
  );

  delete from public.warranties
  where repair_request_id = request_id;

  if p_warranty is not null and jsonb_typeof(p_warranty) = 'object' then
    insert into public.warranties (
      repair_request_id,
      days,
      starts_at,
      expires_at,
      notes
    )
    values (
      request_id,
      (p_warranty ->> 'days')::integer,
      (p_warranty ->> 'starts_at')::timestamptz,
      (p_warranty ->> 'expires_at')::timestamptz,
      p_warranty ->> 'notes'
    );
  end if;
end;
$$;

revoke execute on function public.persist_repair_request(jsonb, text[], jsonb, jsonb)
from public, anon, authenticated;
grant execute on function public.persist_repair_request(jsonb, text[], jsonb, jsonb)
to service_role;

commit;
