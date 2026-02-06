const crypto = require('crypto');
const fs = require('fs').promises;

const ALGORITHM = 'aes-256-cbc';
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');

/**
 * Encrypt file with AES-256-CBC
 */
async function encryptFile(filePath, outputPath) {
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, KEY, iv);
    
    const fileBuffer = await fs.readFile(filePath);
    const encrypted = Buffer.concat([cipher.update(fileBuffer), cipher.final()]);
    
    await fs.writeFile(outputPath, encrypted);
    await fs.unlink(filePath); // Delete original
    
    return iv.toString('hex');
  } catch (error) {
    throw new Error(`Encryption failed: ${error.message}`);
  }
}

/**
 * Decrypt file with AES-256-CBC
 */
async function decryptFile(encryptedPath, outputPath, ivHex) {
  try {
    const iv = Buffer.from(ivHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, KEY, iv);
    
    const encryptedBuffer = await fs.readFile(encryptedPath);
    const decrypted = Buffer.concat([decipher.update(encryptedBuffer), decipher.final()]);
    
    await fs.writeFile(outputPath, decrypted);
    return true;
  } catch (error) {
    throw new Error(`Decryption failed: ${error.message}`);
  }
}

/**
 * Generate secure random access key
 */
function generateAccessKey() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Generate 6-digit OTP
 */
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

module.exports = {
  encryptFile,
  decryptFile,
  generateAccessKey,
  generateOTP
};