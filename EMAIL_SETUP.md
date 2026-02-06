# 📧 Email Configuration Guide

## Current Status
- **Mode**: Mock Email (Console Logging)
- **Any Email**: ✅ System accepts any email address
- **OTP Delivery**: Console output for testing

## 🧪 Testing Mode (Current)
The system is configured to accept **any email address** and will:
1. ✅ Accept any email during upload (gmail, yahoo, outlook, etc.)
2. ✅ Generate OTPs for any email
3. ✅ Display OTPs in the backend console for testing
4. ✅ Send beautiful HTML email templates (logged to console)

## 🔄 Enable Real Email Sending

### Option 1: Gmail Setup
1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Select "Mail" and generate password
3. **Update .env file**:
   ```env
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_PASS=your-16-char-app-password
   ENABLE_REAL_EMAIL=true
   ```

### Option 2: Other Email Providers

**Outlook/Hotmail:**
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your-email@outlook.com
EMAIL_PASS=your-password
ENABLE_REAL_EMAIL=true
```

**Yahoo:**
```env
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_USER=your-email@yahoo.com
EMAIL_PASS=your-app-password
ENABLE_REAL_EMAIL=true
```

## 🎯 How It Works Now

### Upload Process:
1. User enters **any email** (test@example.com, user@gmail.com, etc.)
2. System encrypts and stores document
3. Sends confirmation email (console logged)

### Download Process:
1. User requests OTP with credentials
2. System generates OTP for the **original email**
3. OTP is displayed in backend console
4. User enters OTP to continue

### Example Console Output:
```
📧 MOCK EMAIL SENT:
To: test@example.com
Subject: 🔐 DigiVault - Your OTP Code
Content: Your One-Time Password (OTP) for document access: 123456
Document ID: abc123...
⚠️ This OTP expires in 5 minutes.
```

## 🔧 Quick Test

1. **Upload**: Use any email (test@demo.com, user@example.org, etc.)
2. **Download**: Check backend console for OTP
3. **Verify**: Complete the full authentication flow

## 🚀 Production Ready

When you're ready for production:
1. Set up real email credentials
2. Change `ENABLE_REAL_EMAIL=true`
3. System automatically sends real emails to any address
4. Supports Gmail, Outlook, Yahoo, and custom SMTP servers

**The system now accepts any email address and handles OTP delivery appropriately!**