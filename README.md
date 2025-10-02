# Ownership Transfer Batch Tool

A web3 tool that allows you to transfer ownership of multiple smart contracts in a single batched transaction using Wagmi and RainbowKit.

## Features

- **Batch Ownership Transfer**: Transfer ownership of multiple contracts in one transaction
- **Real-time Status Checking**: See which contracts need ownership transfer
- **Multicall Integration**: Uses Wagmi's `readContracts` for efficient batch reads
- **Modern UI**: Built with Chakra UI and Next.js
- **Wallet Integration**: Connect with RainbowKit

## How It Works

1. **Connect Wallet**: Connect your wallet using the connect button
2. **View Status**: The table shows the current owner status of each contract
3. **Batch Transfer**: Click "Transfer Ownerships Batch" to transfer ownership of all contracts that need it
4. **Confirmation**: The transaction will be batched and sent in a single call

## Configuration

Edit `constants.ts` to configure:

- `CONTRACT_ADDRESSES`: Array of contract objects with `address` and `label` properties
- `CURRENT_OWNER`: The current owner address (what we're transferring from)
- `NEW_OWNER`: The new owner address (what we're transferring to)

## Contract Requirements

The contracts must implement the standard Ownable pattern:

- `owner()` function that returns the current owner address
- `transferOwnership(address newOwner)` function to transfer ownership

## Getting Started

1. Install dependencies:

```bash
pnpm install
```

2. Set up environment variables:

```bash
NEXT_PUBLIC_WC_PROJECT_ID=your_walletconnect_project_id
```

3. Run the development server:

```bash
pnpm dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Tech Stack

- **Next.js 13** - React framework
- **Wagmi v2** - Ethereum React hooks
- **RainbowKit** - Wallet connection
- **Chakra UI** - Component library
- **Viem** - Ethereum library
- **TypeScript** - Type safety
