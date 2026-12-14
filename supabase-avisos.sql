-- Golf Champagne · Avisos al móvil (cuando te juegan una carta).
-- Cómo usarlo: Supabase › SQL Editor › New query › pega todo esto y pulsa Run.
-- No hay que cambiar nada: usa el PIN del grupo que ya tienes puesto.

-- Qué móvil es de qué jugador. Nadie puede leer esta tabla desde la web:
-- solo la usan las funciones de abajo.
create table if not exists public.champ_push (
  endpoint   text primary key,
  jid        text not null,
  sub        jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.champ_push enable row level security;
revoke all on public.champ_push from anon, authenticated;

-- Apuntar este móvil para recibir los avisos de un jugador (no hace falta el PIN)
create or replace function public.champ_push_put(p_jid text, p_sub jsonb)
returns void language plpgsql security definer
set search_path = public as $$
begin
  if p_jid !~ '^[A-Za-z0-9_.:-]{1,120}$'
     or jsonb_typeof(p_sub) <> 'object'
     or coalesce(p_sub->>'endpoint', '') !~ '^https://'
     or length(p_sub->>'endpoint') > 1000
     or coalesce(p_sub->'keys'->>'p256dh', '') = ''
     or coalesce(p_sub->'keys'->>'auth', '') = ''
     or octet_length(p_sub::text) > 4000 then
    raise exception 'Datos no validos' using errcode = '22023';
  end if;
  if (select count(*) from public.champ_push) >= 300
     and not exists (select 1 from public.champ_push where endpoint = p_sub->>'endpoint') then
    raise exception 'Demasiados moviles apuntados' using errcode = '54000';
  end if;
  insert into public.champ_push (endpoint, jid, sub, updated_at)
  values (p_sub->>'endpoint', p_jid, p_sub, now())
  on conflict (endpoint) do update set jid = excluded.jid, sub = excluded.sub, updated_at = now();
end $$;

-- Quitar un móvil (al desactivar los avisos, o cuando el móvil ya no existe)
create or replace function public.champ_push_del(p_endpoint text)
returns void language sql security definer
set search_path = public as $$
  delete from public.champ_push where endpoint = p_endpoint;
$$;

-- Los móviles de un jugador, para mandarle el aviso (solo con el PIN del grupo)
create or replace function public.champ_push_list(p_pin text, p_jid text)
returns setof jsonb language plpgsql stable security definer
set search_path = public, extensions as $$
begin
  if not public.champ_check(p_pin) then
    raise exception 'PIN incorrecto' using errcode = '28000';
  end if;
  return query select sub from public.champ_push where jid = p_jid;
end $$;

revoke all on function public.champ_push_put(text, jsonb) from public;
revoke all on function public.champ_push_del(text) from public;
revoke all on function public.champ_push_list(text, text) from public;
grant execute on function public.champ_push_put(text, jsonb) to anon, authenticated;
grant execute on function public.champ_push_del(text) to anon, authenticated;
grant execute on function public.champ_push_list(text, text) to anon, authenticated;
