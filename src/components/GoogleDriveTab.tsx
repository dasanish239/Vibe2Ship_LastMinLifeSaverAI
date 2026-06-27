import React, { useState, useEffect } from 'react';
import { HardDrive, Cloud, Upload, FileText, CheckCircle2, RefreshCw, ExternalLink, LogOut, ShieldAlert, Trash2, FolderSync } from 'lucide-react';
import { initAuth, googleSignIn, logout, getAccessToken } from '../lib/auth';
import { User } from 'firebase/auth';
import { Task } from '../types';

interface GoogleDriveTabProps {
  tasks: Task[];
}

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  webViewLink?: string;
}

export function GoogleDriveTab({ tasks }: GoogleDriveTabProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, _token) => {
        setUser(currentUser);
        setNeedsAuth(false);
        fetchDriveFiles(_token);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
        setFiles([]);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setBackupMessage(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        fetchDriveFiles(result.accessToken);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setBackupMessage(`❌ Login failed: ${err.message || 'Popup closed or unauthorized'}`);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setFiles([]);
  };

  const fetchDriveFiles = async (tokenOverride?: string) => {
    setIsLoadingFiles(true);
    try {
      const token = tokenOverride || await getAccessToken();
      if (!token) {
        setNeedsAuth(true);
        return;
      }

      const res = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=12&orderBy=modifiedTime desc&fields=files(id,name,mimeType,modifiedTime,webViewLink)', {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.status === 401 || res.status === 403) {
        setNeedsAuth(true);
        return;
      }

      const data = await res.json();
      if (data.files) {
        setFiles(data.files);
      }
    } catch (err) {
      console.error('Error fetching files:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Back up rescued deliverables to Google Drive
  const handleBackupToDrive = async () => {
    const confirmed = window.confirm(
      `Create a new Google Drive backup document containing ${tasks.length} triaged deliverables?`
    );
    if (!confirmed) return;

    setIsBackingUp(true);
    setBackupMessage(null);

    try {
      const token = await getAccessToken();
      if (!token) {
        setNeedsAuth(true);
        throw new Error('No access token available. Please sign in again.');
      }

      const fileMetadata = {
        name: `ChronoRescue_Deliverables_Backup_${new Date().toISOString().split('T')[0]}.txt`,
        mimeType: 'text/plain'
      };

      const content = tasks.map(t => 
        `[${t.aiPriority || 'HIGH'}] ${t.title}\nDue: ${t.dueDate}\nStatus: ${t.status}\nAI Recommendation: ${t.aiRecommendation || 'N/A'}\n\n`
      ).join('----------------------------------------\n');

      const boundary = '-------314159265358979323846';
      const delimiter = `\r\n--${boundary}\r\n`;
      const closeDelim = `\r\n--${boundary}--`;

      const multipartRequestBody =
        delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(fileMetadata) +
        delimiter +
        'Content-Type: text/plain; charset=UTF-8\r\n\r\n' +
        content +
        closeDelim;

      const uploadRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body: multipartRequestBody
      });

      const uploadedFile = await uploadRes.json();
      if (uploadedFile.id) {
        setBackupMessage(`✅ Successfully backed up deliverables to Google Drive! File ID: ${uploadedFile.id}`);
        fetchDriveFiles(token);
      } else {
        throw new Error(uploadedFile.error?.message || 'Failed to upload file');
      }
    } catch (err: any) {
      setBackupMessage(`❌ Backup failed: ${err.message}`);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleDeleteFile = async (fileId: string, fileName: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete '${fileName}' from your Google Drive? This action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      const token = await getAccessToken();
      if (!token) return;

      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setFiles(prev => prev.filter(f => f.id !== fileId));
        setBackupMessage(`🗑️ Deleted '${fileName}' from Google Drive.`);
      } else {
        alert("Failed to delete file. Check permissions.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Hero Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
              <HardDrive className="w-4 h-4" /> Google Workspace Sync
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Google Drive Cloud Vault
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Connect your Google Workspace account to securely backup all AI-drafted deliverables, scripts, and extension requests directly to your Google Drive.
            </p>
          </div>

          {user && !needsAuth && (
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
              {user.photoURL && <img src={user.photoURL} alt="Avatar" className="w-9 h-9 rounded-full ring-2 ring-indigo-500" />}
              <div className="text-xs">
                <span className="block font-bold text-white truncate max-w-[150px]">{user.displayName || user.email}</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">● Drive Connected</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-rose-400 transition-colors"
                title="Disconnect Google Account"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Auth Gate if unauthenticated */}
      {needsAuth ? (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-6 max-w-xl mx-auto shadow-xl">
          <div className="w-16 h-16 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl flex items-center justify-center mx-auto">
            <Cloud className="w-8 h-8 text-indigo-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">Authorize Google Drive Access</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              To browse your files and backup your hackathon deliverables, sign in with your Google account.
            </p>
          </div>

          {backupMessage && (
            <div className="p-3 bg-rose-950/40 border border-rose-800 rounded-xl text-xs text-rose-300">
              {backupMessage}
            </div>
          )}

          {/* Official Google Material Sign-in Button */}
          <div className="flex justify-center pt-2">
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="flex items-center justify-center gap-3 px-6 py-3 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-semibold rounded-full shadow-lg transition-all hover:scale-105 disabled:opacity-50 text-sm"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                <path fill="none" d="M0 0h48v48H0z"></path>
              </svg>
              <span>{isLoggingIn ? 'Connecting to Google Workspace...' : 'Sign in with Google'}</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-500">Note: Opens standard OAuth popup. Make sure popups are enabled.</p>
        </div>
      ) : (
        /* Connected Drive Interface */
        <div className="space-y-6">
          {/* Action Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FolderSync className="w-4 h-4 text-emerald-400" /> Deliverable Sync Controls
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Backup all {tasks.length} crisis tasks into a timestamped vault file.</p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => fetchDriveFiles()}
                disabled={isLoadingFiles}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                <span>Refresh Files</span>
              </button>

              <button
                onClick={handleBackupToDrive}
                disabled={isBackingUp}
                className="flex-1 sm:flex-none px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95"
              >
                <Upload className={`w-3.5 h-3.5 ${isBackingUp ? 'animate-bounce' : ''}`} />
                <span>{isBackingUp ? 'Uploading to Drive...' : '⚡ Backup All to Drive'}</span>
              </button>
            </div>
          </div>

          {backupMessage && (
            <div className={`p-4 rounded-2xl border text-xs sm:text-sm font-medium ${
              backupMessage.startsWith('❌') 
                ? 'bg-rose-950/40 border-rose-800 text-rose-300' 
                : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
            }`}>
              {backupMessage}
            </div>
          )}

          {/* Files List */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Recent Google Drive Files</span>
              <span>{files.length} items</span>
            </h3>

            {isLoadingFiles ? (
              <div className="py-12 text-center text-slate-500 text-xs space-y-2 animate-pulse">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-400" />
                <p>Retrieving Google Drive directory...</p>
              </div>
            ) : files.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-xs space-y-2">
                <FileText className="w-8 h-8 mx-auto text-slate-600" />
                <p>No recent files found in your Google Drive.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {files.map(f => (
                  <div key={f.id} className="bg-slate-950 border border-slate-800/80 p-4 rounded-2xl flex items-center justify-between gap-3 group hover:border-slate-700 transition-all">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <FileText className="w-5 h-5 text-indigo-400 shrink-0" />
                      <div className="overflow-hidden">
                        <a 
                          href={f.webViewLink || `https://drive.google.com/file/d/${f.id}/view`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-xs font-bold text-slate-200 hover:text-indigo-300 truncate block transition-colors"
                        >
                          {f.name}
                        </a>
                        <span className="text-[10px] text-slate-500 block">Modified: {new Date(f.modifiedTime).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {f.webViewLink && (
                        <a
                          href={f.webViewLink}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-slate-400 hover:text-white transition-colors"
                          title="Open in Drive"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => handleDeleteFile(f.id, f.name)}
                        className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors"
                        title="Permanently Delete File"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
