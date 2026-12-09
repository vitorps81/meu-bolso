-- =====================================================================
-- MeuBolso - Esquema do banco de dados (PostgreSQL / Supabase)
-- Como usar: Supabase -> SQL Editor -> New query -> cole tudo -> Run
-- Os usuários ficam na tabela auth.users, gerenciada pelo Supabase Auth.
-- =====================================================================

-- ---------- Categorias ----------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null check (char_length(name) between 1 and 40),
  type        text not null check (type in ('income', 'expense')),
  color       text not null default '#6c757d' check (color ~ '^#[0-9a-fA-F]{6}$'),
  created_at  timestamptz not null default now(),
  unique (user_id, name, type)
);

-- ---------- Lançamentos (receitas e despesas) ----------
create table if not exists public.transactions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  category_id  uuid references public.categories(id) on delete set null,
  description  text not null check (char_length(description) between 1 and 120),
  amount       numeric(12, 2) not null check (amount > 0),
  type         text not null check (type in ('income', 'expense')),
  date         date not null default current_date,
  created_at   timestamptz not null default now()
);

create index if not exists idx_transactions_user_date on public.transactions (user_id, date desc);
create index if not exists idx_transactions_category on public.transactions (category_id);
create index if not exists idx_categories_user on public.categories (user_id);

-- ---------- Segurança (Row Level Security) ----------
-- Cada usuário só enxerga/altera os próprios dados, mesmo que alguém use a
-- chave "anon" diretamente. O backend usa a service_role (que ignora o RLS)
-- e por isso sempre filtra por user_id nas consultas.
alter table public.categories   enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "categories_own" on public.categories;
create policy "categories_own" on public.categories
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "transactions_own" on public.transactions;
create policy "transactions_own" on public.transactions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
