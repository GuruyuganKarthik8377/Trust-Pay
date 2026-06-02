const { supabase } = require('./services/supabaseService');

async function testSupabase() {
    console.log("Testing Supabase connection...");

    if (!supabase) {
        console.error("Supabase client is not initialized.");
        process.exit(1);
    }

    // 1. Test Database (Insert and Select)
    console.log("\n1️⃣ Testing Database...");
    const testIntentId = Date.now();

    // Insert
    const { error: insertError } = await supabase
        .from('transactions')
        .insert([
            { intent_id: testIntentId, amount: "100", to_address: "0xTestAddress", tx_hash: "0xTestHash", status: 'COMPLETED' }
        ]);

    if (insertError) {
        console.error("❌ Database Insert Failed:", insertError.message);
    } else {
        console.log("✅ Database Insert Successful!");

        // Select
        const { data, error: selectError } = await supabase
            .from('transactions')
            .select('*')
            .eq('intent_id', testIntentId);

        if (selectError || !data || data.length === 0) {
            console.error("❌ Database Select Failed:", selectError ? selectError.message : "No data found");
        } else {
            console.log("✅ Database Select Successful! Retrieved data:", data[0].intent_id);
        }
    }

    // 2. Test Storage
    console.log("\n2️⃣ Testing Storage...");
    const testFileContent = Buffer.from('HelloWorld');
    const testFileName = `test_${Date.now()}.txt`;

    const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from('documents')
        .upload(testFileName, testFileContent, {
            contentType: 'text/plain',
            upsert: true
        });

    if (uploadError) {
        console.error("❌ Storage Upload Failed:", uploadError.message);
    } else {
        console.log("✅ Storage Upload Successful! File path:", uploadData.path);

        const { data: urlData } = supabase
            .storage
            .from('documents')
            .getPublicUrl(testFileName);

        console.log("✅ Public URL generated:", urlData.publicUrl);
    }

    console.log("\n🎉 Verification complete!");
}

testSupabase();
