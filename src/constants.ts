import { AppData } from './types';

export const INITIAL_DATA: AppData = {
  subjects: [
    { id: 'math', name: 'Toán học', icon: 'Calculator', questionsCount: 150, color: 'bg-blue-500' },
    { id: 'physics', name: 'Vật lý', icon: 'Zap', questionsCount: 120, color: 'bg-purple-500' },
    { id: 'chemistry', name: 'Hóa học', icon: 'Beaker', questionsCount: 100, color: 'bg-emerald-500' },
    { id: 'biology', name: 'Sinh học', icon: 'Dna', questionsCount: 80, color: 'bg-rose-500' },
    { id: 'it', name: 'Tin học', icon: 'Cpu', questionsCount: 60, color: 'bg-amber-500' },
  ],
  questions: [],
  sessions: [
    { id: '1', subjectId: 'math', score: 8.5, totalQuestions: 10, correctAnswers: 8, timeSpent: 600, date: '2024-03-20' },
    { id: '2', subjectId: 'physics', score: 7.0, totalQuestions: 10, correctAnswers: 7, timeSpent: 900, date: '2024-03-21' },
  ],
  progress: {
    totalAttempts: 2,
    averageScore: 7.75,
    streakDays: 3,
    weakTopics: ['Đạo hàm', 'Quang hình học'],
  },
  settings: {
    theme: 'light',
    soundEnabled: true,
    autoSave: true,
    apiKey: '',
    selectedModel: 'gemini-3-pro-preview',
  },
};
