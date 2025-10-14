# Implementation Plan: Secure Digital Vault for Identity Documents

**Branch**: `001-build-a-secure` | **Date**: October 13, 2025 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-build-a-secure/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

SafePass is a secure digital vault for identity documents built as a hackathon demo. The system uses a pragmatic three-tier architecture:

**Frontend**: Next.js 15 web app with shadcn/ui components and viem/wagmi for MetaMask wallet integration. Users upload encrypted documents, manage verification requests, configure emergency access, and view audit logs through an intuitive dashboard.

**Backend**: Python FastAPI service providing mock off-chain storage (local filesystem) and simulated zero-knowledge proof generation. The API handles document uploads, verification logic, and serves as an interface between the frontend and blockchain.

**Blockchain**: Single Solidity smart contract on Sepolia testnet (using OpenZeppelin libraries) managing document hash registration, access permissions, and audit trail events. BlockDAG concepts are simulated using standard EVM patterns for hackathon scope.

**Key Technical Approach**:

- **Encryption**: Client-side encryption using user's wallet keys (MetaMask)
- **Zero-Knowledge Proofs**: Mocked at API layer for demo (returns simulated JSON proofs)
- **Audit Trail**: Smart contract events provide tamper-proof on-chain log
- **Storage**: Documents stored locally on server; hashes and permissions on-chain
- **Verification**: Simple claim verification (age, document validity) without revealing document contents

## Technical Context

**Language/Version**:

- Frontend: TypeScript with Next.js 15 (React 19)
- Backend: Python 3.11+ with FastAPI
- Smart Contract: Solidity 0.8.x

**Primary Dependencies**:

- Frontend: viem, wagmi, shadcn/ui, React Query, Tailwind CSS
- Backend: FastAPI, uvicorn, python-multipart (file uploads)
- Smart Contract: OpenZeppelin Contracts (Ownable, AccessControl)
- Blockchain: Sepolia testnet, MetaMask integration

**Storage**:

- Documents: Local filesystem on FastAPI server (mock off-chain storage)
- Metadata: Sepolia EVM smart contract (document hashes, access permissions, audit events)
- User keys: Browser wallet (MetaMask) - client-side only

**Testing**:

- Frontend: Vitest, React Testing Library (smoke tests for critical paths)
- Backend: pytest (API endpoint tests)
- Smart Contract: Hardhat or Foundry (deployment and basic contract tests)

**Target Platform**:

- Web application (desktop and mobile browsers)
- Sepolia EVM testnet
- Development server (FastAPI on localhost or Docker)

**Project Type**: Web application (frontend + backend + blockchain)

**Performance Goals**:

- Document upload and display: <5 seconds under normal network conditions
- Verification proof generation (mocked): <2 seconds
- Smart contract transaction confirmation: <30 seconds (Sepolia testnet)
- Dashboard load time: <3 seconds

**Constraints**:

- Sub-200ms API response time for non-blockchain operations
- Documents limited to 25MB per file, 100 documents per user
- Zero-knowledge proofs are mocked at API layer (simulation only)
- MetaMask required for wallet connectivity
- Demo must work on Sepolia testnet (no mainnet deployment)

**Scale/Scope**:

- Hackathon/demo scope: 10-50 test users
- 6-8 main UI screens (Dashboard, Upload, Verification Requests, Emergency Access, Audit Log)
- Single smart contract (~500-800 lines Solidity)
- FastAPI with 8-12 endpoints
- Next.js with 6-8 pages/routes

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### I. Code Quality & Velocity

✅ **PASS** - Project prioritizes working demo features. Architecture chosen for rapid development:

- Next.js 15 for fast frontend iteration with shadcn/ui components
- FastAPI for minimal backend code
- Mock ZK proofs instead of real implementation
- Sepolia testnet leverages existing tooling

✅ **PASS** - DRY applied to critical paths (encryption, smart contract events, API calls). UI components reused via shadcn/ui.

✅ **PASS** - Target: Functions <50 lines, files <800 lines. Smart contract will be ~500-800 lines (acceptable for single contract). Frontend pages kept small via component composition.

✅ **PASS** - No unnecessary abstractions. Building only what spec requires. Direct viem/wagmi usage instead of custom wallet abstraction layer.

### II. Testing & Stability

✅ **PASS** - Smoke tests planned for:

- Login/wallet connection flow
- Document upload and dashboard display
- Verification request approval/denial
- Emergency access grant

✅ **PASS** - Manual testing required for each feature before completion. Automated tests encouraged but not blocking.

✅ **PASS** - Demo-blocking bugs (wallet connection, file upload, smart contract errors) get immediate fix priority.

### III. User Experience & Design Consistency

✅ **PASS** - shadcn/ui provides consistent design system (colors, fonts, spacing, components).

✅ **PASS** - User feedback planned:

- Loading states during blockchain transactions
- Success/error messages for all operations
- Transaction pending indicators

✅ **PASS** - Mobile-first design with Tailwind CSS responsive classes. All UI tested on demo devices.

✅ **PASS** - Accessibility basics: High contrast text, touch-friendly buttons (min 44px), semantic HTML from shadcn/ui.

✅ **PASS** - Single component library (shadcn/ui) - no new patterns introduced.

### IV. Performance & Reliability (Demo Focus)

✅ **PASS** - Sub-200ms API response target for all non-blockchain operations (file listing, mock verification).

