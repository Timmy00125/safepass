# Tasks: Secure Digital Vault for Identity Documents

**Feature Branch**: `001-build-a-secure`  
**Input**: Design documents from `/specs/001-build-a-secure/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api-spec.yaml

**Tests**: Tests are NOT explicitly requested in the specification, so test tasks are excluded per template guidelines. Manual testing will be performed for smoke tests.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project directory structure: `backend/`, `frontend/`, `contracts/` per plan.md
- [x] T002 [P] Initialize Next.js 15 frontend with TypeScript in `frontend/` (includes app router, Tailwind CSS)
- [x] T003 [P] Initialize Python FastAPI backend with virtual environment in `backend/`
- [x] T004 [P] Initialize Hardhat project for Solidity contracts in `contracts/`
- [ ] T005 [P] Install shadcn/ui components in frontend (button, card, dialog, table, toast, form, input, select)
- [ ] T006 [P] Install frontend dependencies: viem, wagmi, React Query, Tailwind CSS in `frontend/package.json`
- [ ] T007 [P] Install backend dependencies: FastAPI, uvicorn, python-multipart, web3.py, pydantic[email] in `backend/requirements.txt`
- [ ] T008 [P] Install Hardhat dependencies: OpenZeppelin contracts, Hardhat toolbox in `contracts/package.json`
- [ ] T009 [P] Configure ESLint and Prettier for frontend in `frontend/.eslintrc.json` and `frontend/.prettierrc`
- [ ] T010 [P] Configure Python linting (black, flake8) for backend in `backend/pyproject.toml`
- [ ] T011 Create frontend environment template in `frontend/.env.local.example` (RPC URL, contract address, API URL, chain ID)
- [ ] T012 Create backend environment template in `backend/.env.example` (RPC URL, contract address, upload dir, CORS origins)
- [ ] T013 Create backend uploads directory in `backend/uploads/` and add to `.gitignore`
- [ ] T014 Setup Hardhat config for Sepolia testnet in `contracts/hardhat.config.js`
- [ ] T015 Create README files: `frontend/README.md`, `backend/README.md`, `contracts/README.md` with setup instructions

**Checkpoint**: Project structure initialized - ready for foundational work

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T016 [P] Configure wagmi client in `frontend/src/lib/wagmi.ts` (Sepolia chain, MetaMask connector)
- [ ] T017 [P] Configure viem client in `frontend/src/lib/viem.ts` (public client for reading blockchain)
- [ ] T018 [P] Create FastAPI app entry point in `backend/src/main.py` (CORS, routes, error handling)
- [ ] T019 [P] Create backend config module in `backend/src/config.py` (load environment variables)
- [ ] T020 [P] Design and implement SafePassVault smart contract in `contracts/src/SafePassVault.sol` (document registration, access control, audit events using OpenZeppelin)
- [ ] T021 Create contract deployment script in `contracts/scripts/deploy.js` for Sepolia
- [ ] T022 Deploy SafePassVault contract to Sepolia testnet and record address
- [ ] T023 Export contract ABI to `frontend/src/lib/contract-abi.ts` from compiled artifacts
- [ ] T024 [P] Create TypeScript types for User in `frontend/src/types/user.ts` (address, documents[], verificationRequests[], emergencyAccessGrants[])
- [ ] T025 [P] Create TypeScript types for Document in `frontend/src/types/document.ts` (id, name, type, hash, encryptedData, uploadTimestamp, sharingStatus, owner)
- [ ] T026 [P] Create TypeScript types for VerificationRequest in `frontend/src/types/verification.ts` (id, verifierAddress, userAddress, claim, documentType, requestTimestamp, status, documentId)
- [ ] T027 [P] Create TypeScript types for VerificationProof in `frontend/src/types/verification.ts` (id, requestId, claim, result, proofData, proofType, timestamp, expiresAt)
- [ ] T028 [P] Create TypeScript types for EmergencyAccessGrant in `frontend/src/types/emergency.ts` (id, userAddress, verifierAddress, documentId, documentHash, timeLimit, grantedAt, expiresAt, status)
- [ ] T029 [P] Create TypeScript types for AuditLogEntry in `frontend/src/types/audit.ts` (id, eventType, userAddress, actorAddress, documentHash, timestamp, blockNumber, transactionHash, details)
- [ ] T030 [P] Create Pydantic model for Document in `backend/src/models/document.py` (DocumentType enum, SharingStatus enum, Document schema with validation)
- [ ] T031 [P] Create Pydantic model for VerificationRequest in `backend/src/models/verification.py` (ClaimType enum, RequestStatus enum, VerificationRequest schema, VerificationProof schema)
- [ ] T032 [P] Create Pydantic model for EmergencyAccessGrant in `backend/src/models/emergency.py` (GrantStatus enum, EmergencyAccessGrant schema)
- [ ] T033 [P] Create Pydantic model for AuditLogEntry in `backend/src/models/audit.py` (AuditEventType enum, AuditLogEntry schema)
- [ ] T034 Create API client helper in `frontend/src/lib/api-client.ts` (fetch wrapper with error handling, base URL from env)
- [ ] T035 Create wallet connection component in `frontend/src/components/wallet-connect.tsx` (MetaMask connect/disconnect using wagmi hooks)
- [ ] T036 Create root layout in `frontend/src/app/layout.tsx` (wagmi provider, React Query provider, wallet-connect component, Toaster for notifications)
- [ ] T037 Create landing page in `frontend/src/app/page.tsx` (hero section, wallet connect prompt, navigation to dashboard)

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Store and View Personal Documents (Priority: P1) 🎯 MVP

**Goal**: Users can securely upload encrypted documents and view them on a dashboard

**Independent Test**:

1. Connect MetaMask wallet
2. Upload a test document (PDF, JPG, or PNG)
3. Verify document appears on dashboard as a card
4. Click document card to view/download encrypted file
5. Check that upload event is recorded on blockchain (via block explorer)

### Implementation for User Story 1

#### Backend - Document Storage Service

- [ ] T038 [P] [US1] Create storage service in `backend/src/services/storage.py` (save_document, get_document, list_documents, delete_document functions using local filesystem)
- [ ] T039 [P] [US1] Create blockchain service in `backend/src/services/blockchain.py` (initialize web3 client, listen for contract events, query audit logs)

#### Backend - Document API Endpoints

- [ ] T040 [US1] Implement document upload endpoint POST /api/documents/upload in `backend/src/api/documents.py` (accept multipart/form-data, validate file size <25MB, compute SHA-256 hash, save to storage, return documentId and hash)
- [ ] T041 [US1] Implement list documents endpoint GET /api/documents/{userAddress} in `backend/src/api/documents.py` (fetch user's documents from storage, return metadata array)
- [ ] T042 [US1] Implement get document endpoint GET /api/documents/{userAddress}/{documentId} in `backend/src/api/documents.py` (retrieve encrypted file, return as binary stream)
- [ ] T043 [US1] Implement delete document endpoint DELETE /api/documents/{userAddress}/{documentId} in `backend/src/api/documents.py` (delete file from storage, return success message)
- [ ] T044 [US1] Register document routes in `backend/src/main.py` (mount documents router with /api prefix)

#### Frontend - Document Upload

- [ ] T045 [P] [US1] Create encryption utility in `frontend/src/lib/encryption.ts` (client-side encryption using wallet keys, file hash computation)
- [ ] T046 [US1] Create upload form component in `frontend/src/components/upload-form.tsx` (file picker, document name input, document type selector, upload progress, error handling)
- [ ] T047 [US1] Create upload page in `frontend/src/app/upload/page.tsx` (renders upload-form, handles file encryption, calls API, registers hash on blockchain)
- [ ] T048 [US1] Create contract interaction hook in `frontend/src/hooks/use-contract.ts` (useRegisterDocument hook using wagmi's useContractWrite for calling registerDocument on SafePassVault)

#### Frontend - Dashboard Display

- [ ] T049 [P] [US1] Create document card component in `frontend/src/components/document-card.tsx` (displays document name, type, sharing status, timestamp, click to view/download)
- [ ] T050 [US1] Create documents hook in `frontend/src/hooks/use-documents.ts` (fetch documents from API, cache with React Query)
- [ ] T051 [US1] Create dashboard page in `frontend/src/app/dashboard/page.tsx` (grid layout of document cards, loading states, empty state, wallet connection check)

#### Integration & Polish

- [ ] T052 [US1] Add success/error toast notifications for upload in `frontend/src/app/upload/page.tsx`
- [ ] T053 [US1] Add loading spinner during blockchain transaction confirmation in upload flow
- [ ] T054 [US1] Add document download/view functionality to document-card component (decrypt on client-side)
- [ ] T055 [US1] Test complete upload → dashboard display flow manually with real MetaMask wallet on Sepolia

**Checkpoint**: At this point, User Story 1 should be fully functional - users can upload documents, see them on dashboard, and view/download them

---

## Phase 4: User Story 2 - Respond to Verification Requests (Priority: P2)

**Goal**: Users can approve or deny verification requests from Verifiers, generating privacy-preserving proofs

**Independent Test**:

1. Create a test verification request via API (simulating a Verifier)
2. Log in as user and navigate to verifications page
3. See pending request on dashboard
4. Approve request → verify proof is generated
5. Create another request and deny it → verify no information disclosed
6. Check blockchain events for approval/denial records

### Implementation for User Story 2

#### Backend - Verification Service

- [ ] T056 [P] [US2] Create verification service in `backend/src/services/verification.py` (generate_mock_proof function, create_verification_request, list_verification_requests, approve_request, deny_request functions)

#### Backend - Verification API Endpoints

- [ ] T057 [US2] Implement create verification request endpoint POST /api/verifications/request in `backend/src/api/verification.py` (validate verifier and user addresses, create pending request, return requestId)
- [ ] T058 [US2] Implement list verification requests endpoint GET /api/verifications/{userAddress} in `backend/src/api/verification.py` (fetch requests, support status filter query param)
- [ ] T059 [US2] Implement approve verification endpoint POST /api/verifications/approve in `backend/src/api/verification.py` (validate request and document IDs, call generate_mock_proof, return VerificationProof, update request status to approved)
- [ ] T060 [US2] Implement deny verification endpoint POST /api/verifications/deny in `backend/src/api/verification.py` (update request status to denied, return confirmation message)
- [ ] T061 [US2] Register verification routes in `backend/src/main.py` (mount verifications router with /api prefix)

#### Frontend - Verification Request Display

- [ ] T062 [P] [US2] Create verification request item component in `frontend/src/components/verification-request-item.tsx` (displays verifier address, claim type, document type needed, request timestamp, approve/deny buttons)
- [ ] T063 [US2] Create verifications hook in `frontend/src/hooks/use-verifications.ts` (fetch verification requests from API, approve/deny mutations with React Query)
- [ ] T064 [US2] Create verifications page in `frontend/src/app/verifications/page.tsx` (list of pending/approved/denied requests using verification-request-item, tab filters, wallet connection check)

#### Frontend - Approval/Denial Actions

- [ ] T065 [US2] Add approve verification contract hook in `frontend/src/hooks/use-contract.ts` (useApproveVerification hook calling recordVerification on SafePassVault with proof data)
- [ ] T066 [US2] Add deny verification contract hook in `frontend/src/hooks/use-contract.ts` (useDenyVerification hook calling recordDenial on SafePassVault)
- [ ] T067 [US2] Implement approve flow in verification-request-item component (user selects document, calls API approve endpoint, registers proof on blockchain, shows success toast)
- [ ] T068 [US2] Implement deny flow in verification-request-item component (calls API deny endpoint, registers denial on blockchain, shows confirmation toast)

#### Integration & Polish

- [ ] T069 [US2] Add pending requests count badge to dashboard navigation
- [ ] T070 [US2] Add verification request notification on dashboard landing
- [ ] T071 [US2] Add loading states for approve/deny blockchain transactions
- [ ] T072 [US2] Add error handling for missing documents (show "upload required" message)
- [ ] T073 [US2] Test complete verification request flow manually: request → display → approve → blockchain → proof generation

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently - users can store documents AND respond to verification requests

---

## Phase 5: User Story 3 - Manage Emergency Access (Priority: P3)

**Goal**: Users can pre-authorize specific Verifiers for time-limited emergency access to designated documents

**Independent Test**:

1. Log in and navigate to emergency access page
2. Select a document and configure emergency access (authorized verifier address, time limit)
3. Grant emergency access → verify grant recorded on blockchain
4. Simulate emergency access request from authorized verifier via API
5. Verify verifier can access document without real-time approval
6. Wait for time limit expiration or manually revoke → verify access removed
7. Check blockchain for grant/revocation events

### Implementation for User Story 3

#### Backend - Emergency Access Service

- [ ] T074 [P] [US3] Create emergency access service in `backend/src/services/emergency.py` (grant_emergency_access, list_emergency_grants, revoke_emergency_access, activate_emergency_access functions with time limit validation)

#### Backend - Emergency Access API Endpoints

- [ ] T075 [US3] Implement grant emergency access endpoint POST /api/emergency/grant in `backend/src/api/emergency.py` (validate addresses and document ID, store grant with timeLimit, return EmergencyAccessGrant)
- [ ] T076 [US3] Implement list emergency access endpoint GET /api/emergency/{userAddress} in `backend/src/api/emergency.py` (fetch grants, support status filter query param)
- [ ] T077 [US3] Implement revoke emergency access endpoint POST /api/emergency/revoke in `backend/src/api/emergency.py` (update grant status to revoked, return confirmation)
- [ ] T078 [US3] Register emergency access routes in `backend/src/main.py` (mount emergency router with /api prefix)

#### Frontend - Emergency Access Configuration

- [ ] T079 [P] [US3] Create emergency access form component in `frontend/src/components/emergency-access-form.tsx` (document selector, verifier address input, time limit selector with presets: 24h, 7d, 30d, grant button)
- [ ] T080 [P] [US3] Create emergency access grant list component in `frontend/src/components/emergency-grant-list.tsx` (displays active/expired/revoked grants, shows verifier, document, time remaining, revoke button)
- [ ] T081 [US3] Create emergency access hook in `frontend/src/hooks/use-emergency-access.ts` (fetch emergency grants from API, grant/revoke mutations with React Query)
- [ ] T082 [US3] Create emergency access page in `frontend/src/app/emergency/page.tsx` (emergency-access-form for new grants, emergency-grant-list for existing grants, wallet connection check)

#### Frontend - Grant/Revoke Actions

- [ ] T083 [US3] Add grant emergency access contract hook in `frontend/src/hooks/use-contract.ts` (useGrantEmergencyAccess hook calling grantEmergencyAccess on SafePassVault with verifier, documentHash, timeLimit)
- [ ] T084 [US3] Add revoke emergency access contract hook in `frontend/src/hooks/use-contract.ts` (useRevokeEmergencyAccess hook calling revokeEmergencyAccess on SafePassVault with grantId)
- [ ] T085 [US3] Implement grant flow in emergency-access-form (validate inputs, call API grant endpoint, register grant on blockchain, show success toast)
- [ ] T086 [US3] Implement revoke flow in emergency-grant-list (call API revoke endpoint, register revocation on blockchain, show confirmation toast)

#### Integration & Polish

- [ ] T087 [US3] Add emergency access indicator to document cards on dashboard (badge showing "Emergency Enabled")
- [ ] T088 [US3] Update document sharingStatus logic to include emergency_enabled state
- [ ] T089 [US3] Add time remaining countdown display for active emergency grants
- [ ] T090 [US3] Add expired grant cleanup notification on emergency page
- [ ] T091 [US3] Test complete emergency access flow manually: grant → blockchain → simulated activation → revoke → blockchain

**Checkpoint**: User Stories 1, 2, AND 3 should all work independently - users can store documents, respond to verifications, and manage emergency access

---

## Phase 6: User Story 4 - View Complete Audit History (Priority: P3)

**Goal**: Users can view a complete, tamper-proof audit log of all actions affecting their vault

**Independent Test**:

1. Perform various actions: upload document, approve verification, grant emergency access
2. Navigate to audit log page
3. Verify all actions appear in chronological order with correct details
4. Test filter functionality (by date range, action type)
5. Verify blockchain event details match (transaction hash, block number)
6. Check that no entries can be modified or deleted

### Implementation for User Story 4

#### Backend - Audit Log Service

- [ ] T092 [P] [US4] Create audit log service in `backend/src/services/audit.py` (fetch_audit_logs function querying blockchain events via web3.py, parse SafePassVault events, format as AuditLogEntry objects)

#### Backend - Audit Log API Endpoints

- [ ] T093 [US4] Implement audit log endpoint GET /api/audit/{userAddress} in `backend/src/api/audit.py` (query blockchain events, support filters: eventType, fromBlock, toBlock, return sorted array of AuditLogEntry)
- [ ] T094 [US4] Register audit routes in `backend/src/main.py` (mount audit router with /api prefix)

#### Frontend - Audit Log Display

- [ ] T095 [P] [US4] Create audit log table component in `frontend/src/components/audit-log-table.tsx` (displays timestamp, event type, actor, document hash, transaction hash with block explorer link, expandable details)
- [ ] T096 [P] [US4] Create audit log filters component in `frontend/src/components/audit-log-filters.tsx` (date range picker, event type multi-select, apply/reset buttons)
- [ ] T097 [US4] Create audit log hook in `frontend/src/hooks/use-audit-log.ts` (fetch audit logs from API with filters, cache with React Query)
- [ ] T098 [US4] Create audit log page in `frontend/src/app/audit/page.tsx` (audit-log-filters, audit-log-table, pagination, export to CSV button, wallet connection check)

#### Integration & Polish

- [ ] T099 [US4] Add "View Audit Log" link to dashboard navigation
- [ ] T100 [US4] Add audit log entry count badge to navigation
- [ ] T101 [US4] Implement real-time audit log updates using React Query refetch intervals
- [ ] T102 [US4] Add Sepolia block explorer links to transaction hashes (etherscan.io/sepolia)
- [ ] T103 [US4] Add event details expansion for complex events (show all fields)
- [ ] T104 [US4] Test complete audit log flow manually: perform various actions → verify all appear in audit log → test filters → verify blockchain integrity

**Checkpoint**: All user stories (US1, US2, US3, US4) should now be independently functional and complete

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories, final quality enhancements

- [ ] T105 [P] Add responsive mobile styles to all components (ensure touch-friendly buttons, readable text on small screens)
- [ ] T106 [P] Add dark mode support using Tailwind dark: classes (optional enhancement)
- [ ] T107 [P] Optimize bundle size: lazy load routes, code split heavy components
- [ ] T108 [P] Add meta tags and OpenGraph images to all pages for sharing
- [ ] T109 Add global error boundary in `frontend/src/app/layout.tsx` (catch and display errors gracefully)
- [ ] T110 Add 404 page in `frontend/src/app/not-found.tsx`
- [ ] T111 Add health check endpoint GET /health in `backend/src/main.py` (return API status and version)
- [ ] T112 Create comprehensive README in repository root with architecture diagram, setup instructions, demo credentials
- [ ] T113 Add API documentation using FastAPI's automatic OpenAPI docs at /docs
- [ ] T114 Add contract documentation comments to SafePassVault.sol (NatSpec format)
- [ ] T115 Verify all environment variables are documented in .env.example files
- [ ] T116 Add rate limiting to backend API endpoints (prevent abuse)
- [ ] T117 Add input sanitization and validation to all API endpoints
- [ ] T118 Review and fix all ESLint warnings in frontend code
- [ ] T119 Review and fix all Flake8/Black warnings in backend code
- [ ] T120 Validate quickstart.md instructions by following them on a fresh machine
- [ ] T121 Create demo video showing complete user journey (upload → verification → emergency → audit)
- [ ] T122 Test complete application on mobile devices (iOS Safari, Android Chrome)
- [ ] T123 Performance audit: check API response times (<200ms non-blockchain), frontend bundle size, page load times
- [ ] T124 Security review: validate Ethereum addresses, check CORS configuration, review file upload limits, ensure no private keys in code

**Checkpoint**: Application is production-ready for hackathon demo

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Story 1 (Phase 3)**: Depends on Foundational phase - No dependencies on other stories
- **User Story 2 (Phase 4)**: Depends on Foundational phase - No dependencies on other stories (can run in parallel with US1)
- **User Story 3 (Phase 5)**: Depends on Foundational phase - No dependencies on other stories (can run in parallel with US1, US2)
- **User Story 4 (Phase 6)**: Depends on Foundational phase - No dependencies on other stories (can run in parallel with US1, US2, US3)
- **Polish (Phase 7)**: Depends on desired user stories being complete

### User Story Dependencies

- **User Story 1 (P1)**: ✅ Can start after Foundational (Phase 2) - Independently testable
- **User Story 2 (P2)**: ✅ Can start after Foundational (Phase 2) - Independently testable (references US1 documents but doesn't require US1 completion)
- **User Story 3 (P3)**: ✅ Can start after Foundational (Phase 2) - Independently testable (references US1 documents but doesn't require US1 completion)
- **User Story 4 (P3)**: ✅ Can start after Foundational (Phase 2) - Independently testable (displays events from all stories but works independently)

### Within Each User Story

- Backend services before API endpoints
- API endpoints before frontend hooks/components
- Core components before integration polish
- Story complete before moving to next priority

### Parallel Opportunities

**Phase 1 (Setup)**: Tasks T002-T010 can all run in parallel (different toolchains)

**Phase 2 (Foundational)**:

- T016-T019 can run in parallel (different config files)
- T020-T023 must be sequential (deploy depends on contract code)
- T024-T029 can run in parallel (different TypeScript type files)
- T030-T033 can run in parallel (different Python model files)
- T034-T037 must follow T024-T029 (depend on types)

**Phase 3 (User Story 1)**:

- T038-T039 can run in parallel (different service files)
- T045-T046 can run in parallel (different files)
- T049-T050 can run in parallel (different files)

**Phase 4 (User Story 2)**:

- T062-T063 can run in parallel (different files)
- T065-T066 can run in parallel (different hooks)

**Phase 5 (User Story 3)**:

- T079-T081 can run in parallel (different component files)
- T083-T084 can run in parallel (different hooks)

**Phase 6 (User Story 4)**:

- T095-T097 can run in parallel (different component files)

**Phase 7 (Polish)**:

- T105-T108 can run in parallel (different concerns)
- T112-T115 can run in parallel (different documentation)

---

## Parallel Example: User Story 1

```bash
# After foundational phase completes, launch User Story 1 tasks in parallel:

