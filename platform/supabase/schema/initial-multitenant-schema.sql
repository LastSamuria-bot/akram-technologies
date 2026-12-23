-- AKRAM TECHNOLOGIES: multi-tenant platform foundation
-- Schema snapshot corresponding to the hosted migration create_multitenant_platform_foundation.
-- Apply only to a new/empty project; the hosted project has already received this schema.

create table public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+([a-z0-9-]*[a-z0-9])?$'),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.workspace_members (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','billing')),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (workspace_id, user_id)
);

create table public.product_modules (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  product_key text not null check (product_key in ('akramsite_ai','akramshield_ai','akrambook_ai')),
  enabled boolean not null default false,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, product_key)
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null check (char_length(trim(action)) between 1 and 120),
  resource_type text,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.billing_subscriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  provider text not null default 'not_configured',
  provider_customer_id text,
  provider_subscription_id text unique,
  plan_key text not null default 'free',
  status text not null default 'inactive'
    check (status in ('trialing','active','past_due','canceled','incomplete','inactive','paused')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index workspace_members_user_id_idx on public.workspace_members(user_id);
create index workspace_members_workspace_id_idx on public.workspace_members(workspace_id);
create index product_modules_workspace_id_idx on public.product_modules(workspace_id);
create index audit_logs_workspace_created_at_idx on public.audit_logs(workspace_id, created_at desc);
create index billing_subscriptions_workspace_id_idx on public.billing_subscriptions(workspace_id);

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.product_modules enable row level security;
alter table public.audit_logs enable row level security;
alter table public.billing_subscriptions enable row level security;

create policy "workspace members can view their workspaces"
on public.workspaces for select to authenticated
using (
  created_by = (select auth.uid())
  or exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = id and wm.user_id = (select auth.uid())
  )
);

create policy "authenticated users can create their own workspaces"
on public.workspaces for insert to authenticated
with check (created_by = (select auth.uid()));

create policy "workspace admins can update workspaces"
on public.workspaces for update to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
);

create policy "workspace owners can delete workspaces"
on public.workspaces for delete to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = id
      and wm.user_id = (select auth.uid())
      and wm.role = 'owner'
  )
);

create policy "users can view their own memberships"
on public.workspace_members for select to authenticated
using (user_id = (select auth.uid()));

create policy "workspace creators can add themselves as owner"
on public.workspace_members for insert to authenticated
with check (
  user_id = (select auth.uid())
  and role = 'owner'
  and exists (
    select 1 from public.workspaces w
    where w.id = workspace_id and w.created_by = (select auth.uid())
  )
);

create policy "workspace members can view enabled product modules"
on public.product_modules for select to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id and wm.user_id = (select auth.uid())
  )
);

create policy "workspace admins can create product modules"
on public.product_modules for insert to authenticated
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
);

create policy "workspace admins can update product modules"
on public.product_modules for update to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
)
with check (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
);

create policy "workspace admins can delete product modules"
on public.product_modules for delete to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
);

create policy "workspace owners and admins can read audit logs"
on public.audit_logs for select to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin')
  )
);

create policy "workspace billing roles can read subscriptions"
on public.billing_subscriptions for select to authenticated
using (
  exists (
    select 1 from public.workspace_members wm
    where wm.workspace_id = workspace_id
      and wm.user_id = (select auth.uid())
      and wm.role in ('owner','admin','billing')
  )
);

grant select on public.workspaces, public.workspace_members, public.product_modules,
  public.audit_logs, public.billing_subscriptions to authenticated;
grant insert, update, delete on public.workspaces to authenticated;
grant insert on public.workspace_members to authenticated;
grant insert, update, delete on public.product_modules to authenticated;
