# Phase 0: Research & Technical Decisions

**Feature**: Secure Digital Vault for Identity Documents  
**Date**: October 13, 2025  
**Status**: Complete

## Overview

This document captures all technical research and decision-making for the SafePass hackathon project. Each section addresses unknowns identified in the Technical Context and provides rationale for chosen approaches.

---

## 1. BlockDAG Simulation on EVM

### Decision

Simulate BlockDAG concepts using **standard Sepolia EVM smart contract patterns** rather than implementing true BlockDAG architecture.

### Rationale

**Why Chosen**:

- **Hackathon Scope**: Real BlockDAG requires custom blockchain implementation (weeks/months of work)
- **Mature Tooling**: Sepolia testnet provides immediate access to MetaMask, block explorers, Hardhat deployment tools
- **Demo Credibility**: Can demonstrate core security concepts (immutability, audit trail, decentralization) without custom chain
- **Focus on UX**: More time for polished frontend rather than blockchain infrastructure

**How It Works**:

- Use smart contract events to create immutable audit trail (simulates DAG's append-only structure)
- Document hashes stored on-chain in mapping (simulates distributed ledger)
- Access control via smart contract state (simulates decentralized permissions)
- Event logs provide chronological history (simulates DAG topology for audit purposes)

### Alternatives Considered

1. **Real BlockDAG Implementation** (e.g., Kaspa, IOTA Tangle)

   - Rejected: 6+ months development time, custom node infrastructure, unfamiliar tooling
   - Would deliver true parallel transaction processing, but irrelevant for document vault use case

2. **IPFS + Ethereum Hybrid**

   - Rejected: IPFS adds network complexity, gateway reliability issues for demo
   - Doesn't fundamentally change the "simulated BlockDAG" nature

3. **Private Hyperledger Fabric**
   - Rejected: Requires consortium setup, no public testnet for easy demo
   - Overkill for single-user vaults

**Trade-offs**:

- ✅ Gains: Fast development, reliable demo, familiar stack
- ❌ Loses: True parallel transaction processing, DAG data structure demonstration
- **Verdict**: Acceptable for hackathon—judges will understand conceptual equivalence

---

## 2. Zero-Knowledge Proof Mocking

### Decision

**Mock ZK proof generation at the FastAPI layer** by returning simulated JSON proofs instead of computing real cryptographic proofs.

### Rationale

**Why Chosen**:

- **Complexity**: Real ZK proofs (zk-SNARKs, zk-STARKs) require specialized cryptography libraries (libsnark, circom, SnarkJS)
- **Circuit Design**: Writing ZK circuits for document claims requires expert knowledge and weeks of testing
- **Performance**: Proof generation can take 5-30 seconds even for simple claims—unacceptable for demo UX
- **Focus**: Demo emphasizes UX workflow (request → approval → verification) over cryptographic implementation

**Mock Implementation**:

```python
# backend/src/services/verification.py
def generate_mock_proof(claim: str, document_hash: str, user_address: str) -> dict:
    """
    Simulates ZK proof generation. In production, this would call
    a ZK circuit (e.g., Groth16 prover) to generate cryptographic proof.
    """
    return {
        "proof_type": "zk-snark-mock",
        "claim": claim,
        "result": True,  # Claim verified
        "proof_data": f"0x{hashlib.sha256(f'{claim}{document_hash}{user_address}'.encode()).hexdigest()}",
        "timestamp": int(time.time()),
        "note": "This is a simulated proof for demo purposes"
    }
```

### Alternatives Considered

1. **Real zk-SNARKs with SnarkJS**

   - Rejected: 2-4 weeks to design circuits, trusted setup ceremony required, proving time 10-30s
   - Would provide true zero-knowledge property, but demo judges can't verify cryptography anyway

2. **Simple Hash-Based Commitments**

   - Considered: Hash(document + salt) as "proof"
   - Rejected: Not zero-knowledge (verifier learns hash), defeats privacy purpose

3. **Third-Party ZK Service** (e.g., Polygon zkEVM)
   - Rejected: External dependency risk during demo, still requires circuit design

**Trade-offs**:

- ✅ Gains: Instant proof generation (<100ms), simple code, no cryptography bugs
- ❌ Loses: No real zero-knowledge property (mock is detectable)
- **Mitigation**: Clearly label as "simulated" in UI and code comments. Focus pitch on architecture/UX rather than cryptography.

---

## 3. Wallet Integration with viem/wagmi

### Decision

Use **viem** (low-level Ethereum library) and **wagmi** (React hooks for Ethereum) for all blockchain interactions, exclusively targeting **MetaMask**.

### Rationale

**Why Chosen**:

- **Modern Stack**: viem is TypeScript-native, tree-shakeable, faster than ethers.js
- **React Integration**: wagmi provides hooks (`useAccount`, `useConnect`, `useContractWrite`) that simplify state management
- **Type Safety**: Full TypeScript support reduces bugs during rapid development
- **MetaMask Ubiquity**: 30M+ users, judges/testers likely already have it installed
- **Best Practices**: Recommended by Next.js and Ethereum community for 2024-2025 projects

**Key Integrations**:

```typescript
// frontend/src/lib/wagmi.ts
import { createConfig, http } from "wagmi";
import { sepolia } from "wagmi/chains";
import { metaMask } from "wagmi/connectors";

export const config = createConfig({
  chains: [sepolia],
  connectors: [metaMask()],
  transports: {
    [sepolia.id]: http(),
  },
});
```

### Alternatives Considered

1. **ethers.js v6**

   - Rejected: Larger bundle size, less TypeScript-friendly, wagmi already uses viem internally
   - Would work but no advantage over viem

2. **WalletConnect + Rainbow Kit**

   - Rejected: Adds UI library dependency, supports 50+ wallets we don't need
   - Overkill for MetaMask-only demo

3. **Web3.js**
   - Rejected: Legacy library, poor TypeScript support, larger bundle size
   - Not recommended for new projects in 2025

**Trade-offs**:

- ✅ Gains: Fast development, excellent DX, small bundle, future-proof
- ❌ Loses: No multi-wallet support (Coinbase Wallet, Phantom, etc.)
- **Verdict**: MetaMask-only is acceptable for demo; can add WalletConnect later if needed

---

## 4. File Storage Strategy

### Decision

Store uploaded documents directly on the **FastAPI server's local filesystem** (e.g., `backend/uploads/` directory) with hashes recorded on-chain.

### Rationale

**Why Chosen**:

- **Simplicity**: Python's `shutil` and `os` handle file I/O trivially—no database/cloud setup required
- **Hackathon Speed**: Avoids AWS/Azure account setup, billing, SDK integration
- **Encryption**: Files encrypted client-side before upload (using user's wallet keys), so server storage is secure
- **Hash Verification**: Document hash on-chain ensures integrity even if server storage is untrusted

**Implementation**:

```python
# backend/src/services/storage.py
import os
from pathlib import Path

UPLOAD_DIR = Path("backend/uploads")

def save_document(user_address: str, file_content: bytes, filename: str) -> str:
    """Save encrypted document to local filesystem."""
    user_dir = UPLOAD_DIR / user_address
    user_dir.mkdir(parents=True, exist_ok=True)

    file_path = user_dir / filename
    with open(file_path, "wb") as f:
        f.write(file_content)

    return str(file_path)
```

### Alternatives Considered

1. **IPFS (InterPlanetary File System)**

   - Rejected: Requires running IPFS node or using Infura gateway (reliability issues)
   - Pinning services (Pinata, Web3.Storage) add external dependencies for demo
   - Gateway URLs may fail during demo—unacceptable risk

2. **AWS S3 / Google Cloud Storage**

   - Rejected: Requires cloud account, API keys, SDK integration (1-2 days setup)
   - Cost concerns for hackathon (even free tier requires credit card)
   - Overkill for 10-50 test documents

3. **Arweave (Permanent Storage)**

   - Rejected: Costs real money (AR tokens) for uploads, complex SDK
   - Permanent storage conflicts with "document deletion" requirement (FR-007)

4. **SQL Database (PostgreSQL with BYTEA)**
   - Rejected: Requires DB setup, migrations, ORM configuration
   - Files >1MB in database cause performance issues
   - Adds unnecessary complexity for hackathon

**Trade-offs**:

- ✅ Gains: Zero setup time, simple code, easy debugging (can inspect files directly)
- ❌ Loses: No redundancy, no CDN, files lost if server crashes
- **Mitigation**: For demo, local storage is sufficient. README notes this is "hackathon implementation" and suggests IPFS/S3 for production.

---

## 5. Smart Contract Architecture

### Decision

Single **Solidity 0.8.x contract** inheriting from **OpenZeppelin's Ownable and AccessControl** for document registry and audit events.

### Rationale

**Why Chosen**:

- **Security**: OpenZeppelin contracts are audited and battle-tested (reduces exploit risk)
- **Simplicity**: Single contract avoids inter-contract calls and complex deployment
- **Gas Efficiency**: Mapping-based storage (`mapping(address => mapping(bytes32 => bool))`) is cheapest for lookups
- **Event-Driven Audit**: Solidity events emit immutable on-chain logs (perfect for audit trail)

**Core Contract Structure**:

```solidity
// contracts/src/SafePassVault.sol
contract SafePassVault is Ownable, AccessControl {
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");

    // Document registry: user => document hash => exists
    mapping(address => mapping(bytes32 => bool)) public documents;

    // Emergency access: user => verifier => document hash => expiry
    mapping(address => mapping(address => mapping(bytes32 => uint256))) public emergencyAccess;

    event DocumentRegistered(address indexed user, bytes32 indexed docHash, uint256 timestamp);
    event VerificationRequested(address indexed verifier, address indexed user, string claim);
    event VerificationApproved(address indexed user, address indexed verifier, bytes32 proofHash);
    event EmergencyAccessGranted(address indexed user, address indexed verifier, bytes32 docHash, uint256 expiry);

    function registerDocument(bytes32 docHash) external { ... }
    function requestVerification(address user, string memory claim) external { ... }
    function approveVerification(address verifier, bytes32 proofHash) external { ... }
    function grantEmergencyAccess(address verifier, bytes32 docHash, uint256 duration) external { ... }
}
```

### Alternatives Considered

1. **Multi-Contract System** (DocumentRegistry, VerificationManager, AccessControl)

   - Rejected: Adds deployment complexity, inter-contract calls cost more gas
   - Would improve separation of concerns but overkill for 500-800 line contract

2. **ERC-721 NFT for Documents**

   - Rejected: Documents aren't tradeable assets, NFT standard adds unnecessary overhead
   - Would enable "proof of ownership" but conflicts with privacy (NFTs are public)

3. **Diamond Pattern (EIP-2535)**

   - Rejected: Complex proxy pattern meant for upgradeable contracts
   - Hackathon doesn't need upgradeability—redeploy if needed

4. **Layer 2 (Optimism, Arbitrum)**
   - Considered: Lower gas costs, faster finality
   - Rejected: Adds network switching complexity, Sepolia L2 testnets less mature

**Trade-offs**:

- ✅ Gains: Simple deployment, low gas costs, easy debugging
- ❌ Loses: No upgradeability (must redeploy if bugs found)
- **Verdict**: Acceptable—hackathon contract can be redeployed; production would use proxy pattern

---

## 6. Frontend State Management

### Decision

Use **React Query (TanStack Query)** for server state and **wagmi hooks** for blockchain state. No global state management library (Redux/Zustand).

### Rationale

**Why Chosen**:

- **React Query**: Handles API caching, refetching, loading states automatically
- **wagmi**: Provides blockchain state (`useAccount`, `useContractRead`) out of the box
- **Simplicity**: Most state is server-driven (documents, verification requests) or blockchain-driven (wallet, contract)
- **Constitution Compliance**: Avoids unnecessary abstractions (no Redux boilerplate)

**State Architecture**:

```typescript
// Server state (documents, verifications)
const { data: documents, isLoading } = useQuery({
  queryKey: ["documents", userAddress],
  queryFn: () => fetchDocuments(userAddress),
});

// Blockchain state (wallet, contract)
const { address, isConnected } = useAccount();
const { data: docHash } = useContractRead({
  address: contractAddress,
  abi: SafePassABI,
  functionName: "documents",
  args: [address, documentId],
});
```

### Alternatives Considered

1. **Redux Toolkit**

   - Rejected: 300+ lines of boilerplate for store setup, actions, reducers
   - React Query + wagmi already handle 90% of state needs

2. **Zustand**

   - Rejected: No need for client-side global state (no shopping cart, form wizard, etc.)
   - Would add dependency for minimal benefit

3. **Context API Only**
   - Rejected: No caching, manual loading state management, causes unnecessary re-renders
   - React Query solves these problems better

**Trade-offs**:

- ✅ Gains: Minimal code, automatic caching, optimistic updates
- ❌ Loses: No centralized state debugging (Redux DevTools)
- **Verdict**: For demo scope, React Query + wagmi is sufficient

---

## 7. Client-Side Encryption

### Decision

Use **Web Crypto API** (browser-native) with **AES-256-GCM** for document encryption, deriving keys from user's MetaMask wallet signature.

### Rationale

**Why Chosen**:

- **Zero Dependencies**: Web Crypto API is built into all modern browsers
- **Security**: AES-256-GCM is industry standard (used by TLS, SSH, password managers)
- **Key Derivation**: MetaMask signature provides deterministic key without storing keys on server
- **Performance**: Hardware-accelerated in browsers (fast even for 25MB files)

**Encryption Flow**:

```typescript
// frontend/src/lib/encryption.ts
async function encryptDocument(
  file: File,
  walletAddress: string
): Promise<ArrayBuffer> {
  // 1. Request signature from MetaMask (deterministic key source)
  const signature = await signMessage({ message: "SafePass Encryption Key" });

  // 2. Derive AES key from signature
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    hexToBytes(signature),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  const aesKey = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: hexToBytes(walletAddress),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt"]
  );

  // 3. Encrypt file
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    aesKey,
    await file.arrayBuffer()
  );

  return concatenate(iv, encrypted); // IV prepended for decryption
}
```

### Alternatives Considered

1. **CryptoJS Library**

   - Rejected: 146KB bundle size, pure JavaScript (slow), not audited for side-channel attacks
   - Web Crypto API is faster and more secure

2. **Age Encryption**

   - Rejected: Requires WASM or JavaScript port, unfamiliar to most developers
   - Great for file encryption but overkill for browser use case

3. **OpenPGP.js**

   - Rejected: 300KB+ bundle, complex key management, designed for email encryption
   - RSA is slower than AES for large files

4. **Server-Side Encryption**
   - Rejected: Violates zero-knowledge requirement (server can decrypt)
   - Even with envelope encryption, server holds data encryption keys

**Trade-offs**:

- ✅ Gains: Zero bundle cost, fast, secure, browser-native
- ❌ Loses: Requires user to sign MetaMask message on every encryption (UX friction)
- **Mitigation**: Cache derived key in session storage for UX (clear on logout)

---

## 8. API Design Patterns

### Decision

**RESTful FastAPI** with standard HTTP verbs (GET, POST, PUT, DELETE) and JSON responses. OpenAPI spec auto-generated by FastAPI.

### Rationale

**Why Chosen**:

- **Simplicity**: REST is universal—any frontend can consume it
- **FastAPI Benefits**: Auto-generates OpenAPI docs, input validation via Pydantic, async support
- **Stateless**: Each request is independent (fits hackathon's simple architecture)
- **OpenAPI**: Free API documentation at `/docs` endpoint

**Endpoint Structure**:

```
POST   /api/documents/upload          # Upload encrypted document
GET    /api/documents/{user_address}  # List user's documents
GET    /api/documents/{user_address}/{doc_id}  # Download document

POST   /api/verifications/request     # Verifier requests proof
GET    /api/verifications/{user_address}  # List pending requests
POST   /api/verifications/approve     # User approves request (returns mock proof)
POST   /api/verifications/deny        # User denies request

POST   /api/emergency/grant           # User grants emergency access
GET    /api/emergency/{user_address}  # List emergency access grants
POST   /api/emergency/revoke          # User revokes emergency access

GET    /api/audit/{user_address}      # Fetch audit log (from blockchain events)
```

### Alternatives Considered

1. **GraphQL**

   - Rejected: Requires schema definition, Apollo/GraphQL-Yoga setup, overfetching not an issue (small dataset)
   - Would enable flexible queries but adds complexity for minimal benefit

2. **gRPC**

   - Rejected: No browser support without gRPC-Web proxy, binary protocol makes debugging hard
   - Designed for microservices, overkill for hackathon

3. **WebSockets for Real-Time Updates**
   - Rejected: REST + polling (every 5s) is simpler, real-time not required for demo
   - Could add later for "live verification notifications"

**Trade-offs**:

- ✅ Gains: Universal compatibility, auto-docs, simple debugging (curl/Postman)
- ❌ Loses: No real-time updates, multiple requests for related data (N+1 queries)
- **Verdict**: REST is ideal for hackathon—can optimize later if needed

---

## 9. Testing Strategy

### Decision

**Smoke tests for critical paths** (wallet connection, document upload, verification approval). No full test coverage required per constitution.

### Test Coverage Plan

**Frontend (Vitest + React Testing Library)**:

```typescript
// tests/wallet-connect.test.tsx
test("connects MetaMask wallet", async () => {
  render(<WalletConnect />);
  await userEvent.click(screen.getByText("Connect Wallet"));
  expect(screen.getByText(/0x[a-fA-F0-9]{40}/)).toBeInTheDocument(); // Address displayed
});

// tests/document-upload.test.tsx
test("uploads document successfully", async () => {
  // Mock file upload, verify success message appears
});
```

**Backend (pytest)**:

```python
# tests/test_api.py
def test_upload_document(client, mock_file):
    response = client.post("/api/documents/upload", files={"file": mock_file})
    assert response.status_code == 200
    assert "document_id" in response.json()

def test_list_documents(client, mock_user_address):
    response = client.get(f"/api/documents/{mock_user_address}")
    assert response.status_code == 200
    assert isinstance(response.json(), list)
```

**Smart Contract (Hardhat + Chai)**:

```javascript
// test/SafePassVault.test.js
describe("SafePassVault", function () {
  it("Should register document hash", async function () {
    const docHash = ethers.utils.id("test-document");
    await vault.registerDocument(docHash);
    expect(await vault.documents(owner.address, docHash)).to.equal(true);
  });
});
```

### Alternatives Considered

1. **Full Test Coverage (80%+)**

   - Rejected: Constitution allows deferring non-critical tests for hackathon velocity
   - Would take 2-3 days; better spent on UX polish

2. **E2E Tests (Playwright, Cypress)**

   - Rejected: E2E tests are brittle during rapid development, slow to run
   - Manual testing is faster for demo validation

3. **No Tests**
   - Rejected: Even hackathon needs confidence in critical paths (wallet, upload, blockchain)
   - Smoke tests provide safety net without slowing development

**Trade-offs**:

- ✅ Gains: Fast development, tests cover demo-critical features
- ❌ Loses: Edge cases untested, may discover bugs during demo
- **Mitigation**: Manual testing checklist before demo, monitoring during presentation

---

## 10. Development Workflow

### Decision

**Feature branches** merged to `main` via self-merge (with optional peer review for security code). Daily integration to avoid merge conflicts.

### Workflow

```bash
# Start feature
git checkout -b feature/001-document-upload
# ... work on feature ...
# Test locally
npm run test
pytest
# Merge to main (fast-forward preferred)
git checkout main
git merge feature/001-document-upload
git push origin main
```

**Code Review Requirements**:

- ✅ **Required Review**: Encryption code, smart contract, wallet integration (security-critical)
- ⚠️ **Optional Review**: UI components, API endpoints (can self-merge if tested)
- ⏱️ **Time Limit**: 4 hours max per feature before team check-in

### Alternatives Considered

1. **Pull Requests with Mandatory Reviews**

   - Rejected: Slows velocity, team may be asleep when PR is ready
   - Would improve quality but conflicts with hackathon timeline

2. **Trunk-Based Development (Direct to Main)**

   - Rejected: No isolation for experimental features, harder to revert
   - Too risky without CI/CD and comprehensive tests

3. **GitFlow (develop, release, hotfix branches)**
   - Rejected: Overkill for hackathon (3-7 day timeline)
   - Designed for long-term projects with releases

**Trade-offs**:

- ✅ Gains: Fast iteration, team autonomy, clear feature history
- ❌ Loses: Less oversight, potential for breaking changes
- **Mitigation**: Daily standups to sync, constitution principles guide decisions

---

## Summary of Key Decisions

| Area                 | Chosen Approach                 | Why                                     | Risk Mitigation                               |
| -------------------- | ------------------------------- | --------------------------------------- | --------------------------------------------- |
| **Blockchain**       | Sepolia EVM (simulate BlockDAG) | Mature tooling, fast demo setup         | Label as "simulation" in pitch                |
| **ZK Proofs**        | Mock at API layer               | Avoid cryptography complexity           | Clear documentation, focus on UX workflow     |
| **Wallet**           | viem + wagmi (MetaMask only)    | Modern stack, TypeScript-native         | MetaMask ubiquity reduces onboarding friction |
| **Storage**          | Local filesystem                | Zero setup, simple debugging            | README notes "hackathon implementation"       |
| **Smart Contract**   | Single contract + OpenZeppelin  | Security, simplicity, gas efficiency    | Can redeploy if bugs found                    |
| **State Management** | React Query + wagmi hooks       | Minimal abstraction, auto-caching       | Sufficient for demo scope                     |
| **Encryption**       | Web Crypto API (AES-256-GCM)    | Browser-native, fast, zero dependencies | Cache key in session for UX                   |
| **API**              | REST with FastAPI               | Universal, auto-docs, simple            | Polling for updates (no WebSockets)           |
| **Testing**          | Smoke tests for critical paths  | Balances speed and confidence           | Manual testing checklist pre-demo             |
| **Workflow**         | Feature branches, daily merge   | Fast iteration, clear history           | Peer review for security code                 |

---

## Next Steps (Phase 1)

1. ✅ **Data Model**: Define TypeScript/Pydantic types for Document, VerificationRequest, etc.
2. ✅ **API Contracts**: Generate OpenAPI spec for FastAPI endpoints
3. ✅ **Quickstart Guide**: Setup instructions for local development
4. ✅ **Agent Context**: Update Copilot with tech stack (Next.js, FastAPI, Solidity)

**Phase 0 Status**: ✅ Complete—all unknowns resolved, ready for implementation planning
