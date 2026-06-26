// src/components/ui/FileUpload.js
import React, { useRef, useState } from 'react';
import { media as mediaApi } from '../../api/client';
import toast from 'react-hot-toast';

export default function FileUpload({
  onUploaded,        // cb(fileUrls: string[])
  accept = '*/*',
  multiple = false,
  menuId,
  label = 'Click or drag files here',
  hint = 'Images, videos, PDFs, documents',
}) {
  const inputRef = useRef();
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);

  const doUpload = async (files) => {
    if (!files?.length) return;
    setUploading(true);
    setProgress(0);
    try {
      const fd = new FormData();
      Array.from(files).forEach(f => fd.append('files', f));
      if (menuId) fd.append('menu_id', menuId);

      const { data } = await mediaApi.upload(fd, pct => setProgress(pct));
      const urls = data.map(d => d.file_url);
      onUploaded(urls, data);
      toast.success(`${files.length} file(s) uploaded!`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const onDrop = e => {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    doUpload(e.dataTransfer.files);
  };

  return (
    <div>
      <div
        className="upload-zone"
        onClick={() => inputRef.current?.click()}
        onDragOver={e => { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }}
        onDragLeave={e => e.currentTarget.classList.remove('drag-over')}
        onDrop={onDrop}
      >
        <div className="uz-icon">📤</div>
        <p>{uploading ? `Uploading… ${progress}%` : label}</p>
        <small>{hint}</small>
        {uploading && (
          <div className="upload-progress">
            <div className="upload-progress-bar" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={e => doUpload(e.target.files)}
      />
    </div>
  );
}
