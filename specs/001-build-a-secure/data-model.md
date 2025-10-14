# Phase 1: Data Model

**Feature**: Secure Digital Vault for Identity Documents  
**Date**: October 13, 2025  
**Status**: Complete

## Overview

This document defines all data entities, their fields, relationships, and validation rules for SafePass. Entities are defined in three layers: **Frontend (TypeScript)**, **Backend (Python/Pydantic)**, and **Blockchain (Solidity)**.

---

## Entity Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                           USER (Wallet)                              │
│  - address: string (0x...)                                          │
│  - documents: Document[]                                             │
│  - verificationRequests: VerificationRequest[]                      │
│  - emergencyAccessGrants: EmergencyAccessGrant[]                    │
└────────────┬────────────────────────────────────────────────────────┘
             │
             │ owns
             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          DOCUMENT                                    │
│  - id: string (UUID)                                                │
│  - name: string                                                      │
│  - type: DocumentType                                               │
│  - hash: bytes32 (SHA-256)                                          │
│  - encryptedData: ArrayBuffer (client-side only)                    │
│  - uploadTimestamp: number (Unix)                                   │
│  - sharingStatus: SharingStatus                                     │
│  - owner: address                                                    │
└────────────┬────────────────────────────────────────────────────────┘
             │
             │ referenced by
             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    VERIFICATION REQUEST                              │
│  - id: string (UUID)                                                │
│  - verifierAddress: address                                         │
│  - userAddress: address                                             │
│  - claim: string (e.g., "over_18")                                  │
│  - documentType: DocumentType                                       │
│  - requestTimestamp: number (Unix)                                  │
│  - status: RequestStatus                                            │
│  - documentId: string (optional, filled on approval)                │
└────────────┬────────────────────────────────────────────────────────┘
             │
             │ generates (on approval)
             ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    VERIFICATION PROOF                                │
│  - id: string (UUID)                                                │
│  - requestId: string                                                │
│  - claim: string                                                     │
│  - result: boolean (true = claim verified)                          │
│  - proofData: string (hex-encoded mock proof)                       │
│  - proofType: "zk-snark-mock"                                       │
│  - timestamp: number (Unix)                                         │
│  - expiresAt: number (Unix, optional)                               │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                   EMERGENCY ACCESS GRANT                             │
│  - id: string (UUID)                                                │
│  - userAddress: address                                             │
│  - verifierAddress: address                                         │
│  - documentId: string                                               │
│  - documentHash: bytes32                                            │
│  - timeLimit: number (seconds)                                      │
│  - grantedAt: number (Unix)                                         │
│  - expiresAt: number (Unix)                                         │
│  - status: GrantStatus                                              │
└─────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────┐
│                      AUDIT LOG ENTRY                                 │
│  - id: string (txHash + logIndex)                                   │
│  - eventType: AuditEventType                                        │
│  - userAddress: address                                             │
│  - actorAddress: address (user or verifier)                         │
│  - documentHash: bytes32 (optional)                                 │
│  - timestamp: number (Unix, from block)                             │
│  - blockNumber: number                                              │
│  - transactionHash: string                                          │
│  - details: object (event-specific data)                            │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 1. User Entity

**Description**: Represents a vault owner identified by their Ethereum wallet address.

**Layer**: Client-side (derived from MetaMask)

### Fields

| Field                   | Type                     | Required | Description                    | Validation                         |
| ----------------------- | ------------------------ | -------- | ------------------------------ | ---------------------------------- |
| `address`               | `string`                 | Yes      | Ethereum address (0x...)       | Must match `/^0x[a-fA-F0-9]{40}$/` |
| `documents`             | `Document[]`             | No       | List of owned documents        | Fetched from backend API           |
| `verificationRequests`  | `VerificationRequest[]`  | No       | Pending verification requests  | Fetched from backend API           |
| `emergencyAccessGrants` | `EmergencyAccessGrant[]` | No       | Active emergency access grants | Fetched from blockchain            |

### TypeScript Type

```typescript
// frontend/src/types/user.ts
export type User = {
  address: `0x${string}`; // viem's Address type
  documents?: Document[];
  verificationRequests?: VerificationRequest[];
  emergencyAccessGrants?: EmergencyAccessGrant[];
};
```

