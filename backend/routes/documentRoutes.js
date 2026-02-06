const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const crypto = require('crypto');

const Document = require('../models/Document');
const { encryptFile, decryptFile, generateAccessKey, generateOTP } = require('../utils/encryption');
const { extractFaceDescriptor, compareFaces } = require('../utils/faceRecognition');
const { sendOTP, sendUploadConfirmation } = require('../utils/emailService');
const { uploadLimiter, downloadLimiter } = require('../middleware/rateLimiter');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: './uploads/temp/',
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    // Allow all file types
    cb(null, true);
  }
});

/**
 * POST /api/upload
 * Upload and encrypt document
 */
router.post('/upload', uploadLimiter, upload.single('file'), async (req, res) => {
  try {
    const { email, faceImage } = req.body;
    
    if (!req.file || !email || !faceImage) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Extract face descriptor from uploaded image
    const faceBuffer = Buffer.from(faceImage.split(',')[1], 'base64');
    const faceDescriptor = await extractFaceDescriptor(faceBuffer);

    // Generate unique credentials
    const documentId = crypto.randomBytes(16).toString('hex');
    const accessKey = generateAccessKey();

    // Encrypt file
    const encryptedFileName = `${documentId}.enc`;
    const encryptedPath = path.join('./uploads/encrypted/', encryptedFileName);
    const iv = await encryptFile(req.file.path, encryptedPath);

    // Calculate expiry
    const expiryDate = new Date();
    expiryDate.setHours(expiryDate.getHours() + parseInt(process.env.FILE_EXPIRY_HOURS || 24));

    // Create document record
    const document = new Document({
      documentId,
      accessKey: crypto.createHash('sha256').update(accessKey).digest('hex'), // Hash access key
      encryptedFileName,
      originalFileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      iv,
      email,
      faceDescriptor,
      expiryDate
    });

    await document.save();

    // Send confirmation email
    await sendUploadConfirmation(email, documentId, accessKey, expiryDate);

    res.status(201).json({
      success: true,
      documentId,
      accessKey,
      expiryDate,
      message: 'Document uploaded and encrypted successfully. Check your email for confirmation.'
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed: ' + error.message });
  }
});

/**
 * POST /api/request-otp
 * Generate and send OTP for document access
 */
router.post('/request-otp', downloadLimiter, async (req, res) => {
  try {
    const { documentId, accessKey } = req.body;
    
    if (!documentId || !accessKey) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    // Find document
    const document = await Document.findOne({ 
      documentId,
      isDeleted: false 
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Verify access key
    const hashedKey = crypto.createHash('sha256').update(accessKey).digest('hex');
    if (document.accessKey !== hashedKey) {
      // Log failed attempt
      document.accessAttempts.push({
        timestamp: new Date(),
        success: false,
        ip: req.ip
      });
      await document.save();
      
      return res.status(401).json({ error: 'Invalid access key' });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = new Date();
    otpExpiry.setMinutes(otpExpiry.getMinutes() + parseInt(process.env.OTP_EXPIRY_MINUTES || 5));

    // Save OTP (hashed)
    document.otp = crypto.createHash('sha256').update(otp).digest('hex');
    document.otpExpiry = otpExpiry;
    await document.save();

    // Send OTP via email
    await sendOTP(document.email, otp, documentId);

    res.json({
      success: true,
      message: 'OTP sent to registered email',
      otpExpiry
    });

  } catch (error) {
    console.error('OTP request error:', error);
    res.status(500).json({ error: 'OTP generation failed' });
  }
});

/**
 * POST /api/verify-face
 * Verify facial recognition before download
 */
router.post('/verify-face', downloadLimiter, async (req, res) => {
  try {
    const { documentId, faceImage } = req.body;
    
    if (!documentId || !faceImage) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const document = await Document.findOne({ 
      documentId,
      isDeleted: false 
    });

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Extract face descriptor from submitted image
    const faceBuffer = Buffer.from(faceImage.split(',')[1], 'base64');
    const submittedDescriptor = await extractFaceDescriptor(faceBuffer);

    // Compare faces
    const isMatch = compareFaces(document.faceDescriptor, submittedDescriptor);

    if (!isMatch) {
      // Log failed attempt
      document.accessAttempts.push({
        timestamp: new Date(),
        success: false,
        ip: req.ip
      });
      await document.save();
      
      return res.status(401).json({ success: false, error: 'Facial verification failed' });
    }

    res.json({
      success: true,
      message: 'Face verified successfully'
    });

  } catch (error) {
    console.error('Face verification error:', error);
    res.status(500).json({ error: 'Face verification failed: ' + error.message });
  }
});

/**
 * POST /api/download
 * Download and decrypt document with full verification
 */
router.post('/download', downloadLimiter, async (req, res) => {
  try {
    const { documentId, accessKey, otp } = req.body;
    
    if (!documentId || !accessKey || !otp) {
      return res.status(400).json({ error: 'Missing credentials' });
    }

    // Find document
    const document = await Document.findOne({ 
      documentId,
      isDeleted: false 
    });

    if (!document) {
      // Return decoy file
      return res.download('./decoys/decoy.pdf', 'document.pdf');
    }

    // Verify access key
    const hashedKey = crypto.createHash('sha256').update(accessKey).digest('hex');
    if (document.accessKey !== hashedKey) {
      document.accessAttempts.push({
        timestamp: new Date(),
        success: false,
        ip: req.ip
      });
      await document.save();
      
      // Return decoy file
      return res.download('./decoys/decoy.pdf', 'document.pdf');
    }

    // Verify OTP
    const hashedOTP = crypto.createHash('sha256').update(otp).digest('hex');
    if (!document.otp || document.otp !== hashedOTP) {
      document.accessAttempts.push({
        timestamp: new Date(),
        success: false,
        ip: req.ip
      });
      await document.save();
      
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    // Check OTP expiry
    if (new Date() > document.otpExpiry) {
      return res.status(401).json({ error: 'OTP expired' });
    }

    // Decrypt file
    const encryptedPath = path.join('./uploads/encrypted/', document.encryptedFileName);
    const decryptedPath = path.join('./uploads/temp/', `decrypted-${documentId}`);
    
    await decryptFile(encryptedPath, decryptedPath, document.iv);

    // Log successful access
    document.accessAttempts.push({
      timestamp: new Date(),
      success: true,
      ip: req.ip
    });
    await document.save();

    // Send file
    res.download(decryptedPath, document.originalFileName, async (err) => {
      // Clean up decrypted file
      try {
        await fs.unlink(decryptedPath);
      } catch (cleanupError) {
        console.error('Cleanup error:', cleanupError);
      }
      
      if (err) {
        console.error('Download error:', err);
      }
    });

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: 'Download failed: ' + error.message });
  }
});

/**
 * GET /api/document/:documentId/stats
 * Get document statistics (admin)
 */
router.get('/document/:documentId/stats', async (req, res) => {
  try {
    const document = await Document.findOne({ 
      documentId: req.params.documentId 
    }).select('-accessKey -otp -faceDescriptor');

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    res.json({
      documentId: document.documentId,
      originalFileName: document.originalFileName,
      fileSize: document.fileSize,
      uploadDate: document.createdAt,
      expiryDate: document.expiryDate,
      accessAttempts: document.accessAttempts,
      isDeleted: document.isDeleted
    });

  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: 'Failed to retrieve stats' });
  }
});

module.exports = router;