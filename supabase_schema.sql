-- =============================================================================
-- SQL Schema to create the 'calculations' table in Supabase
-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/_/editor
-- =============================================================================

-- 1. Create the calculations table
create table if not exists public.calculations (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  sector text not null,
  total_income numeric not null,
  tax_liability numeric not null,
  form_data jsonb not null,
  results jsonb not null,
  created_at timestamptz default now() not null
);

-- 2. Enable Row Level Security (RLS)
alter table public.calculations enable row level security;

-- 3. Create policies to secure database operations

-- Allow users to read only their own calculations
create policy "Users can view their own calculations"
  on public.calculations for select
  using (auth.uid() = user_id);

-- Allow users to insert calculations with their own user_id
create policy "Users can insert their own calculations"
  on public.calculations for insert
  with check (auth.uid() = user_id);

-- Allow users to delete only their own calculations
create policy "Users can delete their own calculations"
  on public.calculations for delete
  using (auth.uid() = user_id);
