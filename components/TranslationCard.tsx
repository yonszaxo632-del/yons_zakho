
import React, { useState, useRef } from 'react';
import { Language } from '../types';
import { generateSpeech, startTranscription } from '../services/geminiService';

interface TranslationCardProps {
  sourceText: string;
  setSourceText: (text: string | ((prev: string) => string)) => void;
  translatedText: string;
  fromLang: Language;
  toLang: Language;
  isTranslating: boolean;
  onTranslate: () => void;
  onSwap: () => void;
  onClear: () => void;
}

const TranslationCard: React.FC<TranslationCardProps> = ({
  sourceText,
  setSourceText,
  translatedText,
  fromLang,
  toLang,
  isTranslating,
  onTranslate,
  onSwap,
  onClear
}) => {
  const [isPlayingSource, setIsPlayingSource] = useState(false);
  const [isPlayingTarget, setIsPlayingTarget] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const stopTranscriptionRef = useRef<(() => void) | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const handleSpeak = async (text: string, lang: Language, isSource: boolean) => {
    if (!text.trim()) return;
    if (isSource) setIsPlayingSource(true);
    else setIsPlayingTarget(true);
    
    await generateSpeech(text, lang);
    
    if (isSource) setIsPlayingSource(false);
    else setIsPlayingTarget(false);
  };

  const toggleRecording = async () => {
    if (isRecording) {
      if (stopTranscriptionRef.current) {
        stopTranscriptionRef.current();
        stopTranscriptionRef.current = null;
      }
      setIsRecording(false);
    } else {
      setIsRecording(true);
      try {
        const stop = await startTranscription(
          (text) => {
            setSourceText(prev => prev + (prev.endsWith(' ') || prev === '' ? '' : ' ') + text);
          },
          (error) => {
            console.error("Transcription error:", error);
            setIsRecording(false);
          }
        );
        stopTranscriptionRef.current = stop;
      } catch (err) {
        console.error("Failed to start recording:", err);
        setIsRecording(false);
      }
    }
  };

  return (
    <div className="w-full bg-white/80 backdrop-blur-md rounded-3xl shadow-xl shadow-blue-900/5 border border-white/20 overflow-hidden">
      {/* Lang Selector Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-b border-slate-100">
        <div className="flex items-center space-x-4 flex-1">
          <span className="text-sm font-semibold text-slate-700 min-w-[100px]">{fromLang}</span>
          <button 
            onClick={onSwap}
            className="p-2 hover:bg-white rounded-full transition-all text-slate-400 hover:text-blue-600 border border-transparent hover:border-slate-200"
            title="Swap Languages"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </button>
          <span className="text-sm font-semibold text-slate-700 min-w-[100px]">{toLang}</span>
        </div>
        
        <button 
          onClick={() => { onClear(); if(isRecording) toggleRecording(); }}
          className="text-slate-400 hover:text-red-500 transition-colors"
          title="Clear all"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Input/Output Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        {/* Source Text Input */}
        <div className="p-6">
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder={`Enter ${fromLang} text...`}
            className="w-full h-40 md:h-64 resize-none bg-transparent border-none focus:ring-0 text-lg text-slate-800 placeholder-slate-300"
          />
          <div className="mt-4 flex justify-between items-center">
            <div className="flex space-x-1">
              <button 
                onClick={() => handleCopy(sourceText)}
                className="p-2 text-slate-400 hover:text-blue-500 transition-colors"
                title="Copy input"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
              </button>
              <button 
                onClick={() => handleSpeak(sourceText, fromLang, true)}
                className={`p-2 transition-colors ${isPlayingSource ? 'text-blue-600 animate-pulse' : 'text-slate-400 hover:text-blue-500'}`}
                title="Listen to input"
                disabled={!sourceText.trim() || isPlayingSource}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
              </button>
              <button 
                onClick={toggleRecording}
                className={`p-2 rounded-full transition-all relative ${isRecording ? 'text-red-500 bg-red-50' : 'text-slate-400 hover:text-red-500 hover:bg-slate-50'}`}
                title={isRecording ? "Stop recording" : "Voice input"}
              >
                {isRecording && <span className="absolute inset-0 rounded-full bg-red-400 animate-ping opacity-20"></span>}
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>
            </div>
            <button
              onClick={onTranslate}
              disabled={isTranslating || !sourceText.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white px-8 py-2 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all transform active:scale-95 flex items-center space-x-2"
            >
              {isTranslating ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Translating...</span>
                </>
              ) : (
                <span>Translate</span>
              )}
            </button>
          </div>
        </div>

        {/* Translation Output */}
        <div className="p-6 bg-slate-50/30">
          <div className={`w-full h-40 md:h-64 text-lg text-slate-800 ${!translatedText && 'italic text-slate-400'}`}>
            {isTranslating ? (
              <div className="flex flex-col space-y-4 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                <div className="h-4 bg-slate-200 rounded w-5/6"></div>
              </div>
            ) : (
              translatedText || "Translation will appear here..."
            )}
          </div>
          <div className="mt-4 flex justify-start items-center space-x-2">
            <button 
              onClick={() => handleCopy(translatedText)}
              className="p-2 text-slate-400 hover:text-blue-500 transition-colors"
              title="Copy translation"
              disabled={!translatedText}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
              </svg>
            </button>
            <button 
              onClick={() => handleSpeak(translatedText, toLang, false)}
              className={`p-2 transition-colors ${isPlayingTarget ? 'text-blue-600 animate-pulse' : 'text-slate-400 hover:text-blue-500'}`}
              title="Listen to translation"
              disabled={!translatedText || isPlayingTarget}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranslationCard;
