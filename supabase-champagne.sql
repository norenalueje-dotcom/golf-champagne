-- Golf Champagne · Base de datos propia (separada de la de los sábados) con su PIN.
-- Cómo usarlo: Supabase › SQL Editor › New query › pega todo esto,
-- cambia TU-PIN (abajo del todo) por el PIN del grupo y pulsa Run.
-- El PIN no lo guardes en ningún archivo: solo se escribe aquí, en Supabase.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.champ_docs (
  col        text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
alter table public.champ_docs enable row level security;
alter table public.champ_docs replica identity full;
drop policy if exists "champ lectura publica" on public.champ_docs;
create policy "champ lectura publica" on public.champ_docs for select to anon, authenticated using (true);
revoke all on public.champ_docs from anon, authenticated;
grant select on public.champ_docs to anon, authenticated;

create table if not exists public.champ_secret (
  id       int primary key default 1 check (id = 1),
  pin_hash text not null
);
alter table public.champ_secret enable row level security;
revoke all on public.champ_secret from anon, authenticated;

create or replace function public.champ_check(p_pin text)
returns boolean language sql stable security definer
set search_path = public, extensions as $$
  select coalesce(length(p_pin) between 4 and 64, false)
     and exists (select 1 from public.champ_secret s where s.pin_hash = extensions.crypt(p_pin, s.pin_hash));
$$;

create or replace function public.champ_put(p_pin text, p_col text, p_id text, p_data jsonb)
returns void language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.champ_check(p_pin) then
    raise exception 'PIN incorrecto' using errcode = '28000';
  end if;
  if p_col !~ '^[A-Za-z0-9_.:-]+(/[A-Za-z0-9_.:-]+/[A-Za-z0-9_.:-]+)*$' or length(p_col) > 300
     or p_id !~ '^[A-Za-z0-9_.:-]{1,120}$' then
    raise exception 'Ruta no valida' using errcode = '22023';
  end if;
  if jsonb_typeof(p_data) <> 'object' or octet_length(p_data::text) > 262144 then
    raise exception 'Documento no valido' using errcode = '22023';
  end if;
  insert into public.champ_docs (col, id, data, updated_at)
  values (p_col, p_id, p_data, now())
  on conflict (col, id) do update set data = excluded.data, updated_at = now();
end $$;

create or replace function public.champ_del(p_pin text, p_col text, p_id text)
returns void language plpgsql security definer
set search_path = public, extensions as $$
begin
  if not public.champ_check(p_pin) then
    raise exception 'PIN incorrecto' using errcode = '28000';
  end if;
  delete from public.champ_docs where col = p_col and id = p_id;
end $$;

revoke all on function public.champ_check(text) from public;
revoke all on function public.champ_put(text, text, text, jsonb) from public;
revoke all on function public.champ_del(text, text, text) from public;
grant execute on function public.champ_check(text) to anon, authenticated;
grant execute on function public.champ_put(text, text, text, jsonb) to anon, authenticated;
grant execute on function public.champ_del(text, text, text) to anon, authenticated;

-- Cambios en directo en todos los móviles
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'champ_docs') then
    alter publication supabase_realtime add table public.champ_docs;
  end if;
end $$;

-- El PIN del grupo (mínimo 4 caracteres). Cambia TU-PIN por el que quieras.
insert into public.champ_secret (id, pin_hash)
values (1, extensions.crypt('TU-PIN', extensions.gen_salt('bf')))
on conflict (id) do update set pin_hash = excluded.pin_hash;
