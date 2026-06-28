-- =======================================================
-- Makers Colombia por Venezuela - Supabase Database Setup
-- Ejecuta este script en: Supabase Dashboard > SQL Editor
-- =======================================================

-- 1. TABLA: Perfiles de Usuario
create table if not exists public.profiles (
  id        uuid references auth.users(id) on delete cascade primary key,
  name      text not null default '',
  empresa   text default '',
  pais      text default '',
  role      text not null default 'maker' check (role in ('maker', 'admin'))
);

-- 2. TABLA: Piezas / Modelos 3D
create table if not exists public.items (
  id             text primary key,
  name           text not null,
  "desc"         text default '',
  priority       text not null default 'normal' check (priority in ('normal', 'alta')),
  created_by     text not null default '',
  created_by_id  uuid references public.profiles(id) on delete set null,
  photo          text,
  created_at     timestamptz default now()
);

-- 3. TABLA: Registros de Produccion
create table if not exists public.production_logs (
  id         text primary key,
  item_id    text references public.items(id) on delete set null,
  user_name  text not null,
  user_id    uuid references public.profiles(id) on delete set null,
  user_pais  text default '',
  fab        integer not null default 0,
  ent        integer not null default 0,
  notas      text default '',
  fecha      date not null default current_date,
  created_at timestamptz default now()
);

-- =======================================================
-- ROW LEVEL SECURITY (RLS)
-- =======================================================
alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.production_logs enable row level security;

-- PROFILES
drop policy if exists "Auth view profiles" on public.profiles;
create policy "Auth view profiles"   on public.profiles for select to authenticated using (true);
drop policy if exists "Insert own profile" on public.profiles;
create policy "Insert own profile"   on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Update own profile" on public.profiles;
create policy "Update own profile"   on public.profiles for update to authenticated using (auth.uid() = id);
drop policy if exists "Admin update profile" on public.profiles;
create policy "Admin update profile" on public.profiles for update to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));
drop policy if exists "Admin delete profile" on public.profiles;
create policy "Admin delete profile" on public.profiles for delete to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- ITEMS
drop policy if exists "Auth view items" on public.items;
create policy "Auth view items"    on public.items for select to authenticated using (true);
drop policy if exists "Auth insert items" on public.items;
create policy "Auth insert items"  on public.items for insert to authenticated with check (true);
drop policy if exists "Auth update items" on public.items;
create policy "Auth update items"  on public.items for update to authenticated using (true);
drop policy if exists "Admin delete items" on public.items;
create policy "Admin delete items" on public.items for delete to authenticated
  using (exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'));

-- PRODUCTION LOGS
drop policy if exists "Auth view logs" on public.production_logs;
create policy "Auth view logs"   on public.production_logs for select to authenticated using (true);
drop policy if exists "Auth insert logs" on public.production_logs;
create policy "Auth insert logs" on public.production_logs for insert to authenticated with check (true);

-- Acceso publico para dashboard de invitado
drop policy if exists "Anon view items" on public.items;
create policy "Anon view items" on public.items for select to anon using (true);
drop policy if exists "Anon view logs" on public.production_logs;
create policy "Anon view logs"  on public.production_logs for select to anon using (true);

-- =======================================================
-- TRIGGER: Auto-crear perfil al registrar usuario
-- =======================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, empresa, pais, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'empresa', ''),
    coalesce(new.raw_user_meta_data->>'pais', ''),
    'maker'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =======================================================
-- DATOS INICIALES (Semilla / Seed Data)
-- Opcional: Inserta las piezas demo iniciales en la base de datos
-- =======================================================
insert into public.items (id, name, "desc", priority, created_by, photo) values
  ('itm-1', 'Férula Intrinseco Plus', 'Derecho', 'alta', 'Carlos Mendoza', null),
  ('itm-2', 'Férula Intrinseco Plus', 'Izquierdo', 'alta', 'Carlos Mendoza', null),
  ('itm-3', 'FTM GRANDE Metacarpo', 'Derecho', 'alta', 'Elena Rivas', null),
  ('itm-4', 'FTM GRANDE Metacarpo', 'Izquierdo', 'normal', 'Elena Rivas', null),
  ('itm-5', 'FTM MEDIANA Metacarpo', 'Universal', 'alta', 'Carlos Mendoza', null),
  ('itm-6', 'FTM PEQUEÑA Metacarpo', 'Universal', 'normal', 'Elena Rivas', null),
  ('itm-7', 'Codo Braquiopalmar', 'Mediana', 'alta', 'Carlos Mendoza', null),
  ('itm-8', 'Antebrazo Braquiopalmar', 'Derecho', 'normal', 'Carlos Mendoza', null)
on conflict (id) do nothing;


