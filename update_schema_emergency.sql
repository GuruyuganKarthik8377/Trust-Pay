-- Add columns for Emergency Accessfeature
ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS secondary_receiver TEXT NULL,
ADD COLUMN IF NOT EXISTS emergency_enabled BOOLEAN DEFAULT FALSE;