# Backend (parallel team member 1):
Task T038: "Create storage service in backend/src/services/storage.py"
Task T039: "Create blockchain service in backend/src/services/blockchain.py"

# Frontend components (parallel team member 2):
Task T045: "Create encryption utility in frontend/src/lib/encryption.ts"
Task T046: "Create upload form component in frontend/src/components/upload-form.tsx"

# Frontend display (parallel team member 3):
Task T049: "Create document card component in frontend/src/components/document-card.tsx"
Task T050: "Create documents hook in frontend/src/hooks/use-documents.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only - Fastest Path to Demo)

1. Complete Phase 1: Setup (T001-T015)
2. Complete Phase 2: Foundational (T016-T037) ⚠️ CRITICAL - blocks all stories
3. Complete Phase 3: User Story 1 (T038-T055)
4. **STOP and VALIDATE**: Test upload → dashboard display → download flow
5. Deploy/demo if ready → **Working document vault!**

**Time Estimate**: 2-3 days for experienced team

### Incremental Delivery (Recommended for Hackathon)

1. **Day 1-2**: Setup + Foundational → Foundation ready
2. **Day 2-3**: Add User Story 1 → Test independently → **Deploy/Demo MVP** (secure document storage)
3. **Day 3-4**: Add User Story 2 → Test independently → **Deploy/Demo v2** (+ verification requests)
4. **Day 4-5**: Add User Story 3 OR 4 → Test independently → **Deploy/Demo v3** (+ emergency OR audit)
5. **Day 5-6**: Add remaining story + Polish → **Final Demo** (complete feature set)

