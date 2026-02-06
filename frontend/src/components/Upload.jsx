import { useState, useRef } from 'react';
import axios from 'axios';
import FaceCapture from './FaceCapture';
import { Upload as UploadIcon, File, Mail, Shield, CheckCircle, AlertCircle } from 'lucide-react';

const Upload = () => {
  const [file, setFile] = useState(null);
  const [email, setEmail] = useState('');
  const [faceImage, setFaceImage] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setError('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleUpload = async () => {
    if (!file || !email || !faceImage) {
      setError('Please fill all required fields');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('email', email);
      formData.append('faceImage', faceImage);

      const response = await axios.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult(response.data);
      setFile(null);
      setEmail('');
      setFaceImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Secure Document Upload</h2>
        </div>

        {result ? (
          <div className="space-y-4">
            <div className="bg-green-900/20 border border-green-500/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <h3 className="font-semibold text-green-400">Upload Successful!</h3>
              </div>
              <p className="text-green-300 text-sm mb-4">{result.message}</p>
              
              <div className="bg-slate-900/50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Document ID:</span>
                  <span className="text-white font-mono text-sm">{result.documentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Access Key:</span>
                  <span className="text-white font-mono text-sm break-all">{result.accessKey}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Expires:</span>
                  <span className="text-white text-sm">{new Date(result.expiryDate).toLocaleString()}</span>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-amber-900/20 border border-amber-500/50 rounded-lg">
                <p className="text-amber-300 text-sm">
                  ⚠️ Save these credentials securely! You'll need them along with OTP and facial verification to access your document.
                </p>
              </div>
            </div>
            
            <button
              onClick={() => setResult(null)}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg font-medium transition"
            >
              Upload Another Document
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Select Document
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="border-2 border-dashed border-slate-600 rounded-lg p-8 text-center hover:border-purple-500 transition cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                {file ? (
                  <div className="flex items-center justify-center gap-3">
                    <File className="w-8 h-8 text-purple-400" />
                    <div>
                      <p className="text-white font-medium">{file.name}</p>
                      <p className="text-slate-400 text-sm">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <UploadIcon className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-slate-300">Drop your file here or click to browse</p>
                    <p className="text-slate-500 text-sm mt-2">Maximum file size: 50MB</p>
                  </div>
                )}
              </div>
            </div>

            {/* Email Input */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter any email address (e.g., test@example.com)"
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg px-10 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500"
                />
              </div>
              <p className="text-slate-500 text-xs mt-1">
                📧 OTP will be sent to this email (currently logged to console for testing)
              </p>
            </div>

            {/* Face Capture */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Facial Recognition Setup
              </label>
              <FaceCapture
                onCapture={setFaceImage}
                captured={!!faceImage}
              />
              <p className="text-slate-500 text-xs mt-1">
                Your face will be required for document access verification
              </p>
            </div>

            {error && (
              <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-400" />
                  <p className="text-red-300">{error}</p>
                </div>
              </div>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading || !file || !email || !faceImage}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white px-4 py-3 rounded-lg font-medium transition flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Encrypting & Uploading...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  Secure Upload
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Upload;