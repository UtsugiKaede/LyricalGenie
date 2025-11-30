import React, { useRef, useState } from 'react';
import { AppStatus } from '../types';

interface FileUploaderProps {
  onAudioSelect: (file: File) => void;
  onLyricsSelect: (file: File) => void;
  audioFile: File | null;
  lyricsFile: File | null;
  status: AppStatus;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ 
  onAudioSelect, 
  onLyricsSelect, 
  audioFile,
  lyricsFile,
  status 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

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
    
    if (status === AppStatus.GENERATING) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      Array.from(e.dataTransfer.files).forEach((file) => validateAndProcess(file as File));
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      Array.from(e.target.files).forEach((file) => validateAndProcess(file as File));
    }
  };

  const validateAndProcess = (file: File) => {
    if (file.type.startsWith('audio/') || file.type.includes('video/')) {
      onAudioSelect(file);
    } else if (file.type === 'text/plain' || file.name.endsWith('.lrc') || file.name.endsWith('.txt')) {
      onLyricsSelect(file);
    } else {
      // Basic fallback: if extension is usually audio
      if (file.name.match(/\.(mp3|wav|m4a|ogg|flac)$/i)) {
         onAudioSelect(file);
      } else {
         alert(`${file.name} は音声ファイルまたはテキストファイルとして認識されませんでした。`);
      }
    }
  };

  const triggerSelect = () => {
    if (status !== AppStatus.GENERATING) {
        inputRef.current?.click();
    }
  };

  const isDisabled = status === AppStatus.GENERATING;

  return (
    <div className="space-y-4">
      {/* Main Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerSelect}
        className={`
          relative group cursor-pointer overflow-hidden
          border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-300
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]' 
            : 'border-slate-700 hover:border-indigo-400 hover:bg-slate-800/50 bg-slate-800/20'
          }
          ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}
        `}
      >
        <input
          type="file"
          ref={inputRef}
          onChange={handleChange}
          accept="audio/*,video/*,.txt,.lrc"
          multiple
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-4">
          <div className={`p-4 rounded-full bg-slate-800 group-hover:bg-slate-700 transition-colors ${isDragging ? 'bg-indigo-900/50 text-indigo-300' : 'text-slate-400'}`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold text-slate-200">
              {isDragging ? 'ファイルをドロップ' : '音楽と歌詞をアップロード'}
            </h3>
            <p className="text-sm text-slate-500 mt-1">
              音楽ファイル(MP3等)と歌詞ファイル(TXT)をここにドラッグ＆ドロップ
            </p>
          </div>
        </div>
      </div>

      {/* File Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Audio Slot */}
        <div className={`p-4 rounded-xl border flex items-center gap-3 transition-colors ${audioFile ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-slate-800/30 border-slate-700'}`}>
           <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${audioFile ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-500'}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
             </svg>
           </div>
           <div className="overflow-hidden">
             <p className="text-sm font-medium text-slate-200">{audioFile ? audioFile.name : "音楽ファイル未選択"}</p>
             <p className="text-xs text-slate-500">{audioFile ? "処理準備完了" : "必須"}</p>
           </div>
        </div>

        {/* Lyrics Slot */}
        <div className={`p-4 rounded-xl border flex items-center gap-3 transition-colors ${lyricsFile ? 'bg-purple-900/20 border-purple-500/50' : 'bg-slate-800/30 border-slate-700'}`}>
           <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${lyricsFile ? 'bg-purple-600 text-white' : 'bg-slate-700 text-slate-500'}`}>
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
               <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
             </svg>
           </div>
           <div className="overflow-hidden">
             <p className="text-sm font-medium text-slate-200">{lyricsFile ? lyricsFile.name : "歌詞ファイルなし"}</p>
             <p className="text-xs text-slate-500">{lyricsFile ? "同期に使用します" : "任意（AIが書き起こし）"}</p>
           </div>
        </div>
      </div>
    </div>
  );
};