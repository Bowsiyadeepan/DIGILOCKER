# DigiVault Setup Instructions

## Prerequisites

1. **Node.js** (v18 or higher)
2. **MongoDB** (v5.0 or higher)
3. **Python** (for face-api.js dependencies)

## Installation Steps

### 1. Install MongoDB

**Windows:**
```bash
# Download MongoDB Community Server from https://www.mongodb.com/try/download/community
# Install and start MongoDB service
```

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### 2. Generate Encryption Key

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output and use it as your `ENCRYPTION_KEY` in the `.env` file.

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env file with your configuration
npm run dev
```

### 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 5. Download Face Recognition Models

The face recognition models need to be downloaded manually:

```bash
cd backend/models
# Download the following files from https://github.com/vladmandic/face-api/tree/master/model

# SSD MobileNet v1
curl -O https://github.com/vladmandic/face-api/raw/master/model/ssd_mobilenetv1_model-weights_manifest.json
curl -O https://github.com/vladmandic/face-api/raw/master/model/ssd_mobilenetv1_model-shard1.bin

# Face Landmark 68 Net
curl -O https://github.com/vladmandic/face-api/raw/master/model/face_landmark_68_model-weights_manifest.json
curl -O https://github.com/vladmandic/face-api/raw/master/model/face_landmark_68_model-shard1.bin

# Face Recognition Net
curl -O https://github.com/vladmandic/face-api/raw/master/model/face_recognition_model-weights_manifest.json
curl -O https://github.com/vladmandic/face-api/raw/master/model/face_recognition_model-shard1.bin
curl -O https://github.com/vladmandic/face-api/raw/master/model/face_recognition_model-shard2.bin
```

## Environment Configuration

Edit `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/digivault
JWT_SECRET=your-super-secret-jwt-key-change-this
ENCRYPTION_KEY=your-32-char-encryption-key-here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
OTP_EXPIRY_MINUTES=5
FILE_EXPIRY_HOURS=24
MAX_FILE_SIZE=50MB
FRONTEND_URL=http://localhost:5173
```

## Gmail Setup for Email Service

1. Enable 2-Factor Authentication on your Gmail account
2. Generate an App Password:
   - Go to Google Account settings
   - Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
   - Use this password in `EMAIL_PASS`

## Testing the System

1. Start MongoDB
2. Start backend: `cd backend && npm run dev`
3. Start frontend: `cd frontend && npm run dev`
4. Open http://localhost:5173
5. Upload a test document with your email and face photo
6. Check your email for credentials
7. Use the download tab to retrieve your document

## Security Notes

- Change all default passwords and keys
- Use HTTPS in production
- Configure proper firewall rules
- Regular backup of encrypted files
- Monitor access logs for suspicious activity

## Troubleshooting

**Face recognition not working:**
- Ensure all model files are downloaded
- Check camera permissions in browser
- Verify good lighting for face capture

**Email not sending:**
- Verify Gmail app password
- Check firewall/antivirus blocking SMTP
- Test with a different email provider

**MongoDB connection issues:**
- Ensure MongoDB service is running
- Check connection string in .env
- Verify database permissions