-- =====================================================================
-- FULL-STACK SECURE AUTH & PIN INTEGRATION SCHEMA
-- Run this in your Supabase SQL Editor to prepare your database.
-- =====================================================================

-- 1. Create an 'accounts' table for email/password authentication
CREATE TABLE IF NOT EXISTS public.accounts (
    email TEXT PRIMARY KEY,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anonymous inserts on accounts" ON public.accounts;
CREATE POLICY "Allow anonymous inserts on accounts" 
ON public.accounts FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anonymous selects on accounts" ON public.accounts;
CREATE POLICY "Allow anonymous selects on accounts" 
ON public.accounts FOR SELECT TO public USING (true);


-- 2. Create a 'users' table to store the hashed PIN for the session.
-- Since this is a demo environment, we will use a single 'default_user'.
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,
    pin_hash TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow anonymous inserts" ON public.users;
CREATE POLICY "Allow anonymous inserts" 
ON public.users FOR INSERT TO public WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anonymous selects" ON public.users;
CREATE POLICY "Allow anonymous selects" 
ON public.users FOR SELECT TO public USING (true);

DROP POLICY IF EXISTS "Allow anonymous updates" ON public.users;
CREATE POLICY "Allow anonymous updates" 
ON public.users FOR UPDATE TO public USING (true);