### Relationships

- **Has Many**: Documents (1 user → N documents)
- **Has Many**: VerificationRequests (1 user → N requests)
- **Has Many**: EmergencyAccessGrants (1 user → N grants)

---

## 2. Document Entity

**Description**: Represents an encrypted identity document stored in the vault.

**Layers**:

- **Frontend**: Full entity with encrypted data
- **Backend**: Metadata only (no encryption keys)
- **Blockchain**: Hash and ownership only

### Fields

| Field             | Type            | Required | Description                               | Validation                    |
| ----------------- | --------------- | -------- | ----------------------------------------- | ----------------------------- |
| `id`              | `string`        | Yes      | Unique identifier (UUID v4)               | Generated on upload           |
| `name`            | `string`        | Yes      | User-provided document name               | 1-100 chars, no special chars |
| `type`            | `DocumentType`  | Yes      | Document category                         | Must be from enum             |
| `hash`            | `string`        | Yes      | SHA-256 hash of original file             | 64-char hex (0x...)           |
| `encryptedData`   | `ArrayBuffer`   | No       | Encrypted file content (client-side only) | Max 25MB                      |
| `uploadTimestamp` | `number`        | Yes      | Unix timestamp of upload                  | Auto-generated                |
| `sharingStatus`   | `SharingStatus` | Yes      | Current sharing state                     | Derived from verifications    |
| `owner`           | `string`        | Yes      | Owner's Ethereum address                  | Must match user address       |
| `filePath`        | `string`        | No       | Backend storage path (backend only)       | Internal use only             |

### Enums

```typescript
// frontend/src/types/document.ts
export enum DocumentType {
  PASSPORT = "passport",
  DRIVERS_LICENSE = "drivers_license",
  BIRTH_CERTIFICATE = "birth_certificate",
  MEDICAL_RECORD = "medical_record",
  INSURANCE_CARD = "insurance_card",
  OTHER = "other",
}

export enum SharingStatus {
  NOT_SHARED = "not_shared",
  SHARED = "shared", // Shared with N verifiers
  EMERGENCY_ENABLED = "emergency_enabled",
}
```

### TypeScript Type

```typescript
export type Document = {
  id: string;
  name: string;
  type: DocumentType;
  hash: `0x${string}`;
  encryptedData?: ArrayBuffer; // Only present client-side before upload
  uploadTimestamp: number;
  sharingStatus: SharingStatus;
  owner: `0x${string}`;
};
```

### Python/Pydantic Model

```python
# backend/src/models/document.py
from pydantic import BaseModel, Field, validator
from enum import Enum
from typing import Optional

class DocumentType(str, Enum):
    PASSPORT = "passport"
    DRIVERS_LICENSE = "drivers_license"
    BIRTH_CERTIFICATE = "birth_certificate"
    MEDICAL_RECORD = "medical_record"
    INSURANCE_CARD = "insurance_card"
    OTHER = "other"

class SharingStatus(str, Enum):
    NOT_SHARED = "not_shared"
    SHARED = "shared"
    EMERGENCY_ENABLED = "emergency_enabled"

class Document(BaseModel):
    id: str
    name: str = Field(min_length=1, max_length=100)
    type: DocumentType
    hash: str = Field(regex=r"^0x[a-fA-F0-9]{64}$")
    uploadTimestamp: int
    sharingStatus: SharingStatus
    owner: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    filePath: Optional[str] = None  # Internal backend use

    @validator('name')
    def validate_name(cls, v):
        # Remove special chars that could cause filesystem issues
        if any(char in v for char in ['/', '\\', '<', '>', ':', '"', '|', '?', '*']):
            raise ValueError('Document name contains invalid characters')
        return v
```

### Solidity Mapping

```solidity
// contracts/src/SafePassVault.sol
// Documents stored as: user address => document hash => exists
mapping(address => mapping(bytes32 => bool)) public documents;

// Event emitted on registration
event DocumentRegistered(
    address indexed user,
    bytes32 indexed docHash,
    uint256 timestamp
);
```

### Validation Rules

