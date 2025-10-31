# FHE Anonymous Donations Platform

A privacy-preserving charitable donation platform built with Fully Homomorphic Encryption (FHE) using Zama's FHEVM technology. This project demonstrates how encrypted computation can enable anonymous donations on a public blockchain while maintaining transparency of aggregate statistics.

## 🌟 Overview

This platform allows donors to contribute to charitable causes while keeping their identity and donation amounts completely private through the power of Fully Homomorphic Encryption. The smart contracts aggregate donations and distribute funds to beneficiaries without ever decrypting individual donation amounts.

### Key Features

- **Complete Anonymity**: Donation amounts are encrypted client-side and remain encrypted on-chain
- **Homomorphic Aggregation**: Total donations are computed without decrypting individual contributions
- **Transparent Distribution**: Public visibility of aggregate statistics while preserving donor privacy
- **Fair Fund Allocation**: Automated equal distribution to all registered beneficiaries
- **Verifiable Integrity**: All operations are recorded on the blockchain for transparency
- **Real-time Leaderboard**: Live blockchain data showing donation rankings and statistics

## 🏗️ Architecture

The project consists of two main smart contract implementations:

1. **FHEAnonymousDonations.sol**: Real FHE contract using `@fhevm/solidity` for actual encrypted computation
2. **MockAnonymousDonations.sol**: Mock implementation for Sepolia testnet deployment that simulates FHE behavior

### Why Two Contracts?

- **Real FHE Contract**: Demonstrates actual homomorphic encryption capabilities but requires special FHE network infrastructure
- **Mock Contract**: Deployed on Sepolia for easy testing and demonstration, simulating privacy features without requiring FHE infrastructure

## 🛠️ Technology Stack

### Blockchain & Smart Contracts
- **Solidity 0.8.28**: Smart contract development
- **Hardhat**: Development framework and testing
- **@fhevm/solidity v0.8.0**: Zama's FHE library for encrypted computation
- **Ethers.js v6**: Blockchain interaction library
- **FHEVM**: Fully Homomorphic Encryption Virtual Machine

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe development
- **Wagmi v2**: React hooks for Ethereum
- **Viem**: Lightweight Ethereum library
- **TailwindCSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Radix UI**: Headless UI components

### Testing
- **Mocha/Chai**: TypeScript testing framework
- **Forge**: Solidity testing (via forge-std)

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- MetaMask or another Web3 wallet
- Sepolia testnet ETH for deployment and testing

## 🚀 Getting Started

### 1. Clone and Install

```bash
git clone <repository-url>
cd <project-directory>
npm install
```

### 2. Environment Setup

Create a `.env` file based on `env.example`:

```bash
cp env.example .env
```

Edit `.env` and add your configuration:

```env
# Sepolia Network Configuration
SEPOLIA_RPC_URL=https://gateway.tenderly.co/public/sepolia
SEPOLIA_PRIVATE_KEY=your_private_key_here

# Next.js Configuration
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://gateway.tenderly.co/public/sepolia
NEXT_PUBLIC_CONTRACT_ADDRESS=deployed_contract_address
```

**Important**: Never commit your `.env` file with real private keys!

### 3. Compile Smart Contracts

```bash
npm run compile
```

This compiles both the FHE and mock contracts. The FHE contract uses `@fhevm/solidity` library for homomorphic encryption operations.

### 4. Run Tests

```bash
npm test
```

Tests include:
- Solidity tests for mock contract (`MockAnonymousDonations.t.sol`)
- TypeScript integration tests (`test/MockAnonymousDonations.ts`)

### 5. Deploy to Sepolia

**Prerequisites:**
1. Get Sepolia testnet ETH from: https://sepoliafaucet.com/
2. Create `.env` file with your private key:
```env
SEPOLIA_PRIVATE_KEY=your_private_key_here
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
```

**Deploy:**
```bash
npm run deploy:sepolia
```

The script will deploy the contract and show you:
- ✅ Contract address on Sepolia
- 🔗 Etherscan link to view your contract
- 📝 What to add to your `.env` file

**After deployment:**
1. Add the contract address to your `.env`:
```env
NEXT_PUBLIC_CONTRACT_ADDRESS=0x86C784D50107D13aC9D52A8ff312e2b2Aeb0e4d6
```

2. Restart the frontend:
```bash
npm run dev
```

**Note:** Make sure to restart the dev server after adding the contract address!

