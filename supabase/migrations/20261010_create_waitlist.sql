-- Migration: Create Waitlist Table for Prificient Pre-Launch Landing Page
-- Table schema: id, email (unique), platform, order_volume, consent (boolean), source, created_at

CREATE TABLE IF NOT EXISTS public.waitlist (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    platform TEXT,
    order_volume TEXT,
    consent BOOLEAN NOT NULL DEFAULT false,
    source TEXT NOT NULL DEFAULT 'landing',
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- Index on email for fast lookups
CREATE INDEX IF NOT EXISTS idx_waitlist_email ON public.waitlist (lower(email));
CREATE INDEX IF NOT EXISTS idx_waitlist_created_at ON public.waitlist (created_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.waitlist ENABLE ROW LEVEL SECURITY;

-- Note: The server-side API uses the Supabase service_role key to insert records,
-- which bypasses RLS securely without exposing public insert/select permissions to anon users.
