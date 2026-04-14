
import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import TranslationCard from './components/TranslationCard';
import HistoryList from './components/HistoryList';
import ImproveEnglish from './components/ImproveEnglish';
import ChatBot from './components/ChatBot';
import { Language, TranslationHistoryItem } from './types';
import { translateText } from './services/geminiService';
import { Languages, GraduationCap, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'translator' | 'learn' | 'chat'>('translator');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [fromLang, setFromLang] = useState<Language>(Language.BADINI);
  const [toLang, setToLang] = useState<Language>(Language.ENGLISH);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('translation_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  // Save history to local storage
  useEffect(() => {
    localStorage.setItem('translation_history', JSON.stringify(history));
  }, [history]);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;

    setIsTranslating(true);
    const result = await translateText(sourceText, fromLang, toLang);
    setTranslatedText(result);
    setIsTranslating(false);

    // Add to history
    const newItem: TranslationHistoryItem = {
      id: Date.now().toString(),
      sourceText,
      translatedText: result,
      from: fromLang,
      to: toLang,
      timestamp: Date.now(),
    };
    setHistory(prev => [newItem, ...prev].slice(0, 20));
  };

  const swapLanguages = () => {
    setFromLang(toLang);
    setToLang(fromLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
  };

  const clearAll = () => {
    setSourceText('');
    setTranslatedText('');
  };

  const removeFromHistory = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center bg-cover bg-center bg-fixed relative"
      style={{ 
        backgroundImage: `linear-gradient(rgba(15, 23, 42, 0.5), rgba(15, 23, 42, 0.5)), url('https://picsum.photos/seed/cafe-vibes/1920/1080')`,
        backgroundAttachment: 'fixed'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-blue-900/20 to-slate-900/40 pointer-events-none"></div>
      <Header />
      
      <main className="w-full max-w-4xl px-4 py-8 space-y-8 relative z-10">
        {/* Navigation Tabs */}
        <div className="flex justify-center">
          <div className="bg-white/80 backdrop-blur-md p-1.5 rounded-2xl shadow-sm border border-white/20 flex gap-1">
            <button 
              onClick={() => setActiveTab('translator')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'translator' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <Languages className="w-4 h-4" />
              Translator
            </button>
            <button 
              onClick={() => setActiveTab('learn')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all relative ${activeTab === 'learn' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <GraduationCap className="w-4 h-4" />
              Improve English
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500"></span>
              </span>
            </button>
            <button 
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition-all ${activeTab === 'chat' ? 'bg-blue-600 text-white shadow-md shadow-blue-200' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <MessageSquare className="w-4 h-4" />
              by yons_zakho
            </button>
          </div>
        </div>

        {activeTab === 'translator' ? (
          <>
            <TranslationCard 
              sourceText={sourceText}
              setSourceText={setSourceText}
              translatedText={translatedText}
              fromLang={fromLang}
              toLang={toLang}
              isTranslating={isTranslating}
              onTranslate={handleTranslate}
              onSwap={swapLanguages}
              onClear={clearAll}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2">
                <HistoryList 
                  history={history} 
                  onDelete={removeFromHistory}
                  onSelect={(item) => {
                    setSourceText(item.sourceText);
                    setTranslatedText(item.translatedText);
                    setFromLang(item.from);
                    setToLang(item.to);
                  }}
                />
              </div>
              
              <div className="bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-white/20 h-fit">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                  Badini Tips (Duhok)
                </h3>
                <ul className="text-sm text-slate-600 space-y-3">
                  <li className="p-2 bg-slate-50 rounded">
                    <p className="font-semibold text-slate-700">Main Gate</p>
                    <p className="italic">Dergehê serekî</p>
                  </li>
                  <li className="p-2 bg-slate-50 rounded">
                    <p className="font-semibold text-slate-700">Usually</p>
                    <p className="italic">Gelek caran</p>
                  </li>
                  <li className="p-2 bg-slate-50 rounded">
                    <p className="font-semibold text-slate-700">Often</p>
                    <p className="italic">Jarno / Car caran</p>
                  </li>
                  <li className="p-2 bg-slate-50 rounded">
                    <p className="font-semibold text-slate-700">Where are you?</p>
                    <p className="italic">Tu li kîve yî?</p>
                  </li>
                </ul>
              </div>
            </div>
          </>
        ) : activeTab === 'learn' ? (
          <ImproveEnglish />
        ) : (
          <ChatBot />
        )}
      </main>

      <footer className="mt-auto py-8 text-slate-400 text-sm">
        &copy; {new Date().getFullYear()} DuhokLink Translator. Dedicated to the Badini dialect.
      </footer>
    </div>
  );
};

export default App;
