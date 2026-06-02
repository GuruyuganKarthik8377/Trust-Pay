const { ethers } = require("ethers");
require("dotenv").config();

const RPC_URL = process.env.RPC_URL;
const PRIVATE_KEY = process.env.PRIVATE_KEY;
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x0165878A594ca255338adfa4d48449f69242Eb8F";

const ABI = [
    // Functions
    "function logIntentCreation(string intentId) external",
    "function logFundsReleased(string intentId) external",
    "function logRefundIssued(string intentId) external",
    "function logEmergencyTransfer(string intentId) external",
    "function intentExists(string) external view returns (bool)",

    // Events
    "event IntentCreated(string indexed intentId, address indexed creator, uint256 timestamp)",
    "event FundsReleased(string indexed intentId, address indexed creator, uint256 timestamp)",
    "event RefundIssued(string indexed intentId, address indexed creator, uint256 timestamp)",
    "event EmergencyTransfer(string indexed intentId, address indexed creator, uint256 timestamp)"
];

let provider;
let wallet;
let contract;

try {
    provider = new ethers.JsonRpcProvider(RPC_URL);
    wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const signer = new ethers.NonceManager(wallet);
    contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

    console.log("[Blockchain] Connected to RPC");
    console.log(`[Blockchain] Using Wallet: ${wallet.address}`);

} catch (error) {
    console.error("[Blockchain Error] Initialization failed:", error.message);
}

const createIntent = async (intentId) => {
    try {
        const tx = await contract.logIntentCreation(intentId);
        console.log(`[Blockchain] Tx Sent: ${tx.hash}`);

        const receipt = await tx.wait();
        console.log(`[Blockchain] Tx Mined: Block ${receipt.blockNumber}`);

        return {
            hash: receipt.hash,
            blockNumber: receipt.blockNumber
        };
    } catch (error) {
        console.error("[Blockchain Error] Transaction failed:", error.message);
        throw error;
    }
};

const logEmergencyTransfer = async (intentId) => {
    try {
        const tx = await contract.logEmergencyTransfer(intentId);
        console.log(`[Blockchain] Emergency Tx Sent: ${tx.hash}`);

        const receipt = await tx.wait();
        console.log(`[Blockchain] Emergency Tx Mined: Block ${receipt.blockNumber}`);

        return {
            hash: receipt.hash,
            blockNumber: receipt.blockNumber
        };
    } catch (error) {
        console.error("[Blockchain Error] Emergency Transaction failed:", error.message);
        throw error;
    }
};

const logFundsReleased = async (intentId) => {
    try {
        const tx = await contract.logFundsReleased(intentId);
        console.log(`[Blockchain] Funds Released Tx Sent: ${tx.hash}`);

        const receipt = await tx.wait();
        console.log(`[Blockchain] Funds Released Tx Mined: Block ${receipt.blockNumber}`);

        return {
            hash: receipt.hash,
            blockNumber: receipt.blockNumber
        };
    } catch (error) {
        console.error("[Blockchain Error] Funds Released Transaction failed:", error.message);
        throw error;
    }
};

const checkIntentExists = async (intentId) => {
    try {
        return await contract.intentExists(intentId);
    } catch (error) {
        console.error("[Blockchain Error] Failed to check intent exists:", error.message);
        return false;
    }
};

module.exports = {
    createIntent,
    logEmergencyTransfer,
    logFundsReleased,
    checkIntentExists,
    walletAddress: wallet?.address
};