1. **Name**: 1-100 characters, no filesystem special chars (`/ \ < > : " | ? *`)
2. **Type**: Must be valid DocumentType enum value
3. **Hash**: Must be 32-byte hex string (SHA-256)
4. **File Size**: Max 25MB (enforced at upload)
5. **Ownership**: Only owner can access/share document

### State Transitions

```
[Upload] → NOT_SHARED
NOT_SHARED → SHARED (on first verification approval)
SHARED → SHARED (on additional verifications)
NOT_SHARED → EMERGENCY_ENABLED (on emergency access grant)
EMERGENCY_ENABLED → SHARED (can still have normal verifications)
* → [Deleted] (permanent deletion)
```

---

## 3. VerificationRequest Entity

**Description**: Represents a Verifier's request for proof of a claim about a user's document.

**Layers**:

- **Frontend**: Full entity for UI display
- **Backend**: Persisted in-memory or simple JSON file (no DB for hackathon)
- **Blockchain**: Event emitted on request submission

### Fields

| Field              | Type            | Required | Description                       | Validation                     |
| ------------------ | --------------- | -------- | --------------------------------- | ------------------------------ |
| `id`               | `string`        | Yes      | Unique identifier (UUID v4)       | Generated on request           |
| `verifierAddress`  | `string`        | Yes      | Verifier's Ethereum address       | Must be valid address          |
| `userAddress`      | `string`        | Yes      | User's Ethereum address           | Must be valid address          |
| `claim`            | `string`        | Yes      | Claim to verify (e.g., "over_18") | Must be from predefined claims |
| `documentType`     | `DocumentType`  | Yes      | Required document type            | Must be valid DocumentType     |
| `requestTimestamp` | `number`        | Yes      | Unix timestamp of request         | Auto-generated                 |
| `status`           | `RequestStatus` | Yes      | Current request status            | Starts as PENDING              |
| `documentId`       | `string`        | No       | Document used for verification    | Filled on approval             |

### Enums

```typescript
// frontend/src/types/verification.ts
export enum ClaimType {
  OVER_18 = "over_18",
  OVER_21 = "over_21",
  VALID_LICENSE = "valid_license",
  IDENTITY_VERIFIED = "identity_verified",
  US_CITIZEN = "us_citizen",
}

export enum RequestStatus {
  PENDING = "pending",
  APPROVED = "approved",
  DENIED = "denied",
  EXPIRED = "expired",
}
```

### TypeScript Type

```typescript
export type VerificationRequest = {
  id: string;
  verifierAddress: `0x${string}`;
  userAddress: `0x${string}`;
  claim: ClaimType;
  documentType: DocumentType;
  requestTimestamp: number;
  status: RequestStatus;
  documentId?: string; // Set when approved
};
```

### Python/Pydantic Model

```python
# backend/src/models/verification.py
from pydantic import BaseModel, Field
from enum import Enum
from typing import Optional

class ClaimType(str, Enum):
    OVER_18 = "over_18"
    OVER_21 = "over_21"
    VALID_LICENSE = "valid_license"
    IDENTITY_VERIFIED = "identity_verified"
    US_CITIZEN = "us_citizen"

class RequestStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    DENIED = "denied"
    EXPIRED = "expired"

class VerificationRequest(BaseModel):
    id: str
    verifierAddress: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    userAddress: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    claim: ClaimType
    documentType: DocumentType  # Imported from document.py
    requestTimestamp: int
    status: RequestStatus
    documentId: Optional[str] = None
```

### Solidity Event

```solidity
event VerificationRequested(
    address indexed verifier,
    address indexed user,
    string claim,
    uint256 timestamp
);
```

### Validation Rules

1. **Verifier Address**: Must be valid Ethereum address, cannot be same as user
2. **Claim**: Must be from predefined ClaimType enum
3. **Document Type**: Must match claim requirements (e.g., "over_18" requires passport or birth certificate)
4. **Status**: Can only transition PENDING → APPROVED/DENIED (no reversals)

### State Transitions

```
[Submit Request] → PENDING
PENDING → APPROVED (user approves + generates proof)
PENDING → DENIED (user denies)
PENDING → EXPIRED (if 30 days pass without response)
```

---

## 4. VerificationProof Entity

**Description**: Cryptographic proof (mocked) generated when a user approves a verification request.

**Layers**:

