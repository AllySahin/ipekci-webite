-- ============================================
-- İpekci Turizm - Supabase PostgreSQL Schema
-- IF NOT EXISTS ile güvenli çalışır (idempotent)
-- ============================================

-- updated_at otomatik güncelleme trigger fonksiyonu
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ============================================
-- 1. Tours (Turlar)
-- ============================================
create table if not exists tours (
  id bigint generated always as identity primary key,
  title_tr text not null,
  title_ar text not null,
  description_tr text not null,
  description_ar text not null,
  category varchar(100) not null,
  departure_city varchar(200) not null,
  departure_date timestamptz not null,
  return_date timestamptz not null,
  days int not null,
  nights int not null,
  price_2_person int not null,
  price_3_person int not null,
  price_4_person int not null,
  airline varchar(200) not null,
  hotel_makkah varchar(300),
  hotel_madinah varchar(300),
  kaaba_distance int,
  masjid_distance int,
  hotel_name varchar(300),
  image text not null,
  package_name_tr varchar(300) not null,
  package_name_ar varchar(300) not null,
  included_tr jsonb not null default '[]'::jsonb,
  included_ar jsonb not null default '[]'::jsonb,
  excluded_tr jsonb not null default '[]'::jsonb,
  excluded_ar jsonb not null default '[]'::jsonb,
  itinerary_tr jsonb not null default '[]'::jsonb,
  itinerary_ar jsonb not null default '[]'::jsonb,
  is_active boolean default true,
  featured boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists tours_updated_at on tours;
create trigger tours_updated_at
  before update on tours
  for each row execute function update_updated_at_column();

-- ============================================
-- 2. Sliders
-- ============================================
create table if not exists sliders (
  id bigint generated always as identity primary key,
  title_tr text not null,
  title_ar text not null,
  subtitle_tr text,
  subtitle_ar text,
  image text not null,
  link text,
  "order" int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists sliders_updated_at on sliders;
create trigger sliders_updated_at
  before update on sliders
  for each row execute function update_updated_at_column();

-- ============================================
-- 3. Testimonials (Referanslar)
-- ============================================
create table if not exists testimonials (
  id bigint generated always as identity primary key,
  name_tr varchar(300) not null,
  name_ar varchar(300) not null,
  comment_tr text not null,
  comment_ar text not null,
  rating int default 5,
  company varchar(300),
  image text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists testimonials_updated_at on testimonials;
create trigger testimonials_updated_at
  before update on testimonials
  for each row execute function update_updated_at_column();

-- ============================================
-- 4. Customers (Müşteriler)
-- ============================================
create table if not exists customers (
  id bigint generated always as identity primary key,
  name varchar(300) not null,
  phone varchar(20) not null,
  email varchar(300),
  tour_id int,
  tour_name text,
  notes text,
  source varchar(100),
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists customers_updated_at on customers;
create trigger customers_updated_at
  before update on customers
  for each row execute function update_updated_at_column();

-- ============================================
-- 5. MessageLogs (Mesaj Geçmişi)
-- ============================================
create table if not exists message_logs (
  id bigint generated always as identity primary key,
  message_type varchar(50) not null,
  recipients jsonb not null default '[]'::jsonb,
  message text not null,
  total_recipients int not null,
  success_count int default 0,
  fail_count int default 0,
  status varchar(50) not null,
  response text,
  sent_by varchar(200),
  created_at timestamptz default now()
);

-- ============================================
-- 6. Settings (Site Ayarları)
-- ============================================
create table if not exists settings (
  id bigint generated always as identity primary key,
  key varchar(200) unique not null,
  value text not null,
  description text,
  updated_at timestamptz default now()
);

drop trigger if exists settings_updated_at on settings;
create trigger settings_updated_at
  before update on settings
  for each row execute function update_updated_at_column();

-- ============================================
-- 7. Team (Ekip Üyeleri)
-- ============================================
create table if not exists team (
  id bigint generated always as identity primary key,
  name varchar(300) not null,
  position_tr varchar(200) not null,
  position_ar varchar(200) not null,
  bio_tr text,
  bio_ar text,
  image text,
  "order" int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists team_updated_at on team;
create trigger team_updated_at
  before update on team
  for each row execute function update_updated_at_column();

-- ============================================
-- 8. Gallery (Galeri)
-- ============================================
create table if not exists gallery (
  id bigint generated always as identity primary key,
  title_tr text not null,
  title_ar text not null,
  description_tr text,
  description_ar text,
  image text not null,
  category varchar(100) not null,
  "order" int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists gallery_updated_at on gallery;
create trigger gallery_updated_at
  before update on gallery
  for each row execute function update_updated_at_column();

-- ============================================
-- 9. Representatives (Temsilciler)
-- ============================================
create table if not exists representatives (
  id bigint generated always as identity primary key,
  city varchar(200) not null,
  name varchar(300) not null,
  phone varchar(20) not null,
  email varchar(300) not null,
  address text not null,
  image text,
  "order" int default 0,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists representatives_updated_at on representatives;
create trigger representatives_updated_at
  before update on representatives
  for each row execute function update_updated_at_column();

-- ============================================
-- 10. GalleryCategories (Galeri Kategorileri)
-- ============================================
create table if not exists gallery_categories (
  id bigint generated always as identity primary key,
  label varchar(100) not null,
  value varchar(100) unique not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists gallery_categories_updated_at on gallery_categories;
create trigger gallery_categories_updated_at
  before update on gallery_categories
  for each row execute function update_updated_at_column();

-- ============================================
-- 11. Comments (Yorumlar)
-- ============================================
create table if not exists comments (
  id bigint generated always as identity primary key,
  name varchar(300) not null,
  email varchar(300),
  comment text not null,
  rating int default 5,
  is_approved boolean default false,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

drop trigger if exists comments_updated_at on comments;
create trigger comments_updated_at
  before update on comments
  for each row execute function update_updated_at_column();

-- ============================================
-- Row Level Security (RLS)
-- ============================================
alter table tours enable row level security;
alter table sliders enable row level security;
alter table testimonials enable row level security;
alter table team enable row level security;
alter table gallery enable row level security;
alter table representatives enable row level security;
alter table gallery_categories enable row level security;
alter table comments enable row level security;
alter table customers enable row level security;
alter table message_logs enable row level security;
alter table settings enable row level security;

-- Mevcut politikaları sil ve yeniden oluştur
drop policy if exists "Public read active tours" on tours;
drop policy if exists "Public read active sliders" on sliders;
drop policy if exists "Public read active testimonials" on testimonials;
drop policy if exists "Public read active team" on team;
drop policy if exists "Public read active gallery" on gallery;
drop policy if exists "Public read active representatives" on representatives;
drop policy if exists "Public read gallery categories" on gallery_categories;
drop policy if exists "Public read approved comments" on comments;
drop policy if exists "Public insert comments" on comments;

-- Website (anon) için okuma politikaları
create policy "Public read active tours" on tours for select using (is_active = true);
create policy "Public read active sliders" on sliders for select using (is_active = true);
create policy "Public read active testimonials" on testimonials for select using (is_active = true);
create policy "Public read active team" on team for select using (is_active = true);
create policy "Public read active gallery" on gallery for select using (is_active = true);
create policy "Public read active representatives" on representatives for select using (is_active = true);
create policy "Public read gallery categories" on gallery_categories for select using (true);
create policy "Public read approved comments" on comments for select using (is_approved = true and is_active = true);
create policy "Public insert comments" on comments for insert with check (true);
