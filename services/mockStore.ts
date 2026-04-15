import { User, ChatSession, ExamResult } from '../types';

// Simple wrapper around localStorage to persist data for the demo
const STORAGE_KEYS = {
  USER: 'nctb_user',
  CHATS: 'nctb_chats',
  EXAMS: 'nctb_exams',
  STUDY_CACHE: 'nctb_study_cache',
};

export const saveUser = (user: User) => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const saveChatSession = (session: ChatSession) => {
  const sessions = getChatSessions();
  const existingIndex = sessions.findIndex(s => s.id === session.id);
  if (existingIndex >= 0) {
    sessions[existingIndex] = session;
  } else {
    sessions.unshift(session);
  }
  localStorage.setItem(STORAGE_KEYS.CHATS, JSON.stringify(sessions));
};

export const getChatSessions = (): ChatSession[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CHATS);
  return data ? JSON.parse(data) : [];
};

export const saveExamResult = (result: ExamResult) => {
  const results = getExamResults();
  results.unshift(result);
  localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(results));
};

export const getExamResults = (): ExamResult[] => {
  const data = localStorage.getItem(STORAGE_KEYS.EXAMS);
  return data ? JSON.parse(data) : [];
};

export const saveStudyCache = (subject: string, chapter: string, type: string, content: string) => {
  const cache = getStudyCache();
  const key = `${subject}_${chapter}_${type}`;
  cache[key] = {
    content,
    timestamp: Date.now()
  };
  localStorage.setItem(STORAGE_KEYS.STUDY_CACHE, JSON.stringify(cache));
};

export const getStudyCache = (): Record<string, { content: string, timestamp: number }> => {
  const data = localStorage.getItem(STORAGE_KEYS.STUDY_CACHE);
  return data ? JSON.parse(data) : {};
};

export const getCachedStudyContent = (subject: string, chapter: string, type: string): string | null => {
  const cache = getStudyCache();
  const key = `${subject}_${chapter}_${type}`;
  return cache[key]?.content || null;
};

export const clearData = () => {
  localStorage.clear();
};
