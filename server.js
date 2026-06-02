const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const { createIntent, walletAddress, logFundsReleased, checkIntentExists } = require('./services/blockchainService');
const { supabase } = require('./services/supabaseService');

const app = express();
const PORT = process.env.PORT || 3000;

const transactions = [];

app.use(cors());
app.use(express.json());

// Helper function to hash PINs securely in the backend
function hashPIN(pin) {
    return crypto.createHash('sha256').update(pin).digest('hex');
}

// ----------------------------------------------------
// SECURE PIN MANAGEMENT API
// ----------------------------------------------------

// GET /api/pin/status
// Checks if the user already has a PIN configured in the database
app.get('/api/pin/status', async (req, res) => {
    try {
        if (!supabase) return res.status(500).json({ error: "DB not initialized" });

        const { data, error } = await supabase
            .from('users')
            .select('pin_hash')
            .eq('id', 'default_user')
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 is 'not found'
            throw error;
        }

        if (data && data.pin_hash) {
            res.json({ hasPin: true });
        } else {
            res.json({ hasPin: false });
        }
    } catch (error) {
        console.error("[PIN Error] Failed to check status:", error);
        res.status(500).json({ error: "Failed to check PIN status" });
    }
});

// POST /api/pin/setup
// Securely sets the initial PIN for a user
app.post('/api/pin/setup', async (req, res) => {
    try {
        const { pin } = req.body;
        if (!pin || pin.length !== 4) {
            return res.status(400).json({ success: false, message: "Invalid PIN format" });
        }

        // 1. Check if user already has a PIN
        const { data: existingUser } = await supabase
            .from('users')
            .select('pin_hash')
            .eq('id', 'default_user')
            .single();

        if (existingUser && existingUser.pin_hash) {
            return res.status(403).json({ success: false, message: "PIN is already setup. Cannot overwrite." });
        }

        // 2. Hash and store
        const hashedPin = hashPIN(pin);

        const { error } = await supabase
            .from('users')
            .upsert({ id: 'default_user', pin_hash: hashedPin });

        if (error) throw error;

        res.json({ success: true, message: "PIN successfully configured" });
    } catch (error) {
        console.error("[PIN Error] Failed to setup PIN:", error);
        res.status(500).json({ success: false, message: "Internal server error" });
    }
});

// ----------------------------------------------------
// TRANSACTION & INTENT API
// ----------------------------------------------------

// POST /api/intent/create
// Creates a new intent on the blockchain
app.post('/api/intent/create', async (req, res) => {
    try {
        const { amount, receiver, pin, expirationMinutes, spend_type, secondary_receiver, emergency_enabled } = req.body;

        if (!pin || pin.length !== 4) {
            return res.status(403).json({ success: false, message: "A valid 4-digit PIN is required to authorize this transaction." });
        }

        // --- STRICT BACKEND PIN AUTHORIZATION ---
        const { data: userRecord, error: userError } = await supabase
            .from('users')
            .select('pin_hash')
            .eq('id', 'default_user')
            .single();

        if (userError || !userRecord || !userRecord.pin_hash) {
            return res.status(403).json({ success: false, message: "No PIN configured. Please set up a PIN first." });
        }

        const hashedInput = hashPIN(pin);
        if (hashedInput !== userRecord.pin_hash) {
            return res.status(401).json({ success: false, message: "Invalid PIN. Transaction rejected." });
        }
        // ----------------------------------------

        // --- LIFECYCLE: CREATE PENDING INTENT ---
        const intentId = Date.now().toString();

        // Calculate dynamic expiration from user payload (default to 5 mins)
        const expiryDuration = expirationMinutes ? parseInt(expirationMinutes, 10) : 5;
        const expiresAt = new Date();
        expiresAt.setMinutes(expiresAt.getMinutes() + expiryDuration);

        // Simulated sender string (could be user ID or similar)
        const sender = "default_user";

        const { error: dbError } = await supabase
            .from('transactions')
            .insert([
                {
                    intent_id: intentId,
                    amount: Number(amount),
                    sender: sender,
                    receiver: receiver,
                    spend_type: spend_type || "Any",
                    secondary_receiver: secondary_receiver || null,
                    emergency_enabled: emergency_enabled === true,
                    status: 'PENDING',
                    expires_at: expiresAt.toISOString()
                    // tx_hash and block_number are initially null
                }
            ]);

        if (dbError) {
            return res.status(500).json({
                success: false,
                message: "Failed to initialize the pending intent.",
                error: dbError.message
            });
        }

        res.json({
            success: true,
            message: "Intent initialized successfully. Awaiting claim.",
            intentId: intentId,
            status: "PENDING",
            expiresAt: expiresAt.toISOString()
        });

    } catch (error) {
        console.error("[API Error] Failed to create intent:", error);
        res.status(500).json({
            success: false,
            message: "Failed to process transaction",
            error: error.message
        });
    }
});

