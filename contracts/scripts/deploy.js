const hre = require("hardhat");

async function main() {
  console.log("Deploying SafePassVault contract to", hre.network.name);

  // Get the deployer's address
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deploying contracts with the account:", deployer.address);

  // Get the contract factory
  const SafePassVault = await hre.ethers.getContractFactory("SafePassVault");

  // Deploy the contract
  console.log("Deploying SafePassVault...");
  const safePassVault = await SafePassVault.deploy();

  await safePassVault.waitForDeployment();

  const address = await safePassVault.getAddress();
  console.log("SafePassVault deployed to:", address);

  // Save deployment info
  console.log("\nDeployment Summary:");
  console.log("===================");
  console.log("Network:", hre.network.name);
  console.log("Contract Address:", address);
  console.log("Deployer Address:", deployer.address);
  console.log("\nSave this address to your .env files:");
  console.log("NEXT_PUBLIC_CONTRACT_ADDRESS=" + address);
  console.log("CONTRACT_ADDRESS=" + address);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
