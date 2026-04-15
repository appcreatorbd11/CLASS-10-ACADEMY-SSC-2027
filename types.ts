export enum Subject {
  BANGLA_1ST = 'বাংলা ১ম পত্র',
  BANGLA_2ND = 'বাংলা ২য় পত্র',
  ENGLISH = 'ইংরেজি',
  MATH = 'গণিত',
  HIGHER_MATH = 'উচ্চতর গণিত',
  PHYSICS = 'পদার্থবিজ্ঞান',
  CHEMISTRY = 'রসায়ন',
  BIOLOGY = 'জীববিজ্ঞান',
  BGS = 'বাংলাদেশ ও বিশ্বপরিচয়',
  ICT = 'আইসিটি',
  RELIGION = 'ধর্ম',
}

export enum StudentClass {
  NINE = 9,
  TEN = 10,
}

export enum AppMode {
  AUTH = 'AUTH',
  HOME = 'HOME',
  CHAPTERS = 'CHAPTERS', // Renamed from STUDY
  PREDICTION = 'PREDICTION', // New
  MODEL_TEST = 'MODEL_TEST', // Renamed from EXAM
  BANGLA_MASTER = 'BANGLA_MASTER', // New Bangla Master Section
  PROFILE = 'PROFILE',
  CHAT = 'CHAT', // Kept for internal routing if needed
}

export interface User {
  id: string;
  name: string;
  classLevel: StudentClass;
  school?: string;
  section?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isThinking?: boolean;
  images?: string[]; // Array of Base64 image data
}

export interface ChatSession {
  id: string;
  subject: Subject;
  messages: Message[];
  createdAt: number;
}

export interface Question {
  id: string;
  question: string;
  options?: string[];
  correctAnswer?: string;
  explanation: string;
}

export interface ExamResult {
  total: number;
  score: number;
  date: number;
  subject: Subject;
}

// Prediction Feature Types
export interface TopicStat {
  id: string;
  name: string;
  chapter: string;
  freq3Years: number; // 0 to 5 (Normalized)
  freq5Years: number; // 0 to 5 (Normalized) - New for V3
  teacherBias: number; // 0.0 to 1.0
  nctbWeight: number; // 0.0 to 1.0
  districtScore: number; // 0.0 to 1.0 - New for V3
  
  // Legacy/Helper fields
  similarityScore?: number; 
  similarity?: number; 
  finalScore?: number;
  variableFreq?: number;
}

export interface PredictionResult {
  schoolId: string;
  subject: Subject;
  highProbTopics: TopicStat[];
  medProbTopics: TopicStat[];
  lowProbTopics: TopicStat[];
  diagramTendency: number; // 0-100%
  numericalTendency: number; // 0-100%
  aiAnalysisText: string;
}