import React, { useState, useEffect, useRef } from 'react';
import AWS from 'aws-sdk';
import { CognitoUser } from 'amazon-cognito-identity-js';
import { CONFIG } from '../config';
import './Dashboard.css';

interface DashboardProps {
  user: CognitoUser;
  session: any;
  onLogout: () => void;
}

interface FileItem {
  Key: string;
  Size: number;
  LastModified: Date;
  isFolder?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ user, session, onLogout }) => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [currentPath, setCurrentPath] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const s3Ref = useRef<AWS.S3 | null>(null);

  useEffect(() => {
    setupAWS();
  }, []);

  const setupAWS = () => {
    const idToken = session.getIdToken().getJwtToken();
    
    AWS.config.region = CONFIG.region;
    AWS.config.credentials = new AWS.CognitoIdentityCredentials({
      IdentityPoolId: CONFIG.identityPoolId,
      Logins: {
        [`cognito-idp.${CONFIG.region}.amazonaws.com/${CONFIG.userPoolId}`]: idToken
      }
    });

    s3Ref.current = new AWS.S3();

    loadFiles();
  };

  const loadFiles = async () => {
    if (!s3Ref.current) return;
    
    setLoading(true);
    try {
      const prefix = currentPath ? `personal-drive/${currentPath}/` : 'personal-drive/';
      
      const params = {
        Bucket: CONFIG.bucketName,
        Prefix: prefix,
        Delimiter: '/'
      };

      const data = await s3Ref.current.listObjectsV2(params).promise();
      
      const folders = (data.CommonPrefixes || []).map(prefixObj => ({
        Key: prefixObj.Prefix!,
        Size: 0,
        LastModified: new Date(),
        isFolder: true
      }));
      
      const fileList = (data.Contents || []).filter(file => 
        file.Key !== prefix && !file.Key!.endsWith('/') && file.Size! > 0
      );
      
      setFiles([...folders, ...fileList as FileItem[]]);
    } catch (error) {
      console.error('Failed to load files:', error);
      showMessage('Failed to load files', 'error');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (msg: string, type: 'success' | 'error') => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const navigateToFolder = (folderKey: string) => {
    const pathWithoutPrefix = folderKey.replace('personal-drive/', '').replace(/\/$/, '');
    setCurrentPath(pathWithoutPrefix);
  };

  const navigateToPath = (path: string) => {
    setCurrentPath(path);
  };

  useEffect(() => {
    if (s3Ref.current) {
      loadFiles();
    }
  }, [currentPath]);

  const createFolder = async () => {
    if (!folderName.trim() || !s3Ref.current) return;

    if (!/^[a-zA-Z0-9-_\s]+$/.test(folderName)) {
      showMessage('Folder name can only contain letters, numbers, spaces, hyphens, and underscores', 'error');
      return;
    }

    try {
      const basePath = currentPath ? `personal-drive/${currentPath}` : 'personal-drive';
      const key = `${basePath}/${folderName.replace(/\s+/g, '-')}/`;
      
      await s3Ref.current.upload({
        Bucket: CONFIG.bucketName,
        Key: key,
        Body: '',
        ContentType: 'application/x-directory'
      }).promise();
      
      showMessage(`Folder "${folderName}" created successfully`, 'success');
      setShowCreateFolder(false);
      setFolderName('');
      loadFiles();
    } catch (error) {
      console.error('Failed to create folder:', error);
      showMessage('Failed to create folder', 'error');
    }
  };

  const handleFileUpload = async (selectedFiles: FileList) => {
    if (!s3Ref.current) return;
    
    setUploading(true);
    
    for (const file of Array.from(selectedFiles)) {
      if (file.size > CONFIG.maxFileSize) {
        showMessage(`File ${file.name} is too large. Maximum size is 10MB.`, 'error');
        continue;
      }

      try {
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const basePath = currentPath ? `personal-drive/${currentPath}` : 'personal-drive';
        const key = `${basePath}/${cleanName}_${timestamp}`;
        
        await s3Ref.current.upload({
          Bucket: CONFIG.bucketName,
          Key: key,
          Body: file,
          ContentType: file.type || 'application/octet-stream',
          Metadata: {
            'original-name': file.name,
            'upload-date': new Date().toISOString()
          }
        }).promise();
        
        showMessage(`File ${file.name} uploaded successfully`, 'success');
      } catch (error) {
        console.error('Upload failed:', error);
        showMessage(`Failed to upload ${file.name}`, 'error');
      }
    }
    
    setUploading(false);
    loadFiles();
  };

  const getFileLink = async (key: string, fileName: string) => {
    try {
      const url = `https://${CONFIG.bucketName}.s3.${CONFIG.region}.amazonaws.com/${key}`;
      await navigator.clipboard.writeText(url);
      showMessage(`Link copied to clipboard for ${fileName}`, 'success');
    } catch (error) {
      const url = `https://${CONFIG.bucketName}.s3.${CONFIG.region}.amazonaws.com/${key}`;
      prompt('Copy this link:', url);
    }
  };

  const downloadFile = (key: string, fileName: string) => {
    const url = `https://${CONFIG.bucketName}.s3.${CONFIG.region}.amazonaws.com/${key}`;
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
  };

  const deleteFile = async (key: string, fileName: string) => {
    if (!window.confirm(`Delete file "${fileName}"?`) || !s3Ref.current) return;
    
    try {
      await s3Ref.current.deleteObject({
        Bucket: CONFIG.bucketName,
        Key: key
      }).promise();
      
      showMessage(`Deleted file "${fileName}"`, 'success');
      loadFiles();
    } catch (error) {
      console.error('Delete failed:', error);
      showMessage(`Failed to delete "${fileName}"`, 'error');
    }
  };

  const getOriginalFileName = (key: string) => {
    const parts = key.split('/');
    const fileName = parts[parts.length - 1];
    const underscoreIndex = fileName.lastIndexOf('_');
    return underscoreIndex > 0 ? fileName.substring(0, underscoreIndex) : fileName;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const renderBreadcrumb = () => {
    const parts = currentPath.split('/').filter(p => p);
    return (
      <div className="breadcrumb">
        <span className="breadcrumb-item" onClick={() => navigateToPath('')}>📁 Home</span>
        {parts.map((part, index) => {
          const path = parts.slice(0, index + 1).join('/');
          return (
            <React.Fragment key={index}>
              <span className="breadcrumb-separator"> &gt; </span>
              <span className="breadcrumb-item" onClick={() => navigateToPath(path)}>{part}</span>
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <div className="dashboard">
      <div className="header">
        <button className="logout-btn" onClick={onLogout}>Logout</button>
        <h1>🌍 Prithvidrive</h1>
        <p>Your secure cloud storage solution</p>
      </div>

      <div className="navbar">
        <div className="navbar-title">
          <h3>File Manager</h3>
        </div>
        <button className="create-folder-btn" onClick={() => setShowCreateFolder(true)}>
          📁+ New Folder
        </button>
      </div>

      <div className="main-content">
        <div className="left-panel">
          <div className="upload-section">
            <div className="upload-icon">☁️</div>
            <h3>Drop files or click to upload</h3>
            <p>Maximum: 10MB per file</p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              style={{ display: 'none' }}
              onChange={(e) => e.target.files && handleFileUpload(e.target.files)}
            />
            <button 
              className="upload-btn" 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Choose Files'}
            </button>
          </div>

          {message && (
            <div className={`message ${message.includes('success') ? 'success' : 'error'}`}>
              {message}
            </div>
          )}

          <div className="file-stats">
            <span>📁 {files.length} items</span>
            <span>💾 {formatFileSize(files.reduce((sum, file) => sum + file.Size, 0))} total</span>
          </div>
        </div>

        <div className="right-panel">
          <div className="files-section">
            <div className="section-header">
              {renderBreadcrumb()}
              <h2 className="section-title">
                <span>📁</span>
                <span>Your Files</span>
              </h2>
            </div>

            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading your files...</p>
              </div>
            ) : files.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📂</div>
                <h3>No files found</h3>
                <p>Upload some files to get started!</p>
              </div>
            ) : (
              <div className="file-list">
                <div className="file-list-header">
                  <div>Preview</div>
                  <div>Name</div>
                  <div>Size</div>
                  <div>Date</div>
                  <div>Actions</div>
                </div>
                
                {files.map((file, index) => (
                  <div 
                    key={index} 
                    className={`file-item ${file.isFolder ? 'folder-item' : ''}`}
                    onClick={file.isFolder ? () => navigateToFolder(file.Key) : undefined}
                  >
                    <div className="file-preview">
                      {file.isFolder ? (
                        <div className="folder-icon">📁</div>
                      ) : (
                        <div className="file-icon">📄</div>
                      )}
                    </div>
                    <div className="file-name">
                      {file.isFolder 
                        ? file.Key.split('/').filter(p => p).pop() 
                        : getOriginalFileName(file.Key)
                      }
                    </div>
                    <div className="file-size">
                      {file.isFolder ? '—' : formatFileSize(file.Size)}
                    </div>
                    <div className="file-date">
                      {file.isFolder ? '—' : file.LastModified.toLocaleDateString()}
                    </div>
                    <div className="file-actions">
                      {file.isFolder ? (
                        <span className="action-link delete-link">Delete</span>
                      ) : (
                        <>
                          <span 
                            className="action-link" 
                            onClick={() => getFileLink(file.Key, getOriginalFileName(file.Key))}
                          >
                            Link
                          </span>
                          <span 
                            className="action-link" 
                            onClick={() => downloadFile(file.Key, getOriginalFileName(file.Key))}
                          >
                            Download
                          </span>
                          <span 
                            className="action-link delete-link" 
                            onClick={() => deleteFile(file.Key, getOriginalFileName(file.Key))}
                          >
                            Delete
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreateFolder && (
        <div className="modal">
          <div className="modal-content">
            <h3>Create New Folder</h3>
            <input
              type="text"
              placeholder="Folder name"
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              maxLength={50}
            />
            <div className="modal-actions">
              <button onClick={() => setShowCreateFolder(false)}>Cancel</button>
              <button onClick={createFolder}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
