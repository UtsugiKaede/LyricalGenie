import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import { AudioPlayer } from './components/AudioPlayer';
import { LrcEditor } from './components/LrcEditor';
import { generateLrc } from './services/geminiService';
import { AppStatus } from './types';
import { downloadLrcFile, readFileAsText } from './utils/fileUtils';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [lyricsFile, setLyricsFile] = useState<File | null>(null);
  const [lrcContent, setLrcContent] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAudioSelect = useCallback((file: File) => {
    setAudioFile(file);
    if (status === AppStatus.SUCCESS || status === AppStatus.ERROR) {
       setStatus(AppStatus.IDLE);
       setLrcContent("");
    }
    setErrorMsg(null);
  }, [status]);

  const handleLyricsSelect = useCallback((file: File) => {
    setLyricsFile(file);
    setErrorMsg(null);
  }, []);

  const handleGenerate = async () => {
    if (!audioFile) return;

    setStatus(AppStatus.GENERATING);
    setErrorMsg(null);

    try {
      let lyricsText = "";
      if (lyricsFile) {
        lyricsText = await readFileAsText(lyricsFile);
      }

      const generatedLrc = await generateLrc(audioFile, lyricsText);
      setLrcContent(generatedLrc);
      setStatus(AppStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setErrorMsg("LRCの生成に失敗しました。ファイル形式またはAPIキーの制限を確認してください。");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleDownload = () => {
    if (lrcContent && audioFile) {
      downloadLrcFile(lrcContent, audioFile.name);
    }
  };

  const handleReset = () => {
    setAudioFile(null);
    setLyricsFile(null);
    setLrcContent("");
    setStatus(AppStatus.IDLE);
    setErrorMsg(null);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 font-sans selection:bg-indigo-500/30">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 h-auto lg:h-[calc(100vh-12rem)] min-h-[700px]">
          
          {/* Left Column: Input & Controls */}
          <div className="flex flex-col gap-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white">プロジェクト設定</h2>
              <p className="text-slate-400">音声ファイルをアップロードしてください。歌詞ファイルを同時にアップロードすると、AIが正確に同期を行います。</p>
            </div>

            <div className="flex-grow flex flex-col gap-6">
                 {/* Upload Area */}
                 <FileUploader 
                    onAudioSelect={handleAudioSelect} 
                    onLyricsSelect={handleLyricsSelect}
                    audioFile={audioFile}
                    lyricsFile={lyricsFile}
                    status={status} 
                 />

                 {/* Controls */}
                 {audioFile && (
                    <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col gap-4 animate-fade-in">
                        <div className="flex justify-between items-center mb-2">
                           <span className="text-white font-semibold">プレビューと生成</span>
                           <button 
                              onClick={handleReset}
                              disabled={status === AppStatus.GENERATING}
                              className="text-xs text-slate-400 hover:text-red-400 underline decoration-slate-600 hover:decoration-red-400 underline-offset-4 disabled:opacity-50"
                           >
                              リセット
                           </button>
                        </div>
                        
                        <AudioPlayer file={audioFile} />

                        <div className="mt-2">
                            {status === AppStatus.IDLE || status === AppStatus.ERROR || status === AppStatus.SUCCESS ? (
                                <button
                                    onClick={handleGenerate}
                                    className="w-full py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/25 transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                    </svg>
                                    {lyricsFile ? "歌詞を同期して生成" : "書き起こし＆生成"}
                                </button>
                            ) : (
                                <div className="w-full py-4 bg-slate-800 border border-slate-700 rounded-xl flex items-center justify-center gap-3 cursor-wait">
                                    <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                                    <span className="text-slate-300 font-medium">
                                        {lyricsFile ? "歌詞と音声を合わせ中..." : "AIが音声を解析中..."}
                                    </span>
                                </div>
                            )}
                        </div>

                        {errorMsg && (
                            <div className="p-3 bg-red-900/30 border border-red-900/50 rounded-lg text-sm text-red-400 text-center animate-pulse">
                                {errorMsg}
                            </div>
                        )}
                    </div>
                 )}
                 
                 {/* Tips */}
                 <div className="bg-indigo-900/10 border border-indigo-900/30 rounded-xl p-5">
                     <h4 className="text-indigo-300 font-semibold mb-2 text-sm uppercase tracking-wide">ヒント</h4>
                     <ul className="text-sm text-slate-400 space-y-1 list-disc list-inside">
                         <li>歌詞ファイル(.txt)を提供すると、AIの同期精度が大幅に向上します。</li>
                         <li>右側のビジュアルエディタで、各行のタイミングを簡単に修正できます。</li>
                         <li>上のプレイヤーを再生しながら、タイミングを確認してみてください。</li>
                     </ul>
                 </div>
            </div>
          </div>

          {/* Right Column: Output Editor */}
          <div className="flex flex-col gap-6 h-full">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">LRCエディタ</h2>
                {lrcContent && (
                    <button 
                        onClick={handleDownload}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg text-sm font-medium transition-colors shadow-lg shadow-green-600/20"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        ダウンロード
                    </button>
                )}
            </div>
            
            <div className="flex-grow min-h-[400px]">
                <LrcEditor 
                    value={lrcContent} 
                    onChange={setLrcContent} 
                    readOnly={status === AppStatus.GENERATING}
                />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;