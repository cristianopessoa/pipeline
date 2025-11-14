import React, { useState } from 'react';
import { Upload, X, Check } from 'lucide-react';

export default function FileUpload({ id, onUpload, uploadedFile, onRemove }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      onUpload(id, file);
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(id, file);
    }
  };

  return (
    <div className="mt-2">
      {!uploadedFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 transition-colors ${
            isDragging ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-gray-50'
          }`}
        >
          <Upload className="w-6 h-6 text-gray-500" />
          <p className="text-xs text-gray-600">Arraste o arquivo ou clique para selecionar</p>
          <input
            type="file"
            onChange={handleFileInput}
            className="hidden"
            id={`file-${id}`}
            accept="image/*,.txt,.pdf,.doc,.docx,.csv,.json"
          />
          <label htmlFor={`file-${id}`} className="cursor-pointer px-3 py-1 border rounded text-sm bg-white hover:bg-gray-100">
            Selecionar Arquivo
          </label>
        </div>
      ) : (
        <div className="flex items-center justify-between rounded-lg border border-gray-300 bg-blue-50 p-3">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium">{uploadedFile.name}</span>
            <span className="text-xs text-gray-600">({(uploadedFile.size / 1024).toFixed(1)} KB)</span>
          </div>
          <button className="px-2 py-1 text-sm text-gray-700 hover:text-red-600" onClick={() => onRemove(id)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

