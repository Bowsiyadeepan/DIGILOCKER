const nodemailer = require('nodemailer');

// Create transporter that works with multiple email providers
function createTransporter(userEmail) {
  // Determine email provider and settings
  const emailDomain = userEmail.split('@')[1].toLowerCase();
  
  let config = {
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  };

  // Configure for different email providers
  switch (emailDomain) {
    case 'outlook.com':
    case 'hotmail.com':
    case 'live.com':
      config.host = 'smtp-mail.outlook.com';
      break;
    case 'yahoo.com':
      config.host = 'smtp.mail.yahoo.com';
      break;
    case 'gmail.com':
    default:
      config.host = 'smtp.gmail.com';
      break;
  }

  return nodemailer.createTransport(config);
}

// Mock transporter for testing when credentials are not set
function createMockTransporter() {
  return {
    sendMail: async (mailOptions) => {
      console.log('\n📧 MOCK EMAIL SENT:');
      console.log('To:', mailOptions.to);
      console.log('Subject:', mailOptions.subject);
      console.log('Content:', mailOptions.html.replace(/<[^>]*>/g, '').trim());
      console.log('-------------------\n');
      return { messageId: 'mock-' + Date.now() };
    }
  };
}

// Check if real email credentials are configured
function hasRealEmailConfig() {
  return process.env.ENABLE_REAL_EMAIL === 'true' &&
         process.env.EMAIL_USER && 
         process.env.EMAIL_PASS && 
         process.env.EMAIL_PASS !== 'replace-with-your-16-char-app-password' &&
         process.env.EMAIL_USER !== 'your-email@gmail.com';
}

/**
 * Send OTP via email to any email address
 */
async function sendOTP(email, otp, documentId) {
  // Get appropriate transporter
  const transporter = hasRealEmailConfig() ? createTransporter(email) : createMockTransporter();
  
  const mailOptions = {
    from: hasRealEmailConfig() ? `DigiVault <${process.env.EMAIL_USER}>` : 'DigiVault <noreply@digivault.com>',
    to: email,
    subject: '🔐 DigiVault - Your OTP Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #7c3aed; margin: 0;">🔐 DigiVault</h1>
            <p style="color: #6b7280; margin: 5px 0;">Secure Document Vault</p>
          </div>
          
          <h2 style="color: #374151; margin-bottom: 20px;">Security Verification Code</h2>
          <p style="color: #4b5563; margin-bottom: 25px;">Your One-Time Password (OTP) for document access:</p>
          
          <div style="background: linear-gradient(135deg, #7c3aed, #a855f7); padding: 25px; border-radius: 10px; text-align: center; margin: 25px 0;">
            <h1 style="color: white; font-size: 42px; margin: 0; letter-spacing: 8px; font-family: 'Courier New', monospace;">${otp}</h1>
          </div>
          
          <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <p style="margin: 5px 0; color: #374151;"><strong>Document ID:</strong> <code style="background: #e5e7eb; padding: 2px 6px; border-radius: 4px;">${documentId}</code></p>
            <p style="margin: 5px 0; color: #374151;"><strong>Valid for:</strong> ${process.env.OTP_EXPIRY_MINUTES || 5} minutes</p>
            <p style="margin: 5px 0; color: #374151;"><strong>Sent to:</strong> ${email}</p>
          </div>
          
          <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="color: #92400e; margin: 0; font-size: 14px;">
              ⚠️ <strong>Security Notice:</strong> This OTP expires in ${process.env.OTP_EXPIRY_MINUTES || 5} minutes. Never share this code with anyone.
            </p>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              If you didn't request this verification code, please ignore this email.<br>
              This is an automated message from DigiVault Security System.
            </p>
          </div>
        </div>
      </div>
    `
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log(`📧 OTP sent to ${email} (Message ID: ${result.messageId})`);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error.message);
    // For demo purposes, still return true and log the OTP
    console.log(`\n📧 EMAIL FAILED - OTP for ${email}: ${otp}\n`);
    return true; // Return true so the process continues
  }
}

/**
 * Send upload confirmation to any email address
 */
async function sendUploadConfirmation(email, documentId, accessKey, expiryDate) {
  // Get appropriate transporter
  const transporter = hasRealEmailConfig() ? createTransporter(email) : createMockTransporter();
  
  const mailOptions = {
    from: hasRealEmailConfig() ? `DigiVault <${process.env.EMAIL_USER}>` : 'DigiVault <noreply@digivault.com>',
    to: email,
    subject: '✅ DigiVault - Document Upload Successful',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f8f9fa; padding: 20px;">
        <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #10b981; margin: 0;">✅ Upload Successful</h1>
            <p style="color: #6b7280; margin: 5px 0;">DigiVault - Secure Document Storage</p>
          </div>
          
          <h2 style="color: #374151; margin-bottom: 20px;">Document Securely Stored</h2>
          <p style="color: #4b5563; margin-bottom: 25px;">Your document has been encrypted and stored securely. Here are your access credentials:</p>
          
          <div style="background: #f3f4f6; padding: 25px; border-radius: 10px; margin: 25px 0;">
            <div style="margin-bottom: 15px;">
              <p style="margin: 0; color: #6b7280; font-size: 14px;">Document ID</p>
              <p style="margin: 5px 0; font-family: 'Courier New', monospace; background: #e5e7eb; padding: 10px; border-radius: 6px; word-break: break-all;">${documentId}</p>
            </div>
            <div style="margin-bottom: 15px;">
              <p style="margin: 0; color: #6b7280; font-size: 14px;">Access Key</p>
              <p style="margin: 5px 0; font-family: 'Courier New', monospace; background: #e5e7eb; padding: 10px; border-radius: 6px; word-break: break-all;">${accessKey}</p>
            </div>
            <div>
              <p style="margin: 0; color: #6b7280; font-size: 14px;">Expires</p>
              <p style="margin: 5px 0; font-weight: bold; color: #374151;">${new Date(expiryDate).toLocaleString()}</p>
            </div>
          </div>
          
          <div style="background: #fef2f2; border: 1px solid #ef4444; padding: 20px; border-radius: 8px; margin: 25px 0;">
            <h3 style="color: #dc2626; margin: 0 0 10px 0;">🔒 Important Security Information</h3>
            <ul style="color: #7f1d1d; margin: 0; padding-left: 20px;">
              <li>Save these credentials securely - they cannot be recovered</li>
              <li>You'll need: Document ID + Access Key + Email OTP + Facial verification</li>
              <li>Document will auto-delete after expiry date</li>
              <li>Never share these credentials with anyone</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px;">
            <p style="color: #4b5563;">To access your document, visit:</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" style="display: inline-block; background: #7c3aed; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">DigiVault Portal</a>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="color: #9ca3af; font-size: 12px; margin: 0;">
              This is an automated message from DigiVault Security System.<br>
              Document uploaded to: ${email}
            </p>
          </div>
        </div>
      </div>
    `
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log(`📧 Upload confirmation sent to ${email} (Message ID: ${result.messageId})`);
    return true;
  } catch (error) {
    console.error('Upload confirmation email failed:', error.message);
    console.log(`\n📧 UPLOAD CONFIRMATION FAILED for ${email}\n`);
    return true; // Return true so the process continues
  }
}

module.exports = { sendOTP, sendUploadConfirmation };