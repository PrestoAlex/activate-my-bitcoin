# OP_NET Smart Contract Deployment Guide

> **Battle-tested guide** based on real deployment experience.  
> Covers all pitfalls, correct config, and step-by-step process.

---

## Table of Contents

1. [Critical Rules](#critical-rules)
2. [Project Structure](#project-structure)
3. [Step 1: package.json](#step-1-packagejson)
4. [Step 2: asconfig.json](#step-2-asconfigjson)
5. [Step 3: Contract Code](#step-3-contract-code)
6. [Step 4: Entry Point (index.ts)](#step-4-entry-point-indexts)
7. [Step 5: Deploy Script (deploy.ts)](#step-5-deploy-script-deployts)
8. [Step 6: Environment (.env)](#step-6-environment-env)
9. [Step 7: Build & Deploy](#step-7-build--deploy)
10. [Step 8: Verification](#step-8-verification)
11. [Step 9: Frontend Integration](#step-9-frontend-integration)
12. [Common Errors & Fixes](#common-errors--fixes)
13. [Checklist Before Deploy](#checklist-before-deploy)

---

## Critical Rules

> These are **non-negotiable**. Violating any of them causes deployment failure.

| Rule | Why |
|------|-----|
| Constructor ONLY has pointer declarations (`new StoredU256(...)`, `new AddressMemoryMap(...)`) | Constructor has a **fixed 20M gas limit** that CANNOT be increased |
| ALL initialization logic goes in `onDeployment()` | `onDeployment()` runs under the transaction gas limit (up to 150B gas) |
| Build MUST use `--config asconfig.json` | Without this, `opnet-transform` is not applied and WASM burns excessive gas |
| `runtime: "stub"` in asconfig | `"incremental"` runtime uses too much gas for constructor |
| No `extends` in asconfig.json | OP_NET contracts must not extend other configs |
| `transform` must be `"@btc-vision/opnet-transform"` | This is the OP_NET-specific AssemblyScript transform |
| Use **bounded loops only** (e.g., `for i < 10`) | Unbounded loops will hit gas limits |
| No `while` loops — use bounded `for` loops with `break` | Compiler/runtime may not optimize `while` correctly |

---

## Project Structure

```
contracts/
├── src/
│   └── activation/
│       ├── BitcoinActivationContract.ts   # Your contract class
│       └── index.ts                       # Entry point (Blockchain.contract)
├── build/
│   ├── BitcoinActivation.wasm             # Compiled output
│   └── BitcoinActivation.wat              # Text format (debug)
├── asconfig.json                          # AssemblyScript config (CRITICAL)
├── package.json                           # Dependencies
├── deploy.ts                              # Server-side deploy script
├── .env                                   # Secrets (MNEMONIC, etc.)
└── .env.example                           # Template for .env
```

---

## Step 1: package.json

```json
{
  "name": "@your-project/contracts",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "asc src/activation/index.ts --target release --config asconfig.json",
    "deploy:ts": "tsx deploy.ts",
    "deploy:oneclick": "npm run build && npm run deploy:ts"
  },
  "dependencies": {
    "@assemblyscript/loader": "^0.28.9",
    "@btc-vision/as-bignum": "^0.1.2",
    "@btc-vision/assemblyscript": "^0.29.2",
    "@btc-vision/bitcoin": "^7.0.0-rc.6",
    "@btc-vision/btc-runtime": "^1.11.0-rc.10",
    "@btc-vision/opnet-transform": "^1.2.0",
    "@btc-vision/transaction": "^1.8.0-rc.10",
    "dotenv": "^17.3.1",
    "opnet": "^1.8.1-rc.17"
  },
  "devDependencies": {
    "tsx": "^4.21.0"
  }
}
```

> **Important**: Use `rc` versions, NOT `@rc` tags. E.g. `"^7.0.0-rc.6"` not `"^7.0.0@rc"`.

---

## Step 2: asconfig.json

```json
{
  "targets": {
    "release": {
      "outFile": "build/BitcoinActivation.wasm",
      "textFile": "build/BitcoinActivation.wat"
    }
  },
  "options": {
    "sourceMap": false,
    "optimizeLevel": 3,
    "shrinkLevel": 1,
    "converge": true,
    "noAssert": false,
    "enable": [
      "sign-extension",
      "mutable-globals",
      "nontrapping-f2i",
      "bulk-memory",
      "simd",
      "reference-types",
      "multi-value"
    ],
    "runtime": "stub",
    "memoryBase": 0,
    "initialMemory": 1,
    "exportStart": "start",
    "transform": "@btc-vision/opnet-transform",
    "use": ["abort=src/activation/index/abort"]
  }
}
```

### Key points:
- **No `extends`** — do not inherit from any base config
- **`runtime: "stub"`** — `"incremental"` will blow the 20M constructor gas limit
- **`transform`** — must be `@btc-vision/opnet-transform`
- **`use`** — must be in `options`, NOT inside `targets.release`
- **`enable` array** — all 7 WASM features are required

---

## Step 3: Contract Code

### Minimal contract template:

```typescript
import { u256 } from '@btc-vision/as-bignum/assembly';
import {
    Blockchain,
    BytesWriter,
    Calldata,
    EMPTY_POINTER,
    OP_NET,
    StoredU256,
    U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

const TOTAL_ACTIVATIONS_POINTER: u16 = Blockchain.nextPointer;

export class BitcoinActivation extends OP_NET {
    private totalActivations: StoredU256;

    public constructor() {
        super();
        // ONLY pointer declarations here. Nothing else!
        this.totalActivations = new StoredU256(TOTAL_ACTIVATIONS_POINTER, EMPTY_POINTER);
    }

    public override onDeployment(_calldata: Calldata): void {
        super.onDeployment(_calldata);
        // Heavy initialization goes HERE (runs under tx gas limit, not 20M)
    }

    @method('activate')
    @returns({ name: 'success', type: ABIDataTypes.BOOL })
    public activate(_calldata: Calldata): BytesWriter {
        this.totalActivations.set(u256.add(this.totalActivations.value, u256.One));
        const bw = new BytesWriter(1);
        bw.writeBoolean(true);
        return bw;
    }

    @view()
    @method('getTotalActivations')
    @returns({ name: 'totalActivations', type: ABIDataTypes.UINT256 })
    public getTotalActivations(_calldata: Calldata): BytesWriter {
        const bw = new BytesWriter(U256_BYTE_LENGTH);
        bw.writeU256(this.totalActivations.value);
        return bw;
    }
}
```

### Constructor rules:
```
✅ new StoredU256(pointer, EMPTY_POINTER)
✅ new StoredAddress(pointer)
✅ new AddressMemoryMap(pointer)
✅ new Array<StoredAddress>(N)

❌ Any computation
❌ Any storage reads/writes
❌ Any loops that do work
❌ Any SafeMath operations
❌ Any event emissions
```

---

## Step 4: Entry Point (index.ts)

```typescript
import { Blockchain } from '@btc-vision/btc-runtime/runtime';
import { revertOnError } from '@btc-vision/btc-runtime/runtime/abort/abort';
import { BitcoinActivation } from './BitcoinActivationContract';

Blockchain.contract = () => {
    return new BitcoinActivation();
};

export * from '@btc-vision/btc-runtime/runtime/exports';

export function abort(message: string, fileName: string, line: u32, column: u32): void {
    revertOnError(message, fileName, line, column);
}
```

---

## Step 5: Deploy Script (deploy.ts)

Key parameters:
```typescript
const gasSatFee = BigInt(process.env.GAS_SAT_FEE || '500000');  // 500k sats for deploy
const feeRate = Number(process.env.FEE_RATE || 5);               // sat/vB
```

The deploy script must:
1. Load WASM bytecode from build output
2. Get challenge from RPC
3. Get UTXOs for deployer wallet
4. Sign deployment via `TransactionFactory.signDeployment()`
5. Broadcast funding TX, then deploy TX
6. Poll for confirmation (up to 5 min)
7. Verify bytecode exists at contract address

See `contracts/deploy.ts` for the full working script.

---

## Step 6: Environment (.env)

```env
MNEMONIC="your twelve word mnemonic phrase goes here"
NETWORK=testnet
RPC_URL=https://testnet.opnet.org
WASM_PATH=./build/BitcoinActivation.wasm
FEE_RATE=5
GAS_SAT_FEE=500000
PRIORITY_FEE=0
```

> **NEVER commit .env to git!** Add it to `.gitignore`.

---

## Step 7: Build & Deploy

```bash
# 1. Clean install (important after dependency changes)
rm -rf node_modules package-lock.json
npm install

# 2. Build WASM
npm run build

# 3. Verify build output exists
ls -la build/BitcoinActivation.wasm

# 4. Deploy
npm run deploy:ts

# Or one-click:
npm run deploy:oneclick
```

### Expected successful output:
```
🚀 Server-side deploy (Option 2)
📍 Network: testnet
🌐 RPC: https://testnet.opnet.org
👛 Deployer: tb1p...
💰 Balance: 123456 sats
💸 feeRate: 5 sat/vB
⛽ gasSatFee: 500000 sats
✅ Contract address: opt1s...
📤 Funding TX: abc123...
🎉 Deploy TX: def456...
✅ TX confirmed at block 12345
✅ Bytecode verified! Contract is LIVE.
```

---

## Step 8: Verification

After deploy, verify manually:
1. Check explorer: `https://opscan.org/transactions/{txid}?network=op_testnet`
2. The deploy script auto-polls for confirmation
3. `getCode()` check confirms bytecode is on-chain

---

## Step 9: Frontend Integration

After successful deploy, update frontend:

```javascript
// Update contract address in src/contract.js
const CONTRACT_ADDRESS = 'opt1s...';  // New address from deploy output

// ABI must match contract methods exactly
const ACTIVATION_ABI = [
    {
        name: 'activate',
        inputs: [],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    // ... add all your contract's public methods
    ...OP_NET_ABI,
];
```

### Frontend transaction parameters:
```javascript
const receipt = await simulation.sendTransaction({
    refundTo: address,       // User's wallet address
    feeRate: 1,              // sat/vB (1 is minimum)
    maximumAllowedSatToSpend: 30000n,  // Max sats user can spend
    network: networks.opnetTestnet,
});

// DO NOT include signer or mldsaSigner — OP_WALLET handles signing
```

---

## Common Errors & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `out of gas during initialization` | Constructor too heavy | Move logic to `onDeployment()`, use `runtime: "stub"` |
| `Funding transaction not created` | Wallet signing timeout or insufficient balance | Add retry logic, check wallet balance |
| `signer is not allowed` | Passing signer to `sendTransaction()` | Remove `signer` and `mldsaSigner` from params |
| `Method not found` | ABI mismatch between frontend and contract | Sync ABI with deployed contract methods |
| `OP_NET: Invalid contract` | No bytecode at address | Check deploy succeeded, verify address |
| NPM install fails with `@rc` | Wrong version syntax | Use `"^1.0.0-rc.1"` not `"^1.0.0@rc"` |
| Build output missing | `asconfig.json` misconfigured | Check `outFile` path, ensure `--config asconfig.json` in build script |

---

## Checklist Before Deploy

- [ ] `asconfig.json`: no `extends`, `runtime: "stub"`, all 7 `enable` flags, `transform` set
- [ ] `package.json`: `build` script uses `--config asconfig.json`
- [ ] Constructor: ONLY `new StoredU256(...)`, `new AddressMemoryMap(...)`, etc.
- [ ] `onDeployment()`: calls `super.onDeployment(_calldata)` first
- [ ] `index.ts`: exports `abort` function and `Blockchain.contract` factory
- [ ] `.env`: MNEMONIC set, NETWORK=testnet, RPC_URL correct
- [ ] Wallet has enough sats (at least 600k+ for deploy)
- [ ] `npm run build` succeeds and `build/*.wasm` file exists
- [ ] No `while` loops in contract — only bounded `for` loops
- [ ] All loops have known upper bounds (e.g., `i < 10`)

---

## Quick Reference: Storage Types

| Type | Usage | Example |
|------|-------|---------|
| `StoredU256` | Single uint256 value | `new StoredU256(pointer, EMPTY_POINTER)` |
| `StoredAddress` | Single address | `new StoredAddress(pointer)` |
| `StoredBoolean` | Single boolean | `new StoredBoolean(pointer, false)` |
| `AddressMemoryMap` | address → u256 mapping | `new AddressMemoryMap(pointer)` |
| `StoredMapU256` | u256 → u256 mapping | `new StoredMapU256(pointer)` |

### Pointer allocation:
```typescript
const MY_POINTER: u16 = Blockchain.nextPointer;  // Auto-increments
```

---

*Last updated: February 2026*  
*Based on successful deployment of BitcoinActivation contract to OP_NET testnet.*
