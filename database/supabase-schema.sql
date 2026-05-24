create table if not exists menu_categories (
  id uuid primary key,
  name text not null unique,
  emoji text not null default '',
  sort_order integer not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists menu_items (
  id uuid primary key,
  name text not null,
  category text not null,
  cost_price numeric not null default 0,
  selling_price numeric not null default 0,
  stock numeric,
  low_stock_alert numeric,
  emoji text not null default '',
  sort_order integer not null default 0,
  is_combo boolean not null default false,
  combo_items uuid[] not null default '{}',
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists inventory_items (
  id uuid primary key,
  name text not null,
  unit text not null,
  current_stock numeric not null default 0,
  low_stock_alert numeric not null default 0,
  cost_per_unit numeric not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists customers (
  id uuid primary key,
  name text not null,
  phone text not null default '',
  total_credit numeric not null default 0,
  total_paid numeric not null default 0,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists credit_transactions (
  id uuid primary key,
  customer_id uuid not null references customers(id),
  type text not null check (type in ('credit', 'payment')),
  amount numeric not null default 0,
  description text not null default '',
  date date not null,
  order_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists orders (
  id uuid primary key,
  subtotal numeric not null default 0,
  discount numeric not null default 0,
  total numeric not null default 0,
  payment_type text not null check (payment_type in ('Cash', 'UPI', 'Credit', 'Split')),
  cash_amount numeric not null default 0,
  upi_amount numeric not null default 0,
  credit_amount numeric not null default 0,
  customer_name text,
  customer_id uuid references customers(id),
  date date not null,
  created_at timestamptz not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id),
  menu_item_id uuid references menu_items(id),
  item_name text not null,
  category text not null,
  cost_price numeric not null default 0,
  selling_price numeric not null default 0,
  quantity numeric not null default 1,
  discount numeric not null default 0,
  emoji text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table if not exists expenses (
  id uuid primary key,
  description text not null,
  category text not null,
  amount numeric not null default 0,
  date date not null,
  created_at timestamptz not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists orders_date_idx on orders(date);
create index if not exists expenses_date_idx on expenses(date);
create index if not exists order_items_order_id_idx on order_items(order_id);
create index if not exists credit_transactions_customer_id_idx on credit_transactions(customer_id);
