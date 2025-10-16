# SafePass Backend

FastAPI server for the SafePass encrypted document vault. Handles document storage, blockchain integration, and verification requests.

## Setup & Installation

### Prerequisites

- Python 3.11+
- Conda (or pip + venv)
- Sepolia testnet RPC URL (Infura or similar)

### Installation with Conda

```bash
# Create virtual environment
conda create -n safepass-backend python=3.11 -y

# Activate environment
conda activate safepass-backend

# Install dependencies
pip install -r requirements.txt
```

### Environment Configuration

Copy `.env.example` to `.env.local` and fill in required values:

```bash
cp .env.example .env.local
```

Required environment variables:

- `RPC_URL`: Sepolia RPC endpoint
- `CONTRACT_ADDRESS`: Deployed SafePassVault contract address
- `UPLOAD_DIR`: Path for file storage (default: `./uploads`)
- `CORS_ORIGINS`: Frontend origin for CORS (default: `http://localhost:3000`)

## Project Structure

```
backend/
├── src/
│   ├── api/              # Endpoint handlers (documents, verifications, emergency access)
│   ├── models/           # Pydantic schemas and data models
│   ├── services/         # Business logic (storage, blockchain, verification)
│   ├── routers/          # API route definitions
│   └── main.py           # FastAPI app entry point (not yet created)
├── uploads/              # Local file storage directory
├── pyproject.toml        # Project metadata and dependencies
├── requirements.txt      # Python package dependencies
├── .env.example          # Environment template
└── .gitignore            # Git ignore rules
```

## Development

### Running the Server

```bash
conda activate safepass-backend
cd backend
uvicorn src.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000` with interactive docs at `/docs`.

### Linting & Formatting

```bash
# Install dev dependencies
pip install -e ".[dev]"

# Format code
black src/

# Lint code
flake8 src/
```

## API Endpoints

_To be implemented per task phases_

- **Documents**: Upload, retrieve, list, delete encrypted documents
- **Verifications**: Create verification requests, approve/deny with proofs
- **Emergency Access**: Grant/revoke emergency access to specific verifiers
- **Audit**: Query blockchain audit logs

## Notes

- Client-side encryption only (backend never sees plaintext)
- Local file storage for hackathon; can migrate to S3/IPFS
- All file uploads are stored in `uploads/` directory
- Maximum file size: 25MB
