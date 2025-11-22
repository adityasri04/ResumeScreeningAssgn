import React, { useState } from 'react';

interface FileUploadProps {
  label: string;
  accept: string;
  onUpload: (file: File) => Promise<void>;
  disabled?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ label, accept, onUpload, disabled }) => {
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setUploading(true);

    try {
      await onUpload(file);
    } catch (error: any) {
      console.error('Upload error:', error);
      
      // Extract error message from API response
      let errorMessage = 'Failed to upload file. Please try again.';
      
      if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
      setFileName(null);
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = '';
    }
  };

  return (
    <div style={{ marginBottom: '20px' }}>
      <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
        {label}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label
          style={{
            padding: '10px 20px',
            backgroundColor: disabled ? '#ccc' : '#007bff',
            color: 'white',
            borderRadius: '5px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            display: 'inline-block',
          }}
        >
          {uploading ? 'Uploading...' : 'Choose File'}
          <input
            type="file"
            accept={accept}
            onChange={handleFileChange}
            disabled={disabled || uploading}
            style={{ display: 'none' }}
          />
        </label>
        {fileName && (
          <span style={{ color: '#666', fontSize: '14px' }}>{fileName}</span>
        )}
      </div>
    </div>
  );
};

export default FileUpload;

