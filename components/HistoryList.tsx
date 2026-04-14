
import React from 'react';
import { TranslationHistoryItem } from '../types';

interface HistoryListProps {
  history: TranslationHistoryItem[];
  onDelete: (id: string) => void;
  onSelect: (item: TranslationHistoryItem) => void;
}

const HistoryList: React.FC<HistoryListProps> = ({ history, onDelete, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Recent Translations</h3>
        <span className="text-xs text-slate-400">{history.length} saved</span>
      </div>
      
      <div className="space-y-3">
        {history.map((item) => (
          <div 
            key={item.id}
            className="group bg-white/80 backdrop-blur-md p-4 rounded-2xl border border-white/20 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-900/5 transition-all cursor-pointer relative"
            onClick={() => onSelect(item)}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold px-2 py-0.5 bg-slate-100 text-slate-500 rounded uppercase">
                  {item.from} &rarr; {item.to}
                </span>
                <span className="text-[10px] text-slate-400">
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(item.id);
                }}
                className="text-slate-300 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 gap-1">
              <p className="text-sm text-slate-800 line-clamp-1 font-medium">{item.sourceText}</p>
              <p className="text-sm text-blue-600 line-clamp-1">{item.translatedText}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryList;
