import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, FileText, Clock, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const Dashboard = () => {
  const [documentId, setDocumentId] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    if (!documentId) {
      setError('Please enter a document ID');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`/api/document/${documentId}/stats`);
      setStats(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch document stats');
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (success) => {
    return success ? 'text-green-400' : 'text-red-400';
  };

  const getStatusIcon = (success) => {
    return success ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />;
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-slate-800/50 backdrop-blur rounded-xl p-6 border border-slate-700">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-purple-400" />
          <h2 className="text-xl font-bold text-white">Document Analytics</h2>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={documentId}
              onChange={(e) => setDocumentId(e.target.value)}
              placeholder="Enter document ID to view analytics"
              className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-purple-500 font-mono"
            />
            <button
              onClick={fetchStats}
              disabled={loading || !documentId}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white px-6 py-3 rounded-lg font-medium transition flex items-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Loading...
                </>
              ) : (
                <>
                  <BarChart3 className="w-4 h-4" />
                  View Stats
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <p className="text-red-300">{error}</p>
            </div>
          </div>
        )}

        {stats && (
          <div className="space-y-6">
            {/* Document Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <span className="text-slate-300 text-sm">File Name</span>
                </div>
                <p className="text-white font-medium truncate">{stats.originalFileName}</p>
              </div>

              <div className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <BarChart3 className="w-5 h-5 text-green-400" />
                  <span className="text-slate-300 text-sm">File Size</span>
                </div>
                <p className="text-white font-medium">{formatFileSize(stats.fileSize)}</p>
              </div>

              <div className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-yellow-400" />
                  <span className="text-slate-300 text-sm">Upload Date</span>
                </div>
                <p className="text-white font-medium text-sm">
                  {new Date(stats.uploadDate).toLocaleDateString()}
                </p>
              </div>

              <div className="bg-slate-700/50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  <span className="text-slate-300 text-sm">Status</span>
                </div>
                <p className={`font-medium ${stats.isDeleted ? 'text-red-400' : 'text-green-400'}`}>
                  {stats.isDeleted ? 'Deleted' : 'Active'}
                </p>
              </div>
            </div>

            {/* Expiry Info */}
            <div className="bg-slate-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-orange-400" />
                <span className="text-slate-300">Expiry Information</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white">
                  Expires: {new Date(stats.expiryDate).toLocaleString()}
                </span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  new Date(stats.expiryDate) > new Date() 
                    ? 'bg-green-900/50 text-green-400' 
                    : 'bg-red-900/50 text-red-400'
                }`}>
                  {new Date(stats.expiryDate) > new Date() ? 'Valid' : 'Expired'}
                </span>
              </div>
            </div>

            {/* Access Attempts */}
            <div className="bg-slate-700/50 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Shield className="w-5 h-5 text-purple-400" />
                <span className="text-slate-300">Access Attempts</span>
                <span className="bg-slate-600 text-white px-2 py-1 rounded text-xs">
                  {stats.accessAttempts.length} total
                </span>
              </div>

              {stats.accessAttempts.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No access attempts recorded</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {stats.accessAttempts.slice().reverse().map((attempt, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={getStatusColor(attempt.success)}>
                          {getStatusIcon(attempt.success)}
                        </div>
                        <div>
                          <p className="text-white text-sm">
                            {attempt.success ? 'Successful Access' : 'Failed Attempt'}
                          </p>
                          <p className="text-slate-400 text-xs">
                            {new Date(attempt.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-slate-400 text-xs font-mono">
                        {attempt.ip}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-900/20 border border-green-500/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-400 mb-1">
                  {stats.accessAttempts.filter(a => a.success).length}
                </div>
                <div className="text-green-300 text-sm">Successful Access</div>
              </div>

              <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-400 mb-1">
                  {stats.accessAttempts.filter(a => !a.success).length}
                </div>
                <div className="text-red-300 text-sm">Failed Attempts</div>
              </div>

              <div className="bg-blue-900/20 border border-blue-500/50 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-blue-400 mb-1">
                  {Math.round(((stats.accessAttempts.filter(a => a.success).length) / Math.max(stats.accessAttempts.length, 1)) * 100)}%
                </div>
                <div className="text-blue-300 text-sm">Success Rate</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;