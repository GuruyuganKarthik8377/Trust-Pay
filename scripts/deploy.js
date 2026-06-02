const hre = require("hardhat");

async function main() {
    console.log("Deploying IntentRegistry...");

    const signers = await hre.ethers.getSigners();
    const deployer = signers[0];

    console.log("Deploying contracts with the account:", deployer.address);

    const IntentRegistry = await hre.ethers.getContractFactory("IntentRegistry", deployer);
    const intentRegistry = await IntentRegistry.deploy();

    await intentRegistry.waitForDeployment();

    console.log(`IntentRegistry deployed to: ${await intentRegistry.getAddress()}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
