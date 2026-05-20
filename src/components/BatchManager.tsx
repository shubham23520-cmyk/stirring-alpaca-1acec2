import React, { useRef, useState } from 'react';
import { UploadCloud, Image, Trash2, Check, Download, AlertCircle, RefreshCw, Layers } from 'lucide-react';
import { ProcessedFile } from '../types';

interface BatchManagerProps {
  files: ProcessedFile[];
  activeFileId: string | null;
  onSelectFile: (id: string) => void;
  onRemoveFile: (id: string) => void;
  onAddFiles: (fileList: FileList) => void;
  onDownloadAll: () => void;
  onDownloadSingle: (file: ProcessedFile) => void;
}

export default function BatchManager({
  files,
  activeFileId,
  onSelectFile,
  onRemoveFile,
  onAddFiles,
  onDownloadAll,
  onDownloadSingle,
}: BatchManagerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Handle Drag events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onAddFiles(e.target.files);
    }
  };

  const triggerUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      id="batch-manager-panel"
      className="bg-white/60 dark:bg-neutral-900/40 backdrop-blur-lg border border-white/60 dark:border-neutral-800/40 rounded-3xl p-5 shadow-xl shadow-indigo-100/5 dark:shadow-none relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
          <Layers className="w-4 h-4 text-indigo-500" />
          <span>Upload Workspace ({files.length})</span>
        </h4>
        {files.length > 1 && (
          <button
            id="btn-download-all"
            onClick={onDownloadAll}
            className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/35 px-3 py-1.5 rounded-xl border border-indigo-100 dark:border-indigo-900/40 hover:bg-indigo-100 transition duration-150 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download All ZIP/Batch</span>
          </button>
        )}
      </div>

      {/* Drag and Drop Zone */}
      <div
        id="drag-drop-zone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerUploadClick}
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 ${
          isDragging
            ? 'border-blue-500 bg-blue-50/20 dark:bg-blue-950/10'
            : 'border-blue-300/80 dark:border-neutral-800 hover:border-blue-400 dark:hover:border-neutral-600 bg-blue-50/20 dark:bg-neutral-950/10'
        }`}
      >
        <input
          id="file-input"
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="hidden"
        />
        
        <div className="p-3 bg-white dark:bg-neutral-800 rounded-2xl shadow-sm border border-neutral-100 dark:border-neutral-750">
          <UploadCloud className="w-6 h-6 text-indigo-500" />
        </div>
        
        <div>
          <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
            Drag & Drop image files
          </p>
          <p className="text-[10px] text-neutral-400 dark:text-neutral-400 mt-1">
            Supports PNG, JPEG, JPG, WEBP, BMP, GIF (Max 25MB)
          </p>
        </div>
        
        <span className="text-[10px] bg-indigo-500 text-white font-semibold py-1 px-3 rounded-full mt-1.5 active:scale-95 transition">
          Browse Files
        </span>
      </div>

      {/* Files List Layout */}
      {files.length > 0 && (
        <div className="mt-5 space-y-2 max-h-[290px] overflow-y-auto pr-1">
          <p className="text-[10px] font-mono tracking-wider text-neutral-400 dark:text-neutral-500 uppercase">
            Recent Workspace Uploads
          </p>
          
          {files.map((file) => {
            const isActive = activeFileId === file.id;
            const hasProcessed = file.status === 'success' && file.processedDataUrl;
            
            return (
              <div
                id={`file-row-${file.id}`}
                key={file.id}
                onClick={() => onSelectFile(file.id)}
                className={`flex items-center justify-between p-2.5 rounded-xl border transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10 ring-1 ring-indigo-500'
                    : 'border-neutral-200/50 dark:border-neutral-850 bg-white dark:bg-neutral-950 hover:bg-neutral-50 dark:hover:bg-neutral-900/40'
                }`}
              >
                <div className="flex items-center gap-3 overflow-hidden min-w-0">
                  {/* Thumbnail */}
                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 dark:bg-neutral-800 border border-neutral-200/50 dark:border-neutral-700 shrink-0 relative flex items-center justify-center">
                    <img
                      referrerPolicy="no-referrer"
                      src={file.previewUrl}
                      alt={file.name}
                      className="w-full h-full object-cover"
                    />
                    {file.status === 'processing' && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                        <RefreshCw className="w-3.5 h-3.5 text-white animate-spin" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 truncate leading-tight">
                      {file.name}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] font-mono text-neutral-400 dark:text-neutral-500">
                        {(file.originalSize / 1024).toFixed(1)} KB
                      </span>
                      {hasProcessed && (
                        <>
                          <span className="text-[9px] text-neutral-300 dark:text-neutral-750">&rarr;</span>
                          <span className="text-[9px] font-mono text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/40 px-1 rounded">
                            {((file.processedSize || 0) / 1024).toFixed(1)} KB
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 ml-2">
                  {hasProcessed && (
                    <button
                      id={`btn-single-download-${file.id}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownloadSingle(file);
                      }}
                      className="p-1.5 text-neutral-500 hover:text-indigo-600 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition"
                      title="Download formatted file"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    id={`btn-remove-file-${file.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveFile(file.id);
                    }}
                    className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-neutral-800 rounded-lg transition"
                    title="Remove from Workspace"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
