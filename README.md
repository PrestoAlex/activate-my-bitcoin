# Activate My Bitcoin

A Bitcoin activation DApp running on Bitcoin Layer 1 via [OP_NET](https://opnet.org).  
Users connect their OP_NET Wallet, click **Activate**, and compete on an **on-chain top-10 leaderboard**.

> **Live contract** on OP_NET Testnet: `opt1sqryqgj3t8qsqzdnxu3hpqhyf59r7fmmhpyzjzrsn`

---

## Features

- **OP_NET Wallet** — connect / disconnect via browser extension
- **On-chain activation** — every click is a real Bitcoin L1 transaction
- **Per-user stats** — activation count read from the smart contract
- **Global stats** — total activations & unique users from chain
- **On-chain leaderboard** — bounded top-10 stored in contract storage
- **Bilingual UI** — English / Ukrainian, switchable at runtime
- **Sound & music** — activation, connect, error SFX + background music
- **Responsive** — desktop & mobile

## Quick Start

```bash
# 1. Install
npm install

# 2. Dev server
npm run dev
```

Open `http://localhost:5173`, install [OP_NET Wallet](https://github.com/btc-vision/opwallet), connect, and activate.

## Project Structure

```
├── src/
│   ├── main.js           # App entry, event wiring, activation flow
│   ├── contract.js        # ContractManager — ABI, RPC, on-chain reads
│   ├── wallet.js          # WalletManager — OP_NET Wallet connection
│   ├── ui.js              # UIManager — DOM updates, leaderboard render
│   ├── i18n.js            # EN / UA translations
│   ├── sound.js           # SFX (activate, connect, error)
│   ├── music.js           # Background music toggle
│   ├── transactions.js    # Local tx history (localStorage)
│   └── wallet-debug.js    # Debug helper for wallet API
├── styles/
│   └── main.css           # All styling, CSS variables, animations
├── public/
│   ├── images/            # Logo, background, icons
│   └── sounds/            # MP3 sound effects
├── contracts/             # On-chain contract source (separate repo)
├── index.html             # Single-page HTML shell
├── vite.config.js         # Vite config
└── package.json
```

## Smart Contract

The contract is written in **AssemblyScript** for OP_NET (`@btc-vision/btc-runtime`).

### On-chain Methods

| Method | Type | Description |
|--------|------|-------------|
| `activate()` | write | Increment caller's count, update leaderboard |
| `getActivationCount(address)` | view | Per-wallet activation count |
| `getTotalActivations()` | view | Global activation counter |
| `getTotalUsers()` | view | Unique activated wallets |
| `getLeaderboardSize()` | view | Current leaderboard entries (0–10) |
| `getLeaderboardEntry(index)` | view | Address + count at rank `index` |

### Contract Source

Full source: `contracts/src/activation/BitcoinActivationContract.ts`

Key design decisions:
- **Constructor** — only pointer declarations (20M gas limit)
- **Leaderboard** — bounded top-10 with insertion sort, no unbounded loops
- **Storage** — `AddressMemoryMap` for per-user counts, `StoredAddress[]` + `StoredU256[]` for leaderboard

## Deployment

See the full deployment guide: [`docs/OPNET_DEPLOYMENT_GUIDE.md`](docs/OPNET_DEPLOYMENT_GUIDE.md)

### Quick deploy:

```bash
cd contracts
npm install
npm run deploy:oneclick   # build + deploy in one step
```

After deploy, update the contract address in `src/contract.js`:
```javascript
const CONTRACT_ADDRESS = 'opt1s...';  // from deploy output
```

## Frontend Configuration

Key constants in `src/contract.js`:

| Constant | Value | Description |
|----------|-------|-------------|
| `CONTRACT_ADDRESS` | `opt1s...` | Deployed contract address |
| `RPC_URL` | `https://testnet.opnet.org` | OP_NET RPC endpoint |
| `EXPLORER_URL` | `https://opscan.org/` | Block explorer base |
| `SEND_TX_MAX_ATTEMPTS` | `4` | Retry count for wallet signing timeout |
| `maximumAllowedSatToSpend` | `30000n` | Max sats per activation tx |

## Tech Stack

- **Frontend** — Vanilla JS (ES6+), Vite
- **Styling** — Pure CSS, custom properties, keyframe animations
- **Smart Contract** — AssemblyScript, `@btc-vision/btc-runtime`
- **Blockchain** — Bitcoin Layer 1 via OP_NET
- **Wallet** — OP_NET Wallet (Chrome extension)
- **Explorer** — [OPScan](https://opscan.org)

## Status Badges

| Badge | Requirement |
|-------|-------------|
| Bitcoin Activator | Default |
| Bitcoin Enthusiast | 10+ activations |
| Bitcoin Pro | 20+ activations |
| Bitcoin Master | 50+ activations |
| Bitcoin Legend | 100+ activations |

## Build & Deploy Frontend

```bash
npm run build      # Production build → dist/
npm run preview    # Preview production build locally
```

Deploy `dist/` to any static host (Vercel, Netlify, GitHub Pages, etc.).

## Documentation

| Document | Language | Description |
|----------|----------|-------------|
| [`docs/OPNET_DEPLOYMENT_GUIDE.md`](docs/OPNET_DEPLOYMENT_GUIDE.md) | EN | Full contract deployment guide |
| [`docs/OPNET_DEPLOYMENT_GUIDE_UA.md`](docs/OPNET_DEPLOYMENT_GUIDE_UA.md) | UA | Повна інструкція деплою контракту |

## Links

- [OP_NET Wallet](https://github.com/btc-vision/opwallet) — browser extension
- [OPScan Explorer](https://opscan.org/transactions?network=op_testnet) — testnet explorer
- [OP_NET Documentation](https://opnet.org) — protocol docs

## License

MIT

---

**Ready to activate your Bitcoin? Let's go!**