- **Frontend**: Displayed to user after approval
- **Backend**: Generated by mock ZK proof service
- **Blockchain**: Hash stored on-chain via event

### Fields

| Field       | Type      | Required | Description                     | Validation                   |
| ----------- | --------- | -------- | ------------------------------- | ---------------------------- |
| `id`        | `string`  | Yes      | Unique identifier (UUID v4)     | Generated on proof creation  |
| `requestId` | `string`  | Yes      | Associated verification request | Must reference valid request |
| `claim`     | `string`  | Yes      | Claim being proven              | Copied from request          |
| `result`    | `boolean` | Yes      | Claim verification result       | True = claim verified        |
| `proofData` | `string`  | Yes      | Mock proof hex string           | 64+ char hex                 |
| `proofType` | `string`  | Yes      | Proof algorithm (mock)          | Always "zk-snark-mock"       |
| `timestamp` | `number`  | Yes      | Unix timestamp of generation    | Auto-generated               |
| `expiresAt` | `number`  | No       | Proof expiration time           | Optional (30 days default)   |

### TypeScript Type

```typescript
// frontend/src/types/verification.ts
export type VerificationProof = {
  id: string;
  requestId: string;
  claim: ClaimType;
  result: boolean;
  proofData: `0x${string}`;
  proofType: "zk-snark-mock";
  timestamp: number;
  expiresAt?: number;
};
```

### Python/Pydantic Model

```python
# backend/src/models/verification.py
class VerificationProof(BaseModel):
    id: str
    requestId: str
    claim: ClaimType
    result: bool
    proofData: str = Field(regex=r"^0x[a-fA-F0-9]+$")
    proofType: str = "zk-snark-mock"
    timestamp: int
    expiresAt: Optional[int] = None
```

### Solidity Event

```solidity
event VerificationApproved(
    address indexed user,
    address indexed verifier,
    bytes32 proofHash,
    uint256 timestamp
);
```

### Validation Rules

1. **Request ID**: Must reference existing PENDING verification request
2. **Result**: Can only be `true` (false would be a denial, not a proof)
3. **Proof Data**: Must be valid hex string (in production, would be cryptographic proof)
4. **Expiration**: Defaults to 30 days from generation

---

## 5. EmergencyAccessGrant Entity

**Description**: Pre-authorization for a Verifier to access a document during emergencies without real-time user approval.

**Layers**:

- **Frontend**: Configuration UI
- **Backend**: Metadata storage
- **Blockchain**: Stored on-chain for tamper-proof record

### Fields

| Field             | Type          | Required | Description                 | Validation               |
| ----------------- | ------------- | -------- | --------------------------- | ------------------------ |
| `id`              | `string`      | Yes      | Unique identifier (UUID v4) | Generated on grant       |
| `userAddress`     | `string`      | Yes      | User granting access        | Must be owner            |
| `verifierAddress` | `string`      | Yes      | Authorized verifier         | Must be valid address    |
| `documentId`      | `string`      | Yes      | Document ID (backend)       | Must be owned by user    |
| `documentHash`    | `string`      | Yes      | Document hash (blockchain)  | 32-byte hex              |
| `timeLimit`       | `number`      | Yes      | Access duration (seconds)   | 3600 to 2592000 (1h-30d) |
| `grantedAt`       | `number`      | Yes      | Unix timestamp of grant     | Auto-generated           |
| `expiresAt`       | `number`      | Yes      | Calculated expiration       | grantedAt + timeLimit    |
| `status`          | `GrantStatus` | Yes      | Current grant status        | Starts as ACTIVE         |

### Enums

```typescript
// frontend/src/types/emergency.ts
export enum GrantStatus {
  ACTIVE = "active",
  EXPIRED = "expired",
  REVOKED = "revoked",
  ACTIVATED = "activated", // Verifier has used the grant
}
```

### TypeScript Type

```typescript
export type EmergencyAccessGrant = {
  id: string;
  userAddress: `0x${string}`;
  verifierAddress: `0x${string}`;
  documentId: string;
  documentHash: `0x${string}`;
  timeLimit: number;
  grantedAt: number;
  expiresAt: number;
  status: GrantStatus;
};
```

### Python/Pydantic Model

