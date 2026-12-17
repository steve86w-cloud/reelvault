-- Run in Supabase SQL editor. Quota metadata only; no photo storage.
create table if not exists public.reelvault_vision_quota (
 user_id uuid not null references auth.users(id) on delete cascade,
 day date not null,
 scans integer not null default 0,
 primary key (user_id,day)
);
alter table public.reelvault_vision_quota enable row level security;
revoke all on public.reelvault_vision_quota from anon,authenticated;
create or replace function public.reelvault_claim_vision_scan()
returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if auth.uid() is null then return false; end if;
 insert into public.reelvault_vision_quota(user_id,day,scans)
 values(auth.uid(),(now() at time zone 'UTC')::date,1)
 on conflict(user_id,day) do update set scans=public.reelvault_vision_quota.scans+1
 where public.reelvault_vision_quota.scans<10
 returning scans into n;
 return coalesce(n,0)>0;
end;
$$;
revoke all on function public.reelvault_claim_vision_scan() from public,anon;
grant execute on function public.reelvault_claim_vision_scan() to authenticated;
