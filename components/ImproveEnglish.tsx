
import React, { useState } from 'react';
import { Search, BookOpen, Languages, GraduationCap, ArrowLeft, Grid } from 'lucide-react';
import { A1_WORDS, CATEGORIES } from '../constants/a1Words';
import { motion, AnimatePresence } from 'motion/react';
import { WordCategory } from '../types';

const ImproveEnglish: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<WordCategory | null>(null);

  const filteredWords = A1_WORDS.filter(w => {
    const matchesSearch = w.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         w.badini.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory ? w.categoryId === selectedCategory.id : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="w-full space-y-6">
      <AnimatePresence mode="wait">
        {!selectedCategory && !searchTerm ? (
          <motion.div 
            key="categories"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-sm border border-white/20">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2 mb-2">
                <GraduationCap className="text-blue-500" />
                Improve My English
              </h2>
              <p className="text-slate-500 mb-8">Choose a category to start learning 1500+ words</p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat)}
                    className="group relative h-64 rounded-3xl overflow-hidden border border-slate-100 hover:shadow-xl transition-all text-left"
                  >
                    <img 
                      src={cat.image} 
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent"></div>
                    <div className="absolute bottom-0 p-6 w-full">
                      <h3 className="text-xl font-bold text-white mb-1">{cat.name}</h3>
                      <p className="text-blue-300 font-medium text-sm mb-2">{cat.badiniName}</p>
                      <p className="text-slate-300 text-xs line-clamp-2">{cat.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="words"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="bg-white/80 backdrop-blur-md p-8 rounded-3xl shadow-sm border border-white/20">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => {
                      setSelectedCategory(null);
                      setSearchTerm('');
                    }}
                    className="p-2 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    <ArrowLeft className="w-6 h-6 text-slate-600" />
                  </button>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                      {selectedCategory ? selectedCategory.name : 'All Words'}
                    </h2>
                    <p className="text-slate-500 mt-1">
                      {selectedCategory ? selectedCategory.badiniName : 'Search results'}
                    </p>
                  </div>
                </div>
                
                <div className="relative max-w-md w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                  <input 
                    type="text"
                    placeholder="Search words or translations..."
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredWords.map((item, index) => (
                  <motion.div 
                    key={item.word}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.01, 1) }}
                    className="group p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-200 hover:bg-white hover:shadow-md transition-all cursor-default"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                        {item.word}
                      </span>
                      <BookOpen className="w-4 h-4 text-slate-300 group-hover:text-blue-400" />
                    </div>
                    
                    <p className="text-sm text-slate-600 mb-3 italic">
                      {item.meaning}
                    </p>
                    
                    <div className="flex items-center gap-2 pt-3 border-t border-slate-200/50">
                      <Languages className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-slate-800">
                        {item.badini}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>

              {filteredWords.length === 0 && (
                <div className="text-center py-20">
                  <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="text-slate-300 w-8 h-8" />
                  </div>
                  <p className="text-slate-500 font-medium">No words found matching "{searchTerm}"</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-blue-600 p-8 rounded-3xl text-white overflow-hidden relative">
        <div className="relative z-10">
          <h3 className="text-xl font-bold mb-2">Learning Tip</h3>
          <p className="text-blue-100 max-w-2xl">
            Try to use 5 new words every day in a sentence. Consistency is the key to mastering a new language!
          </p>
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-blue-500 rounded-full blur-3xl opacity-50"></div>
      </div>
    </div>
  );
};

export default ImproveEnglish;
