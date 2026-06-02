const hre = require("hardhat");

async function main() {
    console.log("Connecting to IntentRegistry...");

    const signers = await hre.ethers.getSigners();
    const deployer = signers[0];
    console.log("Using account:", deployer.address);

    const contractAddress = "0xaaA31DDF7Cd7Ff05d0970b1488b37E28F57DB99E";

    // Attach to the deployed contract
    const IntentRegistry = await hre.ethers.getContractFactory("IntentRegistry", deployer);
    const intentRegistry = IntentRegistry.attach(contractAddress);

    // Create a random mock intent ID
    const intentId = "intent_" + Math.floor(Math.random() * 1000000);
    console.log(`\nTesting logIntentCreation with ID: ${intentId}`);

    try {
        const tx = await intentRegistry.logIntentCreation(intentId);
        console.log(`Transaction sent! Hash: ${tx.hash}`);
        console.log("Waiting for confirmation...");

        await tx.wait(); // Wait for 1 block confirmation
        console.log("✅ Intent successfully registered on the blockchain!");

        // Let's verify it exists
        const exists = await intentRegistry.intentExists(intentId);
        console.log(`Verification - Does intent '${intentId}' exist? ${exists}`);
    } catch (error) {
        console.error("Transaction failed:", error.message);
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
