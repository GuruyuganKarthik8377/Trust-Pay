-- Create the transactions table
CREATE TABLE transactions (
    id SERIAL PRIMARY KEY,
    intent_id BIGINT UNIQUE NOT NULL,
    amount TEXT NOT NULL,
    to_address TEXT NOT NULL,
    tx_hash TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Note: To set up Storage, you'll need to use the Supabase Dashboard UI:
-- 1. Go to Storage in the left side menu
-- 2. Click "New Bucket"
-- 3. Name it "documents"
-- 4. Mark "Public bucket" as true based on your preference
