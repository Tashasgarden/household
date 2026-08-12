-- expense 테이블 생성 (로그인 없는 개인용 앱 기준)
create table if not exists public.expense (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  type text not null check (type in ('income', 'expense')),
  title text not null,
  amount numeric(12, 2) not null check (amount > 0),
  memo text,
  created_at timestamptz not null default now()
);

-- 날짜순 조회를 위한 인덱스
create index if not exists expense_date_idx on public.expense (date);

-- Row Level Security 활성화
alter table public.expense enable row level security;

-- 로그인 기능이 없으므로 anon key로 누구나 조회/추가 가능하도록 허용
-- (여러 사용자가 쓰는 서비스로 확장할 계획이면 auth 붙이고 정책을 user_id 기반으로 바꿀 것)
create policy "Anyone can view expenses"
  on public.expense for select
  using (true);

create policy "Anyone can insert expenses"
  on public.expense for insert
  with check (true);

create policy "Anyone can delete expenses"
  on public.expense for delete
  using (true);
