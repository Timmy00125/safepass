# SafePass Smart Contracts

Solidity smart contracts for the SafePass secure digital vault system.

## Overview

This directory contains the Ethereum smart contracts that power SafePass's on-chain functionality:

- Document hash registration
- Access control and permissions
- Verification proof storage
- Emergency access grants
- Immutable audit trail

## Tech Stack

- **Solidity**: ^0.8.24
- **Hardhat**: Development environment and testing framework
- **OpenZeppelin**: Battle-tested contract libraries for security
- **Ethers.js**: Ethereum library for deployment and interaction

## Project Structure

```
contracts/
├── src/                    # Smart contract source files
│   └── SafePassVault.sol  # Main vault contract
├── test/                   # Contract tests
│   └── SafePassVault.test.js
├── scripts/                # Deployment scripts
│   └── deploy.js          # Sepolia deployment script
├── hardhat.config.js      # Hardhat configuration
└── .env.example           # Environment variable template
```

## Setup

### Prerequisites

- Node.js 18+ and pnpm (or npm)
- MetaMask or another Web3 wallet
- Test ETH on Sepolia testnet (get from [Sepolia faucet](https://sepoliafaucet.com/))

### Installation

```bash
# Install dependencies (using pnpm - recommended)
pnpm install

# Or using npm
npm install

# Copy environment template
cp .env.example .env

# Edit .env with your values:
# - SEPOLIA_RPC_URL: Your RPC endpoint (Alchemy, Infura, or public)
# - PRIVATE_KEY: Your wallet's private key (for deployment)
# - ETHERSCAN_API_KEY: For contract verification (optional)
```

## Development

### Compile Contracts

```bash
pnpm compile
# or: npm run compile
```

### Run Tests

```bash
pnpm test
# or: npm run test
```

### Start Local Node

```bash
# Terminal 1: Start Hardhat node
pnpm node
# or: npm run node

# Terminal 2: Deploy to local network
pnpm deploy:localhost
# or: npm run deploy:localhost
```

## Deployment

### Deploy to Sepolia Testnet

```bash
# Ensure .env is configured with SEPOLIA_RPC_URL and PRIVATE_KEY
pnpm deploy:sepolia
# or: npm run deploy:sepolia
```

After deployment, save the contract address to your environment files:

- Frontend: `frontend/.env.local` → `NEXT_PUBLIC_CONTRACT_ADDRESS=0x...`
- Backend: `backend/.env` → `CONTRACT_ADDRESS=0x...`

### Verify Contract on Etherscan

```bash
pnpm exec hardhat verify --network sepolia <CONTRACT_ADDRESS>
# or: npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

## Network Configuration

| Network   | Chain ID | RPC URL                 | Purpose            |
| --------- | -------- | ----------------------- | ------------------ |
| Localhost | 31337    | http://127.0.0.1:8545   | Local development  |
| Sepolia   | 11155111 | https://rpc.sepolia.org | Testnet deployment |

## Security Considerations

⚠️ **IMPORTANT**:

- NEVER commit your `.env` file or private keys to git
- Use a dedicated wallet for testnet deployments
- Test thoroughly on localhost before deploying to Sepolia
- Validate all inputs and implement access controls

## Contract Features (Implementation Pending)

The SafePassVault contract will implement:

- ✅ Document registration with hash storage
- ✅ Access control (owner-only operations)
- ✅ Verification proof recording
- ✅ Emergency access management
- ✅ Audit event emission
- ✅ Gas optimization

## Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Solidity Documentation](https://docs.soliditylang.org/)
- [Sepolia Testnet Faucet](https://sepoliafaucet.com/)

## License

MIT