### 6. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
.
├── app/                          # Next.js App Router
│   ├── globals.css              # Global styles with Tailwind
│   ├── layout.tsx               # Root layout with providers
│   ├── page.tsx                 # Main landing page
│   └── providers.tsx            # Wagmi and Query providers
├── components/                   # React components
│   ├── ui/                      # Reusable UI components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── toast.tsx
│   │   └── toaster.tsx
│   ├── donation-form.tsx        # Donation submission form
│   ├── stats-display.tsx        # Statistics dashboard
│   └── wallet-button.tsx        # Wallet connection button
├── contracts/                    # Smart contracts
│   ├── FHEAnonymousDonations.sol          # Real FHE contract
│   ├── MockAnonymousDonations.sol         # Mock contract for Sepolia
│   └── MockAnonymousDonations.t.sol       # Solidity tests
├── hooks/                        # React hooks
│   └── use-toast.ts             # Toast notification hook
├── lib/                          # Utilities and configuration
│   ├── contract.ts              # Contract ABI and address
│   ├── utils.ts                 # Helper functions
│   └── wagmi.ts                 # Wagmi configuration
├── scripts/                      # Deployment scripts
│   ├── deploy-fhe.ts            # FHE contract deployment
│   └── deploy-mock.ts           # Mock contract deployment
├── test/                         # TypeScript tests
│   └── MockAnonymousDonations.ts
├── hardhat.config.ts            # Hardhat configuration
├── next.config.mjs              # Next.js configuration
├── tailwind.config.ts           # Tailwind configuration
└── tsconfig.json                # TypeScript configuration
```

## 🎯 How It Works

### For Donors

1. **Connect Wallet**: Connect your Ethereum wallet to the Sepolia testnet
2. **Enter Amount**: Specify your donation amount in ETH
3. **Submit Transaction**: The donation is encrypted and sent on-chain
4. **Privacy Guaranteed**: Your donation amount is hidden from public view

### For Contract Owner

1. **Add Beneficiaries**: Register addresses that should receive donations
2. **Distribute Funds**: Trigger equal distribution among all beneficiaries
3. **Monitor Statistics**: View total donations and distributions

### Privacy Features

- **Individual Privacy**: Each donor's amount is encrypted and only they can decrypt their own total
- **Aggregate Transparency**: Total donations and distributions are public for accountability
- **Homomorphic Operations**: All calculations happen on encrypted data

## 🔐 Smart Contract Functions

### FHE Contract (FHEAnonymousDonations.sol)

#### Public Functions
- `donate(externalEuint64, bytes)`: Submit an encrypted donation using FHE
- `getBeneficiaryCount()`: Get number of registered beneficiaries
- `getMyEncryptedDonation()`: Get your encrypted donation (only you can decrypt)
- `getBeneficiaryAllocation(address)`: Get encrypted allocation (beneficiary/owner only)

#### Owner-Only Functions
- `addBeneficiary(address)`: Register a new beneficiary
- `removeBeneficiary(address)`: Remove a beneficiary
- `distributeFunds()`: Distribute available funds equally using homomorphic operations
- `toggleCampaign()`: Activate or pause the donation campaign
- `getEncryptedTotalDonations()`: Get encrypted total (owner can decrypt)
- `getEncryptedTotalDistributed()`: Get encrypted distributed total (owner can decrypt)

### Mock Contract (MockAnonymousDonations.sol)

#### Public Functions
- `donate()`: Submit a donation (simulates FHE behavior)
- `getTotalDonations()`: View total donations received (public aggregate)
- `getMyDonation()`: View your personal donation total (only you can see)
- `getBeneficiaryCount()`: Get number of registered beneficiaries

#### Owner-Only Functions
- `addBeneficiary(address)`: Register a new beneficiary
- `removeBeneficiary(address)`: Remove a beneficiary
- `distributeFunds()`: Distribute available funds equally to all beneficiaries
- `toggleCampaign()`: Activate or pause the donation campaign

#### Beneficiary Functions
- `withdraw()`: Withdraw allocated funds (beneficiaries only)
- `getBeneficiaryAllocation(address)`: View allocated amount

## 🧪 Testing

The project includes comprehensive tests:

### Solidity Tests (Foundry)

```bash
forge test
```

Tests cover:
- Donation submission and validation
- Beneficiary management
- Fund distribution logic
- Access control
- Edge cases and error handling

### TypeScript Tests (Hardhat)

```bash
npm test
```

Tests cover:
- Contract deployment
- Donation workflows
- Withdrawal mechanics
- State management
- Event emissions

## 🌐 Deployment

### Sepolia Testnet (Mock Contract)

1. Ensure you have Sepolia ETH in your wallet
2. Configure `.env` with your private key
3. Run deployment:

```bash
npm run deploy:mock
```

4. Update `.env` with the deployed contract address
5. Start the frontend and test live on Sepolia

### FHE Network (Real Contract)

The FHE contract (`FHEAnonymousDonations.sol`) is designed for FHE-enabled networks and requires:
- Zama's fhEVM network infrastructure
- FHE gateway setup
- Specialized tooling for encrypted inputs

**Note**: This contract is included for demonstration but is not deployed in this project.

## 📊 Key Concepts

### Fully Homomorphic Encryption (FHE)

FHE allows computation on encrypted data without decryption. In this project:

- Donations are encrypted client-side
- Smart contract performs additions on encrypted values
- Totals are computed without revealing individual amounts
- Only authorized parties can decrypt specific values

### Privacy vs. Transparency

This platform achieves a balance:

**Private**:
- Individual donation amounts
- Donor identities (beyond wallet addresses)
- Beneficiary allocations (until distribution)

**Public**:
- Total donations received
- Total funds distributed
- Number of beneficiaries
- Transaction history (not amounts)

## 🎨 UI/UX Features

- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop
- **Smooth Animations**: Framer Motion for delightful interactions
- **Modern Aesthetics**: Clean, professional design with Tailwind
- **Real-time Updates**: Live contract data refreshing
- **Loading States**: Clear feedback during transactions
- **Error Handling**: User-friendly error messages
- **Toast Notifications**: Non-intrusive success/error notifications

## 🔧 Development Commands

```bash
# Install dependencies
npm install

