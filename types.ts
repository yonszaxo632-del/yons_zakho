
export enum Language {
  ENGLISH = 'English',
  BADINI = 'Badini (Duhok)'
}

export interface WordCategory {
  id: string;
  name: string;
  badiniName: string;
  image: string;
  description: string;
}

export interface TranslationHistoryItem {
  id: string;
  sourceText: string;
  translatedText: string;
  from: Language;
  to: Language;
  timestamp: number;
}
