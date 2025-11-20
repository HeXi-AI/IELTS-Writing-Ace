
import React, { useRef, useState } from 'react';
import { UploadCloud, X, FileText, Image as ImageIcon } from 'lucide-react';
import { Attachment } from '../types';

interface FileUploaderProps {
  label: string;
  accept: string;
  onFileSelect: (file: Attachment | null) => void;
  currentFile: Attachment | null;
}

const FileUploader: React.FC<FileUploaderProps> = ({ label, accept, onFileSelect, currentFile }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    processFile(file);
  };

  const processFile = (file?: File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/png;base64,")
      const base64Data = base64String.split(',')[1];
      
      onFileSelect({
        mimeType: file.type,
        data: base64Data,
        fileName: file.name
      });
    };
    reader.readAsDataURL(file);
  };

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
    const file = e.dataTransfer.files?.[0];
    processFile(file);
  };

  const handleRemove = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mb-4">
      <div className="flex justify-between items-center mb-2">
        <label className="block text-sm font-semibold text-slate-700">
          {label}
        </label>
        {currentFile && (
           <button 
             type="button" 
             onClick={handleRemove}
             className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1"
           >
             <X className="w-3 h-3" /> Remove file
           </button>
        )}
      </div>

      {!currentFile ? (
        <div
          onClick={() => fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all
            ${isDragging 
              ? 'border-indigo-500 bg-indigo-50' 
              : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
            }
          `}
        >
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            accept={accept}
            onChange={handleFileChange}
          />
          <div className="flex flex-col items-center gap-2 text-slate-500">
            <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-indigo-500' : 'text-slate-400'}`} />
            <p className="text-sm">
              <span className="font-medium text-indigo-600">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-400">
              Images (JPG, PNG) or PDF
            </p>
          </div>
        </div>
      ) : (
        <div className="relative bg-white border border-slate-200 rounded-xl p-4 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 flex-shrink-0 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
            {currentFile.mimeType.startsWith('image/') ? (
              <img 
                src={`data:${currentFile.mimeType};base64,${currentFile.data}`} 
                alt="Preview" 
                className="w-full h-full object-cover"
              />
            ) : (
              <FileText className="w-6 h-6 text-indigo-500" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">
              {currentFile.fileName}
            </p>
            <p className="text-xs text-slate-500 uppercase">
              {currentFile.mimeType.split('/')[1]}
            </p>
          </div>
          <div className="flex items-center gap-2">
             {currentFile.mimeType.startsWith('image/') && (
               <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                 Image
               </span>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUploader;
