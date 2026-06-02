const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your_supabase_project_url')) {
    console.error('❌ ERROR: Please add your SUPABASE_URL and SUPABASE_ANON_KEY to the .env file first!');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupSupabase() {
    console.log('🚀 Starting automated Supabase setup...');

    // 1. Create the Storage Bucket
    console.log('\n📦 Creating "documents" storage bucket...');
    const { data: bucketData, error: bucketError } = await supabase.storage.createBucket('documents', {
        public: true,
        allowedMimeTypes: ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'],
        fileSizeLimit: 10485760 // 10MB
    });

    if (bucketError) {
        if (bucketError.message.includes('already exists') || bucketError.message.includes('duplicate')) {
            console.log('✅ Storage bucket "documents" already exists.');
        } else {
            console.error('❌ Failed to create bucket:', bucketError.message);
        }
    } else {
        console.log('✅ Storage bucket "documents" created successfully!');
    }

    // 2. Note about the Database Table
    console.log('\n🗄️ Setting up Database...');
    console.log('⚠️ Note: Supabase restricts creating tables directly via the public Anon key for security reasons.');
    console.log('👉 To create the `transactions` table, you still need to paste the contents of `supabase_setup.sql` into your Supabase SQL Editor and click RUN.');

    console.log('\n🎉 Setup script finished!');
}

setupSupabase();
