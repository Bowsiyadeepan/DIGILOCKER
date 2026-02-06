# 🚀 DigiVault Quick Start

## ✅ Current Status
- ✅ Backend running on http://localhost:5001
- ✅ Frontend running on http://localhost:5177
- ✅ MongoDB connection established
- ✅ All dependencies installed

## 🔧 What's Working
- **Secure File Upload**: AES-256-CBC encryption
- **Email OTP System**: 6-digit codes with expiry
- **Simplified Face Recognition**: Hash-based matching (demo version)
- **Multi-layer Authentication**: Document ID + Access Key + OTP + Face
- **Rate Limiting**: Protection against brute force attacks
- **Auto-expiry**: Documents auto-delete after 24 hours
- **Security Features**: Decoy files, attempt logging, encrypted storage

## 🎯 How to Test

### 1. Upload a Document
1. Open http://localhost:5177
2. Click "Upload" tab
3. Select a file (drag & drop or click to browse)
4. Enter your email address
5. Capture your face using webcam
6. Click "Secure Upload"
7. Save the Document ID and Access Key from the response

### 2. Download the Document
1. Click "Download" tab
2. Enter Document ID and Access Key
3. Click "Request OTP" (check your email)
4. Enter the 6-digit OTP
5. Capture your face again for verification
6. Click "Download Document"

### 3. View Analytics
1. Click "Dashboard" tab
2. Enter a Document ID
3. View upload stats, access attempts, and security metrics

## ⚙️ Configuration

### Email Setup (Required for OTP)
Edit `backend/.env`:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
```

For Gmail:
1. Enable 2-Factor Authentication
2. Generate App Password in Google Account settings
3. Use the app password in EMAIL_PASS

### Security Settings
```env
ENCRYPTION_KEY=a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456
JWT_SECRET=your-super-secret-jwt-key-change-this-to-something-secure
OTP_EXPIRY_MINUTES=5
FILE_EXPIRY_HOURS=24
```

## 🛡️ Security Features Implemented

- **AES-256-CBC Encryption**: Military-grade file encryption
- **SHA-256 Hashing**: Secure credential storage
- **Rate Limiting**: 10 uploads, 5 downloads per 15 minutes
- **OTP Verification**: Time-limited email codes
- **Face Recognition**: Simplified hash-based matching
- **Decoy Protection**: Returns fake file on failed auth
- **Auto-cleanup**: Temporary files automatically deleted
- **Attempt Logging**: All access attempts tracked with IP

## 🔄 Next Steps for Production

1. **Real Face Recognition**: Integrate AWS Rekognition or Azure Face API
2. **HTTPS**: Enable SSL/TLS certificates
3. **Database Security**: MongoDB authentication and encryption
4. **File Storage**: Move to cloud storage (AWS S3, Azure Blob)
5. **Monitoring**: Add logging and alerting systems
6. **Backup**: Implement encrypted backup strategy

## 🐛 Troubleshooting

**Backend not starting:**
- Check if port 5001 is available
- Verify MongoDB is running
- Check .env configuration

**Frontend not loading:**
- Ensure backend is running first
- Check browser console for errors
- Verify proxy configuration in vite.config.js

**Email not working:**
- Verify Gmail app password
- Check spam folder
- Test with different email provider

**Face recognition issues:**
- Ensure good lighting
- Allow camera permissions
- Try different browsers (Chrome recommended)

## 📊 Current Limitations (Demo Version)

- Face recognition uses simplified hash matching
- In-memory face storage (not persistent)
- Basic email templates
- No user management system
- Local file storage only

The system is fully functional for demonstration and can be enhanced for production use!