// POST /api/intent/emergency
// Transfers a pending intent to a secondary trusted contact
app.post('/api/intent/emergency', async (req, res) => {
    try {
        const { intent_id, requester } = req.body;

        if (!intent_id || !requester) {
            return res.status(400).json({ success: false, message: "intent_id and requester are required" });
        }

        // 1. Fetch transaction
        const { data: tx, error: fetchErr } = await supabase
            .from('transactions')
            .select('*')
            .eq('intent_id', intent_id)
            .single();

        if (fetchErr || !tx) {
            return res.status(404).json({ success: false, message: "Intent not found" });
        }

        // 2. Validate Status
        if (tx.status !== 'PENDING') {
            return res.status(400).json({ success: false, message: `Cannot transfer in current status (${tx.status})` });
        }

        // 3. Validate Emergency Config
        if (tx.emergency_enabled !== true) {
            return res.status(400).json({ success: false, message: "Emergency transfer is not enabled for this intent" });
        }

        if (!tx.secondary_receiver) {
            return res.status(400).json({ success: false, message: "No secondary receiver specified" });
        }

        // 4. Validate Requester
        if (tx.receiver !== requester) {
            return res.status(403).json({ success: false, message: "Only the original receiver can initiate an emergency transfer" });
        }

        // 5. Execute Blockchain Event
        const { logEmergencyTransfer, createIntent, checkIntentExists } = require('./services/blockchainService');
        // We must log the creation of the intent before we can log its emergency transfer.
        // If it was already transferred, it might already exist.
        const exists = await checkIntentExists(intent_id);
        if (!exists) {
            await createIntent(intent_id);
        }

        const txResult = await logEmergencyTransfer(intent_id);

        // 6. Update Database
        const { error: updateErr } = await supabase
            .from('transactions')
            .update({
                receiver: tx.secondary_receiver,
                status: 'TRANSFERRED'
            })
            .eq('intent_id', intent_id);

        if (updateErr) {
            throw updateErr;
        }

        res.json({
            success: true,
            message: "Emergency transfer completed.",
            newReceiver: tx.secondary_receiver,
            transactionHash: txResult.hash
        });

    } catch (error) {
        console.error("[API Error] Failed to process emergency transfer:", error);
        res.status(500).json({
            success: false,
            message: "Failed to process emergency transfer",
            error: error.message
        });
    }
});

// POST /api/intent/claim
// Claims a pending intent by the designated receiver and triggers funds release
app.post('/api/intent/claim', async (req, res) => {
    try {
        const { intent_id, receiver, intended_spend_type } = req.body;

        if (!intent_id || !receiver) {
            return res.status(400).json({ success: false, message: "Intent ID and Receiver are required" });
        }

        // 1. Fetch the transaction from Supabase
        const { data: tx, error: fetchErr } = await supabase
            .from('transactions')
            .select('*')
            .eq('intent_id', intent_id)
            .single();

        if (fetchErr || !tx) {
            return res.status(404).json({ success: false, message: "Intent not found" });
        }

        // 2. Check Expiration
        const now = new Date();
        const expiresAt = new Date(tx.expires_at);

        if (now > expiresAt && tx.status === 'PENDING') {
            // Actively expire it now
            await supabase.from('transactions').update({ status: 'EXPIRED' }).eq('intent_id', intent_id);
            return res.status(400).json({ success: false, message: "Intent has expired" });
        }

        // 3. Status Validation
        if (tx.status === 'COMPLETED') {
            return res.status(400).json({ success: false, message: "Intent already completed" });
        }
        if (tx.status === 'EXPIRED') {
            return res.status(400).json({ success: false, message: "Intent has expired" });
        }
        if (tx.status !== 'PENDING' && tx.status !== 'TRANSFERRED') {
            return res.status(400).json({ success: false, message: `Intent cannot be claimed (Status: ${tx.status})` });
        }

        // 4. Receiver Validation
        if (tx.receiver !== receiver) {
            // Technically invalid usage
            return res.status(403).json({ success: false, message: "Receiver mismatch. You are not authorized to claim this intent." });
        }

        // 5. Spend Type Category Restriction Validation
        if (tx.spend_type && tx.spend_type !== 'Any') {
            if (!intended_spend_type || intended_spend_type !== tx.spend_type) {
                return res.status(403).json({
                    success: false,
                    message: `Restricted Funds! This payment can solely be claimed for '[${tx.spend_type}]' purposes.`
                });
            }
        }

        // 5. VALID! Execute on Blockchain
        let txResult;
        if (tx.status === 'TRANSFERRED') {
            txResult = await logFundsReleased(intent_id);
        } else {
            txResult = await createIntent(intent_id);
        }

        transactions.push({
            intentId: intent_id,
            amount: tx.amount,
            receiver: tx.receiver,
            txHash: txResult.hash,
            blockNumber: txResult.blockNumber,
            timestamp: Date.now(),
        });

        // 6. Update Database Status
        const { error: updateErr } = await supabase
            .from('transactions')
            .update({
                status: 'COMPLETED',
                tx_hash: txResult.hash,
                block_number: txResult.blockNumber
            })
            .eq('intent_id', intent_id);

        if (updateErr) {
            throw updateErr;
        }

        res.json({
            success: true,
            message: "Intent successfully claimed. Funds released.",
            transactionHash: txResult.hash,
            blockNumber: txResult.blockNumber
        });

    } catch (error) {
        console.error("[API Error] Failed to claim intent:", error);
        res.status(500).json({
            success: false,
            message: "Failed to claim intent",
            error: error.message
        });
    }
});

