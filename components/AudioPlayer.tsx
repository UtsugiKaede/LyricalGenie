import React, { useEffect, useRef, useState } from 'react';

interface AudioPlayerProps {
  file: File | null;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ file }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setObjectUrl(null);
    }
  }, [file]);

  if (!file || !objectUrl) return null;

  return (
    <div className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clipRule="evenodd" />
                </svg>
             </div>
             <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">{file.name}</p>
                <p className="text-xs text-slate-400">音声プレビュー</p>
             </div>
        </div>
      <audio 
        ref={audioRef} 
        controls 
        className="w-full h-10 rounded-lg"
        src={objectUrl}
      />
    </div>
  );
};