```python
# backend/src/models/emergency.py
from pydantic import BaseModel, Field, validator
from enum import Enum

class GrantStatus(str, Enum):
    ACTIVE = "active"
    EXPIRED = "expired"
    REVOKED = "revoked"
    ACTIVATED = "activated"

class EmergencyAccessGrant(BaseModel):
    id: str
    userAddress: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    verifierAddress: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    documentId: str
    documentHash: str = Field(regex=r"^0x[a-fA-F0-9]{64}$")
    timeLimit: int = Field(ge=3600, le=2592000)  # 1 hour to 30 days
    grantedAt: int
    expiresAt: int
    status: GrantStatus

    @validator('expiresAt')
    def validate_expiry(cls, v, values):
        if 'grantedAt' in values and 'timeLimit' in values:
            expected = values['grantedAt'] + values['timeLimit']
            if v != expected:
                raise ValueError('expiresAt must equal grantedAt + timeLimit')
        return v
```

### Solidity Mapping

```solidity
// user => verifier => document hash => expiry timestamp
mapping(address => mapping(address => mapping(bytes32 => uint256))) public emergencyAccess;

event EmergencyAccessGranted(
    address indexed user,
    address indexed verifier,
    bytes32 indexed docHash,
    uint256 expiresAt,
    uint256 timestamp
);

event EmergencyAccessRevoked(
    address indexed user,
    address indexed verifier,
    bytes32 indexed docHash,
    uint256 timestamp
);
```

### Validation Rules

1. **Time Limit**: Between 1 hour (3600s) and 30 days (2592000s)
2. **Document Ownership**: User must own the document being granted
3. **Verifier**: Cannot be the same as user address
4. **Status**: ACTIVE → ACTIVATED (on use) or REVOKED (manual) or EXPIRED (time-based)

### State Transitions

```
[Grant Access] → ACTIVE
ACTIVE → ACTIVATED (verifier accesses document)
ACTIVE → EXPIRED (expiresAt timestamp passed)
ACTIVE → REVOKED (user manually revokes)
REVOKED/EXPIRED → [Cannot reactivate, must create new grant]
```

---

## 6. AuditLogEntry Entity

**Description**: Immutable record of all vault actions, sourced from blockchain events.

**Layers**:

- **Frontend**: Read-only display
- **Backend**: Fetches from blockchain RPC
- **Blockchain**: Emitted as events (primary source of truth)

### Fields

| Field             | Type             | Required | Description                           | Validation                |
| ----------------- | ---------------- | -------- | ------------------------------------- | ------------------------- |
| `id`              | `string`         | Yes      | Unique identifier (txHash + logIndex) | Derived from blockchain   |
| `eventType`       | `AuditEventType` | Yes      | Type of action                        | Must be valid event type  |
| `userAddress`     | `string`         | Yes      | Vault owner address                   | From event `indexed user` |
| `actorAddress`    | `string`         | Yes      | Who performed the action              | User or verifier          |
| `documentHash`    | `string`         | No       | Document hash (if applicable)         | 32-byte hex or null       |
| `timestamp`       | `number`         | Yes      | Unix timestamp from block             | From block.timestamp      |
| `blockNumber`     | `number`         | Yes      | Ethereum block number                 | From event log            |
| `transactionHash` | `string`         | Yes      | Transaction hash                      | From event log            |
| `details`         | `object`         | No       | Event-specific data                   | JSON object               |

### Enums

```typescript
// frontend/src/types/audit.ts
export enum AuditEventType {
  DOCUMENT_REGISTERED = "document_registered",
  DOCUMENT_DELETED = "document_deleted",
  VERIFICATION_REQUESTED = "verification_requested",
  VERIFICATION_APPROVED = "verification_approved",
  VERIFICATION_DENIED = "verification_denied",
  EMERGENCY_ACCESS_GRANTED = "emergency_access_granted",
  EMERGENCY_ACCESS_REVOKED = "emergency_access_revoked",
  EMERGENCY_ACCESS_ACTIVATED = "emergency_access_activated",
}
```

### TypeScript Type

