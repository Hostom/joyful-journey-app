alter table public.properties
  add column if not exists video_url text,
  add column if not exists status text,
  add column if not exists purpose text not null default 'venda'
    check (purpose in ('venda', 'aluguel'));
