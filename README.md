# 🔐 DigiVault - Secure Document Vault System

## 📋 Project Overview
DigiVault is a military-grade secure document storage system with multi-layer authentication including encryption, OTP verification, and facial recognition.

## 🚀 Quick Start

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure your environment variables
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🔒 Security Features
- AES-256-CBC encryption with unique IV per file
- SHA-256 hashed access keys and OTPs
- Facial recognition with euclidean distance matching
- Email OTP verification with expiry
- Rate limiting and brute-force protection
- Auto-deletion of expired documents
- Decoy file return on authentication failure

## 📝 API Endpoints
- `POST /api/upload` - Upload & encrypt file
- `POST /api/request-otp` - Generate OTP for access
- `POST /api/verify-face` - Verify facial match
- `POST /api/download` - Download decrypted file

## 🛡️ Multi-Layer Authentication
1. Document ID + Access Key
2. Email OTP verification
3. Facial recognition match
4. Time-based expiry