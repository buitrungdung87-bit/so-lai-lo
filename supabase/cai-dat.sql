-- Cài đặt kho dữ liệu Supabase cho phần mềm "Sổ Lãi Lỗ".
-- Cách dùng: Supabase → SQL Editor → New query → dán TOÀN BỘ file này → bấm Run. Chạy lại nhiều lần cũng không sao.
--
-- Chỉ lưu SỐ LIỆU (sổ nạp rút, bảng kết quả XS). Ảnh không đưa lên đây.
-- Mỗi dòng thuộc về một tài khoản; chỉ chính tài khoản đó đọc/ghi được (Row Level Security).

create table if not exists public.items (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind    text not null,                               -- tx: giao dịch nạp/rút; xs: bảng kết quả theo ngày; lt: lý thuyết
  id      text not null,                               -- mã giao dịch, hoặc ngày (yyyy-mm-dd) với bảng kết quả
  data    jsonb not null,
  upd     bigint not null,                             -- thời điểm sửa trên máy (để biết bản nào mới hơn)
  del     boolean not null default false,              -- đã xóa
  srv     timestamptz not null default now(),          -- thời điểm máy chủ nhận (để các máy lấy phần mới)
  primary key (user_id, kind, id)
);
create index if not exists items_user_srv on public.items (user_id, srv);

-- Các loại dữ liệu được phép (chạy lại file này khi phần mềm thêm loại mới)
alter table public.items drop constraint if exists items_kind_check;
alter table public.items add constraint items_kind_check check (kind in ('tx', 'xs', 'lt'));

-- Máy chủ tự ghi thời điểm nhận mỗi lần thêm/sửa
create or replace function public.items_touch() returns trigger
language plpgsql as $$
begin
  new.srv := clock_timestamp();
  return new;
end $$;
drop trigger if exists items_touch on public.items;
create trigger items_touch before insert or update on public.items
  for each row execute function public.items_touch();

-- Khóa dữ liệu: mỗi tài khoản chỉ thấy và sửa dữ liệu của mình
alter table public.items enable row level security;
drop policy if exists "chu_so_huu" on public.items;
create policy "chu_so_huu" on public.items
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
revoke all on public.items from anon;
grant select, insert, update, delete on public.items to authenticated;

-- "Gõ cửa": GitHub gọi hàm này mỗi 3 ngày để kho không bị tạm ngưng. Không đọc hay trả về dữ liệu nào.
create or replace function public.ping() returns timestamptz
language sql security definer set search_path = '' as $$ select now() $$;
revoke all on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;
