-- Drop the old table if it exists
DROP TABLE IF EXISTS public.transactions;

-- Create the updated transactions table matching the full payment lifecycle structure
CREATE TABLE public.transactions (
    id SERIAL PRIMARY KEY,
    intent_id TEXT UNIQUE NOT NULL,
    sender TEXT NOT NULL,
    receiver TEXT NOT NULL,
    amount NUMERIC NOT NULL,
    spend_type TEXT DEFAULT 'Any' NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('PENDING', 'COMPLETED', 'EXPIRED', 'FAILED')),
    tx_hash TEXT,
    block_number BIGINT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security (RLS) on the table
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- Create a policy to allow anyone to insert rows (since you are using the anon key in your backend currently)
CREATE POLICY "Allow anonymous inserts" 
ON public.transactions 
FOR INSERT 
TO public
WITH CHECK (true);

-- Create a policy to allow anyone to read rows (so your backend can fetch the transactions)
CREATE POLICY "Allow anonymous selects" 
ON public.transactions 
FOR SELECT 
TO public
USING (true);

-- Create a policy to allow anyone to update rows (so your backend can update statuses to COMPLETED or EXPIRED)
CREATE POLICY "Allow anonymous updates" 
ON public.transactions 
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);