// POST /api/auth/login
// Backend Login with Auto-Registration and Secure Password Verification
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Email and password are required' });
        }

        const pwdHash = crypto.createHash('sha256').update(password).digest('hex');

        // 1. Check if user account already exists in Supabase
        const { data: existingUser, error: checkErr } = await supabase
            .from('accounts')
            .select('*')
            .eq('email', email)
            .single();

        if (checkErr && checkErr.code !== 'PGRST116') {
            throw checkErr; // Real DB error (other than 'No rows found')
        }

        if (existingUser) {
            // 2a. Found existing email, verify the password securely
            if (existingUser.password_hash === pwdHash) {
                return res.json({
                    success: true,
                    message: 'Login successful',
                    user: { email: email }
                });
            } else {
                return res.status(401).json({ success: false, error: 'Incorrect email or password' });
            }
        } else {
            // 2b. Email not found: Auto-register user securely on first login
            const { error: insertErr } = await supabase
                .from('accounts')
                .insert([{ email: email, password_hash: pwdHash }]);

            if (insertErr) throw insertErr;

            return res.json({
                success: true,
                message: 'Account created and logged in',
                user: { email: email }
            });
        }
    } catch (error) {
        console.error("[Login Error]:", error);
        if (error.code === 'PGRST205' || (error.message && error.message.includes('relation "public.accounts" does not exist'))) {
            return res.status(500).json({ success: false, error: 'Backend Setup Required: Please run the SQL script in Supabase first to create the table.' });
        }
        res.status(500).json({ success: false, error: 'Internal Server Error' });
    }
});

// GET /api/intent/:id
// Gets the status of an intent, dynamically expiring it if time has passed
app.get('/api/intent/:id', async (req, res) => {
    try {
        const intentId = req.params.id;

        const { data: tx, error } = await supabase
            .from('transactions')
            .select('*')
            .eq('intent_id', intentId)
            .single();

        if (error || !tx) {
            return res.status(404).json({ success: false, message: "Intent not found" });
        }

        let currentStatus = tx.status;
        const now = new Date();
        const expiresAt = new Date(tx.expires_at);

        if (now > expiresAt && currentStatus === 'PENDING') {
            currentStatus = 'EXPIRED';
            // Optionally update DB asynchronously here so subsequent reads are faster
            supabase.from('transactions').update({ status: 'EXPIRED' }).eq('intent_id', intentId).then();
        }

        res.json({
            intentId: tx.intent_id,
            status: currentStatus,
            amount: tx.amount,
            receiver: tx.receiver,
            sender: tx.sender,
            expiresAt: tx.expires_at
        });

    } catch (err) {
        res.status(500).json({ success: false, message: "Server error retrieving intent" });
    }
});

// GET /api/transactions
// Gets recent transactions, dynamically filtering/expiring pending ones
app.get('/api/transactions', async (req, res) => {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('transactions')
                .select('*')
                .order('created_at', { ascending: false });

            if (!error && data) {
                const now = new Date();
                const processedTxs = data.map(tx => {
                    if (tx.status === 'PENDING' && now > new Date(tx.expires_at)) {
                        tx.status = 'EXPIRED';
                    }
                    return tx;
                });
                return res.json({ transactions: processedTxs });
            }
        } catch (e) { /* ignore and use memory fallback */ }
    }

    // Memory fallback logic remains unchanged just in case db is down
    const memoryTxs = transactions.map(tx => ({
        amount: tx.amount,
        receiver: tx.receiver,
        created_at: tx.timestamp,
        status: 'COMPLETED',
        tx_hash: tx.txHash
    })).reverse();

    res.json({ transactions: memoryTxs });
});

// POST /api/storage/upload
// Mock endpoint to show how storage integration works
app.post('/api/storage/upload', express.json(), async (req, res) => {
    // In a real scenario, use middleware like multer to handle multipart/form-data
    const { filename, fileDataBase64 } = req.body;

    if (!supabase) {
        return res.status(500).json({ error: "Supabase client not initialized" });
    }

    try {
        const fileBuffer = Buffer.from(fileDataBase64, 'base64');
        const { data, error } = await supabase
            .storage
            .from('documents') // replace with your bucket name
            .upload(filename, fileBuffer, {
                upsert: true
            });

        if (error) throw error;

        // Get public URL
        const { data: publicUrlData } = supabase
            .storage
            .from('documents')
            .getPublicUrl(filename);

        res.json({ success: true, url: publicUrlData.publicUrl });

    } catch (error) {
        console.error("[Supabase] Storage upload error:", error);
        res.status(500).json({ error: "Failed to upload file to storage" });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server running silently on http://localhost:${PORT}`);
    console.log(`Connected to Blockchain via RPC with wallet: ${walletAddress}`);
});
