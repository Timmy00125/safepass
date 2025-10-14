## What We're Building

Encrypted document vault with zero-knowledge verification and blockchain audit trails. Users prove claims (e.g., "over 18") without revealing document contents.

**Stack**: Next.js 15 + FastAPI + Solidity (Sepolia) | **Constraint**: Hackathon-quality code, production-quality UX

---

## Tech Stack

| Layer          | Technology                                     | Key Points                                                       |
| -------------- | ---------------------------------------------- | ---------------------------------------------------------------- |
| **Frontend**   | Next.js 15 (App Router), TypeScript, shadcn/ui | wagmi + viem for blockchain, React Query for API state           |
| **Backend**    | FastAPI, Python 3.11+, Pydantic v2             | Local file storage, web3.py for contract events, async endpoints |
| **Blockchain** | Solidity 0.8.24+, OpenZeppelin, Hardhat        | Sepolia testnet only, event-driven audit logs                    |

---

## Project Structure

```
safepass/
├── frontend/src/
│   ├── app/              # Next.js routes (dashboard, upload, verifications, audit)
│   ├── components/       # ui/ (shadcn), wallet-connect, document-card, etc.
│   ├── lib/              # wagmi.ts, viem.ts, api-client.ts, encryption.ts
│   ├── hooks/            # use-documents, use-verifications, use-contract
│   └── types/            # TypeScript definitions
├── backend/src/
│   ├── main.py           # FastAPI entry
│   ├── models/           # Pydantic schemas
│   ├── services/         # Business logic (storage, mock ZK proofs, blockchain)
│   └── api/              # Route handlers
├── contracts/src/
│   └── SafePassVault.sol # Main contract (~500-800 lines)
└── specs/001-build-a-secure/
    └── [spec.md, data-model.md, api-spec.yaml, etc.]
```

---

## Core Rules

### Code Quality (Hackathon Mode)

- ✅ Working features > perfect architecture
- ✅ Functions <50 lines, files <800 lines (comment exceptions)
- ✅ DRY for critical paths (encryption, contracts), tactical duplication OK in UI
- ❌ No unnecessary abstractions

### Testing & Stability

- ✅ Smoke tests: wallet connect, upload, verification, emergency access
- ✅ Manual testing required before marking features complete
- ✅ Fix demo-blocking bugs immediately

### UX & Design

- ✅ shadcn/ui only (no component mixing)
- ✅ Loading states for all async operations (especially blockchain)
- ✅ Mobile-first responsive design
- ✅ User-friendly error messages (no stack traces)

### Performance

- API responses: <200ms (non-blockchain)
- Blockchain transactions: 15-30s (Sepolia normal—show progress)
- File uploads: <5s (max 25MB)

## Security & Constraints

### Non-Negotiable

- ⚠️ Client-side encryption only (backend never sees plaintext)
- ⚠️ No private keys in repo (use `.env` files)
- ⚠️ Validate Ethereum addresses: `^0x[a-fA-F0-9]{40}$`
- ⚠️ CORS restricted to frontend origin

### Hackathon Simplifications

- 🔸 ZK proofs mocked (SHA-256 hash)
- 🔸 Local file storage (not IPFS/S3)
- 🔸 Wallet address = identity (no auth)
- 🔸 Sepolia testnet only

---
