import React, { useState, useEffect } from 'react';
import { LrcLine, parseLrcContent, stringifyLrcContent } from '../utils/fileUtils';

interface LrcEditorProps {
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
}

export const LrcEditor: React.FC<LrcEditorProps> = ({ value, onChange, readOnly }) => {
  const [mode, setMode] = useState<'visual' | 'raw'>('visual');
  const [lines, setLines] = useState<LrcLine[]>([]);

  // Sync incoming string value to lines state when entering Visual mode or receiving new content
  useEffect(() => {
    if (mode === 'visual') {
      setLines(parseLrcContent(value));
    }
  }, [value, mode]);

  const handleLineChange = (id: string, field: keyof LrcLine, newValue: string) => {
    const newLines = lines.map(line => {
      if (line.id === id) {
        return { ...line, [field]: newValue };
      }
      return line;
    });
    setLines(newLines);
    onChange(stringifyLrcContent(newLines));
  };

  const handleDeleteLine = (id: string) => {
    const newLines = lines.filter(l => l.id !== id);
    setLines(newLines);
    onChange(stringifyLrcContent(newLines));
  };

  const handleAddLine = (index: number) => {
    const newLine: LrcLine = {
      id: crypto.randomUUID(),
      timestamp: index >= 0 ? lines[index].timestamp : '00:00.00',
      text: '新しい行'
    };
    const newLines = [...lines];
    newLines.splice(index + 1, 0, newLine);
    setLines(newLines);
    onChange(stringifyLrcContent(newLines));
  };

  const renderVisualEditor = () => (
    <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
      {lines.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-3">
          <p>LRCデータが見つかりません。</p>
          {!readOnly && (
            <button 
              onClick={() => handleAddLine(-1)}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-sm"
            >
              最初の行を追加
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2 pb-4">
          {lines.map((line, idx) => (
            <div key={line.id} className="group flex items-center gap-2 bg-slate-800/30 p-2 rounded-lg hover:bg-slate-800/80 transition-colors border border-transparent hover:border-slate-700">
              <input 
                type="text" 
                value={line.timestamp}
                onChange={(e) => handleLineChange(line.id, 'timestamp', e.target.value)}
                readOnly={readOnly}
                className="w-24 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm font-mono text-indigo-300 focus:border-indigo-500 focus:outline-none text-center"
                placeholder="00:00.00"
              />
              <input 
                type="text" 
                value={line.text}
                onChange={(e) => handleLineChange(line.id, 'text', e.target.value)}
                readOnly={readOnly}
                className="flex-grow bg-slate-900 border border-slate-700 rounded px-2 py-1 text-sm text-slate-200 focus:border-indigo-500 focus:outline-none"
                placeholder="歌詞を入力..."
              />
              {!readOnly && (
                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                   <button 
                    onClick={() => handleAddLine(idx)}
                    className="p-1.5 hover:bg-slate-700 text-slate-400 hover:text-green-400 rounded transition-colors"
                    title="下に行を追加"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                     </svg>
                   </button>
                   <button 
                    onClick={() => handleDeleteLine(line.id)}
                    className="p-1.5 hover:bg-slate-700 text-slate-400 hover:text-red-400 rounded transition-colors"
                    title="行を削除"
                   >
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                     </svg>
                   </button>
                </div>
              )}
            </div>
          ))}
          {!readOnly && (
             <button 
                onClick={() => handleAddLine(lines.length - 1)}
                className="w-full py-2 border border-dashed border-slate-700 rounded-lg text-slate-500 hover:text-indigo-400 hover:border-indigo-500/50 hover:bg-slate-800/30 transition-all text-sm"
             >
                + 行を追加
             </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-sm">
      <div className="bg-slate-800/50 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
        <div className="flex gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500/50"></span>
            <span className="w-3 h-3 rounded-full bg-yellow-500/50"></span>
            <span className="w-3 h-3 rounded-full bg-green-500/50"></span>
        </div>
        
        <div className="flex bg-slate-900 rounded-lg p-0.5 border border-slate-700">
           <button 
             onClick={() => setMode('visual')}
             className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${mode === 'visual' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
           >
             ビジュアル
           </button>
           <button 
             onClick={() => setMode('raw')}
             className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${mode === 'raw' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
           >
             テキスト
           </button>
        </div>
      </div>
      
      <div className="relative flex-grow p-4 overflow-hidden">
        {mode === 'raw' ? (
           <textarea
             value={value}
             onChange={(e) => onChange(e.target.value)}
             readOnly={readOnly}
             placeholder={readOnly ? "生成結果を待っています..." : ""}
             className={`
                 w-full h-full bg-transparent font-mono text-sm leading-relaxed resize-none focus:outline-none
                 ${readOnly ? 'text-slate-500' : 'text-indigo-100'}
             `}
             spellCheck={false}
           />
        ) : (
           renderVisualEditor()
        )}
      </div>
    </div>
  );
};