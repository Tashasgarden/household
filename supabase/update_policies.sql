-- 기존 정책(로그인 사용자 전용)을 제거하고, 로그인 없이 anon key로 접근 가능하도록 변경합니다.
drop policy if exists "Users can view their own expenses" on public.expense;
drop policy if exists "Users can insert their own expenses" on public.expense;
drop policy if exists "Users can update their own expenses" on public.expense;
drop policy if exists "Users can delete their own expenses" on public.expense;

drop policy if exists "Anyone can view expenses" on public.expense;
drop policy if exists "Anyone can insert expenses" on public.expense;
drop policy if exists "Anyone can delete expenses" on public.expense;

create policy "Anyone can view expenses"
  on public.expense for select
  using (true);

create policy "Anyone can insert expenses"
  on public.expense for insert
  with check (true);

create policy "Anyone can delete expenses"
  on public.expense for delete
  using (true);

-- user_id 컬럼이 있을 때만(첫 버전 스크립트를 이미 실행한 경우) not null 제약을 제거합니다.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'expense' and column_name = 'user_id'
  ) then
    alter table public.expense alter column user_id drop not null;
  end if;
end $$;

-- RLS가 켜져 있는지, 정책이 잘 들어갔는지 확인
select policyname, cmd, permissive from pg_policies where tablename = 'expense';
