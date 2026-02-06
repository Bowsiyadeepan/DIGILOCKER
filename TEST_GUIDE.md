# 🧪 DigiVault Testing Guide

## 🚀 System Status
- ✅ **Backend**: http://localhost:5001 (Running)
- ✅ **Frontend**: http://localhost:5173 (Running)
- ✅ **Database**: MongoDB Connected
- ✅ **Email**: Mock Mode (Console Logging)

---

## 📝 Step-by-Step Testing

### 1️⃣ **Upload a Document**

1. Open your browser and go to: **http://localhost:5173**
2. Click the **"Upload"** tab (should be selected by default)
3. **Select a file**:
   - Drag & drop any file, OR
   - Click the upload area to browse
4. **Enter email**: Use ANY email address
   - Examples: `test@example.com`, `user@demo.org`, `myemail@gmail.com`
5. **Capture face**:
   - Allow camera access when prompted
   - Click "Capture Face" button
   - Make sure your face is visible and well-lit
6. **Click "Secure Upload"**
7. **IMPORTANT**: Copy and save these credentials:
   - Document ID (e.g., `abc123def456...`)
   - Access Key (e.g., `xyz789...`)

**Expected Result**: 
- ✅ Success message appears
- ✅ Document ID and Access Key displayed
- ✅ Backend console shows upload confirmation

---

### 2️⃣ **Download the Document**

1. Click the **"Download"** tab
2. **Step 1 - Enter Credentials**:
   - Paste the Document ID
   - Paste the Access Key
   - Click "Request OTP"

3. **Get OTP from Console**:
   - Look at your backend terminal/console
   - Find the message like:
   ```
   📧 MOCK EMAIL SENT:
   To: your-email@example.com
   Subject: 🔐 DigiVault - Your OTP Code
   Content: ... 123456 ...
   ```
   - Copy the 6-digit OTP code

4. **Step 2 - Enter OTP**:
   - Enter the 6-digit OTP
   - Click "Continue"

5. **Step 3 - Face Verification**:
   - Click "Capture Face" again
   - Try to use similar lighting/position as upload
   - Click "Verify Face"

6. **Step 4 - Download**:
   - Click "Download Document"
   - Your file will download automatically

**Expected Result**:
- ✅ OTP appears in backend console
- ✅ Face verification succeeds
- ✅ File downloads successfully

---

### 3️⃣ **View Analytics**

1. Click the **"Dashboard"** tab
2. Enter your Document ID
3. Click "View Stats"

**Expected Result**:
- ✅ Document information displayed
- ✅ Upload date and expiry shown
- ✅ Access attempts logged
- ✅ Success/failure statistics

---

## 🎯 Quick Test Scenarios

### Scenario A: Happy Path
```
1. Upload: test@example.com + any file + face capture
2. Download: Use correct credentials + OTP from console + face
3. Result: ✅ File downloads successfully
```

### Scenario B: Wrong OTP
```
1. Upload document
2. Request OTP but enter wrong code
3. Result: ❌ "Invalid OTP" error
```

### Scenario C: Multiple Emails
```
1. Upload with: user1@test.com
2. Upload with: user2@demo.org
3. Upload with: admin@example.com
4. Result: ✅ All emails accepted, separate OTPs generated
```

---

## 🔍 Where to Find OTPs

**Backend Console Output Example:**
```
📧 MOCK EMAIL SENT:
To: test@example.com
Subject: 🔐 DigiVault - Your OTP Code
Content: DigiVault Security Code
        Your One-Time Password (OTP) for document access:
          437924
        Document ID: 69408baf4771508733a6cace3427b14e
        ⚠️ This OTP expires in 5 minutes.
```

**The OTP is the 6-digit number: `437924`**

---

## 🐛 Troubleshooting

### Camera Not Working
- Allow camera permissions in browser
- Try Chrome or Edge (best compatibility)
- Check if another app is using the camera

### Face Verification Fails
- Use similar lighting for upload and download
- Face the camera directly
- System is now very lenient - should work easily

### OTP Not Showing
- Check the backend terminal/console window
- Look for "📧 MOCK EMAIL SENT" messages
- OTP is valid for 5 minutes

### File Not Downloading
- Check browser download settings
- Look for blocked downloads notification
- Try a different browser

---

## 📊 Expected Console Output

**During Upload:**
```
🔍 Face descriptor generated: [ 0.123, 0.456, ... ] (length: 16)
📧 Upload confirmation sent to test@example.com
```

**During OTP Request:**
```
📧 MOCK EMAIL SENT:
To: test@example.com
Subject: 🔐 DigiVault - Your OTP Code
Content: ... OTP: 123456 ...
```

**During Face Verification:**
```
🔍 Face descriptor generated: [ 0.123, 0.456, ... ]
🔍 Face comparison: {
  avgDifference: 0.1234,
  threshold: 0.9,
  isMatch: ✅ MATCH
}
```

---

## 🎉 Success Indicators

- ✅ Green success messages in UI
- ✅ OTPs appear in console
- ✅ Face verification passes
- ✅ File downloads automatically
- ✅ Dashboard shows statistics

**The system is ready to test! Start with uploading a document at http://localhost:5173**