/**
 * Deposit tokens into the Vault for private operations.
 * Tokens must already be minted and approved for the Vault.
 *
 * Usage: PRIVATE_KEY=0x... bun run src/deposit.ts [amount_in_ether]
 *
 * Example:
 *   PRIVATE_KEY=0x... bun run src/deposit.ts 5
 */
import { ethers } from "ethers";
import { getWallet, ADDRESSES, RPC_URL } from "./common";

const VAULT_ABI = [
  "function deposit(address token, uint256 amount) external",
];

const TOKEN_ABI = [
  "function balanceOf(address) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
];

async function main() {
  const amountEther = process.argv[2] || "10";
  const amount = ethers.parseEther(amountEther);

  const wallet = getWallet();
  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const signer = wallet.connect(provider);

  console.log("[ComplianceShield] Vault Deposit");
  console.log(`  Account: ${wallet.address}`);
  console.log(`  Token:   ${ADDRESSES.token}`);
  console.log(`  Amount:  ${amountEther} tokens\n`);

  // check token balance
  const token = new ethers.Contract(ADDRESSES.token, TOKEN_ABI, signer);
  const balance = await token.balanceOf(wallet.address);
  console.log(`[1/3] Token balance: ${ethers.formatEther(balance)} tokens`);

  if (balance < amount) {
    console.error(`  [denied] Insufficient balance: have ${ethers.formatEther(balance)}, need ${amountEther}`);
    process.exit(1);
  }

  // check/set allowance
  const allowance = await token.allowance(wallet.address, ADDRESSES.vault);
  if (allowance < amount) {
    console.log("[2/3] Approving Vault to spend tokens...");
    const approveTx = await token.approve(ADDRESSES.vault, ethers.MaxUint256);
    await approveTx.wait();
    console.log("  Approved");
  } else {
    console.log("[2/3] Vault already approved");
  }

  // deposit
  console.log("[3/3] Depositing to Vault...");
  const vault = new ethers.Contract(ADDRESSES.vault, VAULT_ABI, signer);
  const tx = await vault.deposit(ADDRESSES.token, amount);
  const receipt = await tx.wait();

  console.log(`\n[ok] Deposited ${amountEther} tokens to Vault`);
  console.log(`  Tx: ${receipt.hash}`);
}

main().catch(console.error);