⚠️ **NOTE** - Sepolia testnet transactions may take 15-30 seconds. UI must show pending states clearly.

✅ **PASS** - Local testing on demo hardware planned. Mock mode available if Sepolia testnet has issues during demo.

✅ **PASS** - Graceful degradation: API errors show clear messages. Offline mode not required (online-only demo acceptable per constitution).

✅ **PASS** - Bundle size target: Next.js production build optimized, lazy-loaded routes, minimal dependencies.

✅ **PASS** - Sepolia testnet dependency mitigated: Mock mode as fallback if testnet issues occur during demo.

### Summary

**Gate Status**: ✅ **APPROVED** - All constitution principles satisfied. No violations requiring justification.

**Hackathon Alignment**:

- Pragmatic tech stack (team familiar with React/Next.js, Python/FastAPI)
- Mocked complexity (ZK proofs, BlockDAG) to focus on working demo
- Clear scope boundaries (P1 features only if time constrained)
- Performance optimized for demo success scenarios

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```
# Web application structure (frontend + backend + blockchain)

backend/
├── src/
│   ├── main.py              # FastAPI app entry point
│   ├── models/
│   │   ├── document.py      # Document metadata model
│   │   ├── verification.py  # Verification request/proof models
│   │   └── audit.py         # Audit log entry model
│   ├── services/
│   │   ├── storage.py       # File system document storage
│   │   ├── verification.py  # Mock ZK proof generation
│   │   └── blockchain.py    # Smart contract interaction via web3.py
│   ├── api/
│   │   ├── documents.py     # Document upload/retrieve endpoints
│   │   ├── verification.py  # Verification request endpoints
│   │   ├── emergency.py     # Emergency access endpoints
│   │   └── audit.py         # Audit log endpoints
│   └── config.py            # Configuration (contract address, file paths)
├── tests/
│   ├── test_documents.py
│   ├── test_verification.py
│   └── test_api.py
├── uploads/                 # Local file storage directory
├── requirements.txt
└── README.md

frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx       # Root layout with providers
│   │   ├── page.tsx         # Landing/home page
│   │   ├── dashboard/
│   │   │   └── page.tsx     # Main dashboard (document grid)
│   │   ├── upload/
│   │   │   └── page.tsx     # Document upload page
│   │   ├── verifications/
│   │   │   └── page.tsx     # Verification requests page
│   │   ├── emergency/
│   │   │   └── page.tsx     # Emergency access configuration
│   │   └── audit/
│   │       └── page.tsx     # Audit log viewer
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   ├── wallet-connect.tsx
│   │   ├── document-card.tsx
│   │   ├── verification-request-item.tsx
│   │   ├── upload-form.tsx
│   │   └── audit-log-table.tsx
│   ├── lib/
│   │   ├── wagmi.ts         # Wagmi config
│   │   ├── viem.ts          # Viem client setup
│   │   ├── api-client.ts    # FastAPI client (fetch wrapper)
│   │   └── contract-abi.ts  # Smart contract ABI
│   ├── hooks/
│   │   ├── use-documents.ts
│   │   ├── use-verifications.ts
│   │   └── use-contract.ts  # Smart contract hooks
│   └── types/
│       ├── document.ts
│       ├── verification.ts
│       └── audit.ts
├── public/
├── tests/
│   ├── wallet-connect.test.tsx
│   └── document-card.test.tsx
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── README.md

contracts/
├── src/
│   └── SafePassVault.sol    # Main smart contract
├── test/
│   └── SafePassVault.test.js
├── scripts/
│   └── deploy.js            # Sepolia deployment script
├── hardhat.config.js        # Hardhat configuration (or foundry.toml)
├── package.json
└── README.md

.specify/                    # Project governance
├── memory/
│   └── constitution.md
├── scripts/
│   └── bash/
│       ├── setup-plan.sh
│       └── update-agent-context.sh
└── templates/

specs/001-build-a-secure/   # This feature's planning docs
├── spec.md
├── plan.md                  # This file
├── research.md              # Phase 0 output
├── data-model.md            # Phase 1 output
├── quickstart.md            # Phase 1 output
├── contracts/               # Phase 1 API contracts
│   └── api-spec.yaml        # OpenAPI specification
└── tasks.md                 # Phase 2 output (not created by this command)
```

**Structure Decision**:

Chose **Web application structure** with three main components:

1. **backend/**: Python FastAPI server for document storage and mock verification logic. Organized by layers (models, services, api) to keep files under 800 lines and maintain separation of concerns.

2. **frontend/**: Next.js 15 application with App Router. Pages organized by feature, components split between reusable UI (shadcn/ui) and feature-specific components. Separate directories for hooks, types, and library setup to follow DRY principles.

3. **contracts/**: Solidity smart contract with Hardhat tooling. Single contract keeps complexity minimal while providing on-chain audit trail and access control.

This structure supports:

- Independent development of frontend, backend, and blockchain components
- Clear API boundaries (backend REST, blockchain events)
- Fast iteration (can run frontend/backend locally, deploy contract once)
- Hackathon velocity (familiar structure for React/Python developers)

## Complexity Tracking

_No violations identified - this section intentionally left minimal._

The project structure and technical choices align with constitution principles for hackathon velocity. No complex patterns requiring justification were introduced.