# Compile contracts
npm run compile

# Run tests
npm test

# Deploy mock contract
npm run deploy:mock

# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

## 🐛 Troubleshooting

### Common Issues

**Contract not found error**:
- Ensure `NEXT_PUBLIC_CONTRACT_ADDRESS` is set in `.env`
- Verify the contract is deployed on Sepolia

**Wallet connection fails**:
- Check that you're on Sepolia testnet
- Ensure MetaMask is installed and unlocked

**Transaction fails**:
- Verify you have sufficient Sepolia ETH
- Check that donation amount is above minimum (0.0000001 ETH)
- Ensure campaign is active

**Build errors**:
- Delete `node_modules` and `.next` folders
- Run `npm install` again
- Clear Next.js cache: `rm -rf .next`

## 🤝 Contributing

This is a demonstration project showcasing FHE technology. For improvements:

1. Test thoroughly on Sepolia testnet
2. Follow existing code style and patterns
3. Add tests for new features
4. Update documentation as needed

## ⚠️ Security Considerations

- **Testnet Only**: This project is designed for Sepolia testnet
- **Educational Purpose**: Not audited for production use
- **Private Keys**: Never share or commit private keys
- **Smart Contract Risks**: Understand blockchain transaction finality

## 🔮 Future Enhancements

Potential improvements for this platform:

- Multi-signature beneficiary management
- Time-locked donation campaigns
- Donation categories and tagging
- Beneficiary reputation system
- Integration with real FHE networks
- Advanced analytics dashboard
- Mobile native applications
- DAO governance for beneficiary selection

## 📚 Learn More

### Zama FHE Resources
- [Zama Documentation](https://docs.zama.ai/)
- [fhEVM Solidity Library](https://github.com/zama-ai/fhevm)
- [FHE.org](https://fhe.org/)

### Blockchain Development
- [Hardhat Documentation](https://hardhat.org/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Wagmi Documentation](https://wagmi.sh/)
- [Viem Documentation](https://viem.sh/)

## 💡 Inspiration

This project demonstrates how privacy-preserving technologies can enable new models of charitable giving where donors can contribute anonymously while maintaining public accountability through aggregate statistics.

## 🙏 Acknowledgments

- **Zama**: For pioneering FHE technology and fhEVM
- **Ethereum Foundation**: For the robust blockchain infrastructure
- **Hardhat Team**: For excellent development tools
- **Wagmi/Viem Teams**: For modern Web3 libraries
- **Radix UI**: For accessible component primitives

---

Built with ❤️ using Zama FHE • Deployed on Sepolia Testnet

**Note**: This is a demonstration project for educational purposes. Always conduct thorough security audits before deploying to mainnet.