Each story adds value without breaking previous stories!

### Parallel Team Strategy (3+ Developers)

With multiple developers:

1. **Together**: Complete Setup (Phase 1) - 4-6 hours
2. **Together**: Complete Foundational (Phase 2) - 1-2 days (critical path)
3. **Once Foundational is done** (stories can proceed in parallel):
   - **Developer A**: User Story 1 (document storage) - 1-2 days
   - **Developer B**: User Story 2 (verifications) - 1-2 days
   - **Developer C**: User Story 4 (audit log) - 1 day
4. **After US1, US2, US4 complete**:
   - **Developer A + B**: User Story 3 (emergency access) - 1 day
5. **All together**: Polish (Phase 7) - 1 day

**Time Estimate**: 4-5 days with 3 developers working in parallel

### Priority Order (If Time Constrained)

**Must Have (Demo Blocking)**:

- User Story 1: Core functionality - without this, there's no product

**Should Have (Strong Demo)**:

- User Story 2: Key differentiator - privacy-preserving verification

**Could Have (Enhanced Demo)**:

- User Story 4: Transparency/trust - shows blockchain audit trail
- User Story 3: Life-critical feature - impressive but complex

**Nice to Have (Polish)**:

- Phase 7 tasks: Quality improvements

---

## Notes

- **[P] tasks** = Different files, no dependencies, can be parallelized
- **[Story] label** = Maps task to specific user story for traceability
- Each user story should be **independently completable and testable**
- **Contract deployment (T022)** is critical path - must complete before any blockchain interactions
- **Manual testing** is required for each user story at checkpoints (no automated tests per spec)
- Commit after each task or logical group for easy rollback
- Stop at any checkpoint to validate story independently before proceeding
- **Tests are excluded** per template guidelines (not explicitly requested in spec)
- Avoid: vague tasks, same file conflicts, cross-story dependencies that break independence

---

## Summary Statistics

- **Total Tasks**: 124
- **Setup Tasks**: 15 (Phase 1)
- **Foundational Tasks**: 22 (Phase 2) - CRITICAL PATH
- **User Story 1 Tasks**: 18 (Phase 3) - MVP
- **User Story 2 Tasks**: 18 (Phase 4)
- **User Story 3 Tasks**: 18 (Phase 5)
- **User Story 4 Tasks**: 13 (Phase 6)
- **Polish Tasks**: 20 (Phase 7)

- **Parallel Opportunities**: ~45 tasks marked [P] can run in parallel within their phase
- **Independent Stories**: All 4 user stories are independently testable after Foundational phase
- **Suggested MVP Scope**: Phases 1-3 only (T001-T055) = 55 tasks for working demo

**Estimated Completion Time**:

- MVP (US1 only): 2-3 days (single developer) or 1-2 days (parallel team)
- Full Feature (US1-4): 5-7 days (single developer) or 3-4 days (parallel team)
- With Polish: 6-8 days (single developer) or 4-5 days (parallel team)
