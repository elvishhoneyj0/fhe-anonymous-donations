import hre from "hardhat";
import { ethers } from "ethers";

async function main() {
  console.log("🚀 Deploying MockAnonymousDonations to Sepolia...");
  
  if (!process.env.SEPOLIA_PRIVATE_KEY) {
    console.error("\n❌ SEPOLIA_PRIVATE_KEY not found!");
    process.exit(1);
  }
  
  // Create provider and wallet
  const provider = new ethers.JsonRpcProvider(
    process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com"
  );
  
  const wallet = new ethers.Wallet(process.env.SEPOLIA_PRIVATE_KEY, provider);
  console.log("Deploying from:", wallet.address);
  
  const balance = await provider.getBalance(wallet.address);
  console.log("Balance:", ethers.formatEther(balance), "ETH");
  
  if (balance === 0n) {
    console.error("\n❌ No ETH! Get testnet ETH from: https://sepoliafaucet.com/");
    process.exit(1);
  }
  
  // Read contract artifact
  const artifact = await hre.artifacts.readArtifact("MockAnonymousDonations");
  
  // Create contract factory
  const factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, wallet);
  
  console.log("🔨 Deploying contract...");
  const contract = await factory.deploy("100000000000");
  
  console.log("⏳ Waiting for deployment...");
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  
  console.log("\n✅ Deployed successfully!");
  console.log("📍 Contract:", address);
  console.log("🔗 Etherscan: https://sepolia.etherscan.io/address/" + address);
  console.log("\n📝 Add to .env:");
  console.log("NEXT_PUBLIC_CONTRACT_ADDRESS=" + address);
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
