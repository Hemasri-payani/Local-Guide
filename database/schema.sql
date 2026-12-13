-- LocalGuide starter schema for Supabase PostgreSQL.
-- Run this file in Supabase SQL Editor.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'tourist' check (role in ('tourist','guide','admin')),
  phone text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text not null,
  state text,
  country text not null default 'India',
  category text not null default 'Heritage',
  description text,
  image_url text,
  latitude double precision,
  longitude double precision,
  estimated_duration text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.guides (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  display_name text not null,
  bio text,
  city text not null,
  languages text[] not null default '{}',
  years_experience integer not null default 0 check (years_experience >= 0),
  hourly_rate numeric(10,2) not null check (hourly_rate >= 0),
  photo_url text,
  is_verified boolean not null default false,
  is_active boolean not null default true,
  rating numeric(3,2) not null default 0,
  review_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.guide_availability (
  id uuid primary key default gen_random_uuid(),
  guide_id uuid not null references public.guides(id) on delete cascade,
  available_date date not null,
  start_time time not null,
  end_time time not null,
  is_available boolean not null default true,
  check (end_time > start_time),
  unique (guide_id, available_date, start_time, end_time)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  tourist_user_id uuid not null references public.profiles(id),
  guide_id uuid not null references public.guides(id),
  destination_id uuid not null references public.destinations(id),
  pickup_location text not null,
  booking_date date not null,
  start_time time not null,
  duration_hours integer not null check (duration_hours between 1 and 12),
  notes text,
  total_amount numeric(10,2) not null check (total_amount >= 0),
  booking_status text not null default 'pending'
    check (booking_status in ('pending','accepted','rejected','confirmed','completed','cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid','pending','paid','refunded')),
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  tourist_user_id uuid not null references public.profiles(id),
  guide_id uuid not null references public.guides(id),
  rating integer not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.favourites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  destination_id uuid references public.destinations(id) on delete cascade,
  guide_id uuid references public.guides(id) on delete cascade,
  created_at timestamptz not null default now(),
  check ((destination_id is not null)::int + (guide_id is not null)::int = 1)
);

create index if not exists idx_destinations_city on public.destinations(city);
create index if not exists idx_guides_city on public.guides(city);
create index if not exists idx_guides_rate on public.guides(hourly_rate);
create index if not exists idx_bookings_tourist on public.bookings(tourist_user_id);
create index if not exists idx_bookings_guide_date on public.bookings(guide_id, booking_date);

-- Create a profile row automatically after Supabase Auth signup.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'New user'),
    case when new.raw_user_meta_data->>'role' in ('tourist','guide')
      then new.raw_user_meta_data->>'role' else 'tourist' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.destinations enable row level security;
alter table public.guides enable row level security;
alter table public.guide_availability enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.favourites enable row level security;

create policy "Profiles readable by owner" on public.profiles
for select to authenticated using (auth.uid() = id);
create policy "Profiles editable by owner" on public.profiles
for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create policy "Active destinations are public" on public.destinations
for select to anon, authenticated using (is_active = true);

create policy "Active guides are public" on public.guides
for select to anon, authenticated using (is_active = true);
create policy "Guide owner can insert profile" on public.guides
for insert to authenticated with check (auth.uid() = user_id);
create policy "Guide owner can update profile" on public.guides
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Availability readable" on public.guide_availability
for select to anon, authenticated using (is_available = true);
create policy "Guide manages availability" on public.guide_availability
for all to authenticated using (
  exists (select 1 from public.guides g where g.id = guide_id and g.user_id = auth.uid())
) with check (
  exists (select 1 from public.guides g where g.id = guide_id and g.user_id = auth.uid())
);

create policy "Tourist reads own bookings" on public.bookings
for select to authenticated using (tourist_user_id = auth.uid());
create policy "Guide reads assigned bookings" on public.bookings
for select to authenticated using (
  exists (select 1 from public.guides g where g.id = guide_id and g.user_id = auth.uid())
);
create policy "Tourist creates own bookings" on public.bookings
for insert to authenticated with check (tourist_user_id = auth.uid());

create policy "Reviews are public" on public.reviews
for select to anon, authenticated using (true);
create policy "Tourist creates own review" on public.reviews
for insert to authenticated with check (tourist_user_id = auth.uid());

create policy "Users manage own favourites" on public.favourites
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Starter destination records; replace/add your curated destination content.
insert into public.destinations (name,city,state,category,description,image_url,estimated_duration)
values
('Charminar','Hyderabad','Telangana','Heritage','Explore Hyderabad’s iconic monument and the lively lanes around it.','https://images.unsplash.com/photo-1565552629475-7a5f4f8f8b9d?auto=format&fit=crop&w=1000&q=85','1–2 hours'),
('Golconda Fort','Hyderabad','Telangana','History','Discover the stories, architecture and views of this historic fort.','https://images.unsplash.com/photo-1606293926075-69a00db_ac21?auto=format&fit=crop&w=1000&q=85','2–3 hours'),
('Taj Mahal','Agra','Uttar Pradesh','Heritage','Experience one of the world’s best-known architectural landmarks.','https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1000&q=85','2–3 hours')
on conflict do nothing;
