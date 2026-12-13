-- Run this ONCE in Supabase: SQL Editor -> New query -> paste -> Run

create table if not exists readings (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  device      text        not null default 'airguard-1',
  have_data   boolean     not null default false,
  status      text,
  aqi         int,
  aqi_cat     text,
  aqi_pm25    int,
  aqi_pm10    int,
  aqi24       int,
  aqi24_valid boolean,
  hours       int,
  pm1         real,
  pm25        real,
  pm10        real,
  temp        real,
  hum         real,
  pres        real,
  gas         real
);

create index if not exists readings_created_idx on readings (created_at desc);

-- Row Level Security ON with NO policies = the public "anon" key can do nothing.
-- Only our Vercel functions (which hold the secret key) can read/write.
alter table readings enable row level security;

-- Averages in 15-minute buckets for the history chart (keeps it under 1000 rows even for 7 days)
create or replace function history_buckets(hours int default 24)
returns table (t timestamptz, aqi_avg int, pm25_avg real, pm10_avg real, temp_avg real, hum_avg real)
language sql stable as $$
  select to_timestamp(floor(extract(epoch from created_at) / 900) * 900),
         round(avg(aqi))::int,
         avg(pm25)::real, avg(pm10)::real, avg(temp)::real, avg(hum)::real
  from readings
  where created_at > now() - make_interval(hours => hours) and have_data
  group by 1
  order by 1;
$$;

-- OPTIONAL housekeeping, run now and then (at 30 s pushes you add ~2,900 rows a day):
-- delete from readings where created_at < now() - interval '60 days';