```typescript
export type AuditLogEntry = {
  id: string; // `${txHash}-${logIndex}`
  eventType: AuditEventType;
  userAddress: `0x${string}`;
  actorAddress: `0x${string}`; // Same as user for uploads, different for verifier actions
  documentHash?: `0x${string}`;
  timestamp: number;
  blockNumber: number;
  transactionHash: `0x${string}`;
  details?: Record<string, any>;
};
```

### Python/Pydantic Model

```python
# backend/src/models/audit.py
from pydantic import BaseModel, Field
from enum import Enum
from typing import Optional, Dict, Any

class AuditEventType(str, Enum):
    DOCUMENT_REGISTERED = "document_registered"
    DOCUMENT_DELETED = "document_deleted"
    VERIFICATION_REQUESTED = "verification_requested"
    VERIFICATION_APPROVED = "verification_approved"
    VERIFICATION_DENIED = "verification_denied"
    EMERGENCY_ACCESS_GRANTED = "emergency_access_granted"
    EMERGENCY_ACCESS_REVOKED = "emergency_access_revoked"
    EMERGENCY_ACCESS_ACTIVATED = "emergency_access_activated"

class AuditLogEntry(BaseModel):
    id: str
    eventType: AuditEventType
    userAddress: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    actorAddress: str = Field(regex=r"^0x[a-fA-F0-9]{40}$")
    documentHash: Optional[str] = Field(None, regex=r"^0x[a-fA-F0-9]{64}$")
    timestamp: int
    blockNumber: int
    transactionHash: str = Field(regex=r"^0x[a-fA-F0-9]{64}$")
    details: Optional[Dict[str, Any]] = None
```

### Solidity Events (All)

```solidity
// All events that contribute to audit log
event DocumentRegistered(address indexed user, bytes32 indexed docHash, uint256 timestamp);
event VerificationRequested(address indexed verifier, address indexed user, string claim, uint256 timestamp);
event VerificationApproved(address indexed user, address indexed verifier, bytes32 proofHash, uint256 timestamp);
event EmergencyAccessGranted(address indexed user, address indexed verifier, bytes32 indexed docHash, uint256 expiresAt, uint256 timestamp);
event EmergencyAccessRevoked(address indexed user, address indexed verifier, bytes32 indexed docHash, uint256 timestamp);
```

### Validation Rules

1. **ID**: Must be unique combination of `${transactionHash}-${logIndex}`
2. **Timestamp**: Must match block.timestamp from blockchain
3. **Event Type**: Must match actual emitted event name
4. **Immutability**: No updates or deletions allowed after creation

### Fetching Strategy

```typescript
// Backend fetches events from Sepolia RPC
const logs = await publicClient.getLogs({
  address: contractAddress,
  events: [
    parseAbiItem(
      "event DocumentRegistered(address indexed user, bytes32 indexed docHash, uint256 timestamp)"
    ),
    // ... other events
  ],
  fromBlock: "earliest",
  toBlock: "latest",
});
```

---

## Entity Relationships Summary

```
User (1) ──────┬─────> (N) Document
               │
               ├─────> (N) VerificationRequest
               │              │
               │              └─────> (1) VerificationProof
               │
               └─────> (N) EmergencyAccessGrant

All entities ────────> (N) AuditLogEntry (via blockchain events)
```

---

## Storage Strategy by Layer

| Entity                   | Frontend                  | Backend                 | Blockchain               |
| ------------------------ | ------------------------- | ----------------------- | ------------------------ |
| **User**                 | MetaMask                  | N/A                     | Address only             |
| **Document**             | Encrypted file + metadata | File on disk + metadata | Hash + ownership         |
| **VerificationRequest**  | Full object               | JSON file or in-memory  | Event only               |
| **VerificationProof**    | Full object               | JSON file               | Hash only                |
| **EmergencyAccessGrant** | Full object               | Metadata                | Full mapping             |
| **AuditLogEntry**        | Read-only display         | Cached from RPC         | Events (source of truth) |

---

## Next Steps

1. ✅ **Generate TypeScript types** in `frontend/src/types/`
2. ✅ **Generate Pydantic models** in `backend/src/models/`
3. ✅ **Define Solidity structs/mappings** in `contracts/src/SafePassVault.sol`
4. ✅ **Create OpenAPI spec** referencing these models (contracts/api-spec.yaml)

**Phase 1 Data Model Status**: ✅ Complete
