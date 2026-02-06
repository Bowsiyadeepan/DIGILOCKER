import { useState } from 'react';
import axios from 'axios';
import FaceCapture from './FaceCapture';
import { Download as DownloadIcon, Key, Mail, Shield, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const Download = () => {
  const [step, setStep] = useState(1); // 1: credentials, 2: otp, 3: face, 4: download
  const [documentId, setDocumentId] = useState('');
  const [accessKey, setAccessKey] = useState('');
  const [otp, setOtp] = useState('');
  const [faceImage, setFaceImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpExpiry, setOtpExpiry] = useState(null);

  const handleRequestOTP = async () => {
    if (!documentId || !accessKey) {
      setError('Please enter both Document ID and Access Key');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/request-otp', {
        documentId,
        accessKey
      });

      setOtpExpiry(response.data.otpExpiry);
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to request OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyFace = async () => {
    if (!faceImage) {
      setError('Please capture your face');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await axios.post('/api/verify-face', {
        documentId,
        faceImage
      });

      setStep(4);
    } catch (err) {
      setError(err.response?.data?.error || 'Facial verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!otp) {
      setError('Please enter the OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/download', {
        documentId,
        accessKey,
        otp
      }, {
        responseType: 'blob'
      });

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Get filename from response headers
      const contentDisposition = response.headers['content-disposition'];
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1].replace(/"/g, '')
        : 'document';
      
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      // Reset form
      setStep(1);
      setDocumentId('');
      setAccessKey('');
      setOtp('');
      setFaceImage(null);
      setOtpExpiry(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Download failed');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setDocumentId('');
    setAccessKey('');
    setOtp('');
    setFaceImage(null);
    setError('');
    setOtpExpiry(null);
  };

  const formatTimeRemaining = (expiry) => {
    if (!expiry) return '';
    const now = new Date();
    const expiryDate = new Date(expiry);
    const diff = expiryDate - now;
    
    if (diff <= 0) return 'Expired';
    
    const minutes = Math.floor(diff / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
        <div className="flex items-center gap-3 mb-6">
          <DownloadIcon className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Secure Document Access</h2>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8">
          {[1, 2, 3, 4].map((stepNum) => (
            <div key={stepNum} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= stepNum 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-slate-600 text-slate-400'
              }`}>
                {stepNum}
              </div>
              {stepNum < 4 && (
                <div className={`w-16 h-0.5 ${
                  step > stepNum ? 'bg-purple-600' : 'bg-slate-600'
                }`} />
              )}
            </div>
          ))}
        </div>

        <div className="space-y-6">
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">Enter Credentials</h3>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Document ID
                </label>
                <input
                  type="text"
                  value={documentId}
                  onChange={(e) => setDocumentId(e.target.value)}
                  placeholder="Enter document ID"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Access Key
                </label>
                <input
                  type="password"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  placeholder="Enter access key"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 font-mono"
                />
              </div>

              <button
                onClick={handleRequestOTP}
                disabled={loading || !documentId || !accessKey}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white px-4 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Verifying...
                  </>
                ) : (
                  <>
                    <Mail className="w-4 h-4" />
                    Request OTP
                  </>
                )}
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">Enter OTP</h3>
              
              <div className="bg-blue-900/20 border border-blue-500/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Mail className="w-5 h-5 text-blue-400" />
                  <span className="text-blue-300">OTP sent to registered email</span>
                </div>
                {otpExpiry && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300">
                      Expires in: {formatTimeRemaining(otpExpiry)}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  6-Digit OTP
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 font-mono text-center text-2xl tracking-widest"
                  maxLength={6}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetForm}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-3 rounded-lg font-medium transition"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={otp.length !== 6}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white px-4 py-3 rounded-lg font-medium transition"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white mb-4">Facial Verification</h3>
              
              <FaceCapture
                onCapture={setFaceImage}
                captured={!!faceImage}
              />

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 bg-slate-600 hover:bg-slate-700 text-white px-4 py-3 rounded-lg font-medium transition"
                >
                  Back
                </button>
                <button
                  onClick={handleVerifyFace}
                  disabled={loading || !faceImage}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white px-4 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      Verify Face
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="bg-green-900/20 border border-green-500/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <h3 className="font-semibold text-green-400">All Verifications Complete!</h3>
                </div>
                <p className="text-green-300 text-sm">
                  Your identity has been verified. Click below to download your document.
                </p>
              </div>

              <button
                onClick={handleDownload}
                disabled={loading}
                className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-600 text-white px-4 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <DownloadIcon className="w-4 h-4" />
                    Download Document
                  </>
                )}
              </button>
            </div>
          )}

          {error && (
            <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <p className="text-red-300">{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Download;