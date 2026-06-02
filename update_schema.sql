-- Drop the old table if it exists
DROP TABLE IF EXISTS public.transactions;

-- Create the updated transactions table matching the new backend schema
CREATE TABLE public.transactions (
    id SERIAL PRIMARY KEY,
    intent_id TEXT UNIQUE NOT NULL,
    amount NUMERIC NOT NULL,
    receiver TEXT NOT NULL,
    tx_hash TEXT NOT NULL,
    block_number BIGINT NOT NULL,
    status TEXT NOT NULL,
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
