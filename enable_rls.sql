-- 1. Enable Row Level Security (RLS) on the table
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- 2. Create a policy to allow anyone to insert rows (since you are using the anon key in your backend currently)
CREATE POLICY "Allow anonymous inserts" 
ON public.transactions 
FOR INSERT 
TO public
WITH CHECK (true);

-- 3. Create a policy to allow anyone to read rows (so your backend can fetch the transactions)
CREATE POLICY "Allow anonymous selects" 
ON public.transactions 
FOR SELECT 
TO public
USING (true);
