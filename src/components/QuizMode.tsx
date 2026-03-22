import React, { useState, useEffect, useCallback } from 'react';
import { 
  Play, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  Trophy,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Target,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import { AppData, Question, Session } from '../types';

interface QuizModeProps {
  data: AppData;
  onSaveSession: (session: Session) => void;
}

type QuizState = 'setup' | 'playing' | 'review';

export default function QuizMode({ data, onSaveSession }: QuizModeProps) {
  const [quizState, setQuizState] = useState<QuizState>('setup');
  const [selectedSubject, setSelectedSubject] = useState(data.subjects[0]?.id || '');
  const [questionCount, setQuestionCount] = useState(5);
  const [difficulty, setDifficulty] = useState<string>('all');

  // Quiz playing state
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [showExplanation, setShowExplanation] = useState(false);

  // Timer
  useEffect(() => {
    if (quizState !== 'playing') return;
    const timer = setInterval(() => setTimeElapsed(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, [quizState]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const availableQuestions = data.questions.filter(q => {
    const subjectMatch = q.subjectId === selectedSubject;
    const diffMatch = difficulty === 'all' || q.difficulty === difficulty;
    return subjectMatch && diffMatch && q.type === 'multiple-choice';
  });

  const startQuiz = () => {
    if (availableQuestions.length === 0) {
      Swal.fire('Không đủ câu hỏi', 'Vui lòng tạo thêm câu hỏi trắc nghiệm cho môn học này trước!', 'warning');
      return;
    }
    // Shuffle and pick
    const shuffled = [...availableQuestions].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    setQuestions(selected);
    setAnswers({});
    setCurrentIndex(0);
    setTimeElapsed(0);
    setShowExplanation(false);
    setQuizState('playing');
  };

  const selectAnswer = (questionId: string, answerIdx: number) => {
    if (answers[questionId] !== undefined) return; // Already answered
    setAnswers(prev => ({ ...prev, [questionId]: answerIdx }));
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    const correct = questions.filter(q => answers[q.id] === q.correctAnswer).length;
    const score = Math.round((correct / questions.length) * 10 * 10) / 10;
    
    const session: Session = {
      id: Date.now().toString(),
      subjectId: selectedSubject,
      score,
      totalQuestions: questions.length,
      correctAnswers: correct,
      timeSpent: timeElapsed,
      date: new Date().toISOString().split('T')[0],
    };
    onSaveSession(session);
    setQuizState('review');
  };

  const currentQ = questions[currentIndex];
  const correctCount = questions.filter(q => answers[q.id] === q.correctAnswer).length;
  const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 10 * 10) / 10 : 0;

  // SETUP
  if (quizState === 'setup') {
    return (
      <div className="space-y-8">
        <header>
          <h1 className="text-2xl font-bold text-slate-900">Chế độ làm bài thi</h1>
          <p className="text-slate-500">Chọn cấu hình và bắt đầu kiểm tra kiến thức.</p>
        </header>

        <div className="max-w-2xl mx-auto">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-8">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl gradient-bg flex items-center justify-center text-white mx-auto mb-4 shadow-lg shadow-primary-start/20">
                <Target size={32} />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Thiết lập bài thi</h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Môn học</label>
                <select 
                  value={selectedSubject} 
                  onChange={e => setSelectedSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20"
                >
                  {data.subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Độ khó</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'Dễ', label: 'Dễ' },
                    { value: 'Trung bình', label: 'TB' },
                    { value: 'Khó', label: 'Khó' },
                  ].map(d => (
                    <button
                      key={d.value}
                      onClick={() => setDifficulty(d.value)}
                      className={cn(
                        "py-2 px-3 rounded-xl text-sm font-bold transition-all border",
                        difficulty === d.value 
                          ? "gradient-bg text-white border-transparent shadow-lg shadow-primary-start/20" 
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Số câu hỏi: {questionCount}</label>
                <input 
                  type="range" min="3" max="20" step="1"
                  value={questionCount}
                  onChange={e => setQuestionCount(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-start"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1">
                  <span>3</span><span>10</span><span>20</span>
                </div>
              </div>

              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                <p className="text-xs text-blue-700">
                  <strong>{availableQuestions.length}</strong> câu hỏi có sẵn cho cấu hình này.
                  {availableQuestions.length === 0 && ' Hãy tạo câu hỏi trước trong tab "Phiếu học tập".'}
                </p>
              </div>

              <button
                onClick={startQuiz}
                disabled={availableQuestions.length === 0}
                className="w-full py-4 gradient-bg text-white rounded-2xl font-bold shadow-lg shadow-primary-start/20 hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 text-lg"
              >
                <Play size={22} />
                Bắt đầu làm bài
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // PLAYING
  if (quizState === 'playing' && currentQ) {
    const hasAnswered = answers[currentQ.id] !== undefined;
    const isCorrect = answers[currentQ.id] === currentQ.correctAnswer;
    
    return (
      <div className="space-y-6">
        {/* Progress bar */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
            <motion.div 
              className="h-full gradient-bg rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-sm font-bold text-slate-600">
              {currentIndex + 1}/{questions.length}
            </span>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full border border-slate-200 shadow-sm">
              <Clock size={14} className="text-primary-start" />
              <span className="text-sm font-bold text-slate-900 tabular-nums">{formatTime(timeElapsed)}</span>
            </div>
          </div>
        </div>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100"
          >
            <div className="flex items-start justify-between gap-4 mb-8">
              <div className="flex items-start gap-4">
                <span className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold shadow-lg shadow-primary-start/20 shrink-0">
                  {currentIndex + 1}
                </span>
                <p className="text-lg font-medium text-slate-900 pt-1.5">{currentQ.content}</p>
              </div>
              <span className={cn(
                "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0",
                currentQ.difficulty === 'Dễ' ? "bg-emerald-100 text-emerald-600" :
                currentQ.difficulty === 'Trung bình' ? "bg-amber-100 text-amber-600" :
                "bg-rose-100 text-rose-600"
              )}>
                {currentQ.difficulty}
              </span>
            </div>

            <div className="space-y-3">
              {currentQ.options?.map((opt, idx) => {
                const isSelected = answers[currentQ.id] === idx;
                const isCorrectAnswer = idx === currentQ.correctAnswer;
                let optionStyle = "bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-primary-start/30 cursor-pointer";
                
                if (hasAnswered) {
                  if (isCorrectAnswer) {
                    optionStyle = "bg-emerald-50 border-emerald-300 text-emerald-900";
                  } else if (isSelected && !isCorrectAnswer) {
                    optionStyle = "bg-rose-50 border-rose-300 text-rose-900";
                  } else {
                    optionStyle = "bg-slate-50 border-slate-200 opacity-60";
                  }
                }

                return (
                  <motion.button
                    key={idx}
                    whileHover={!hasAnswered ? { scale: 1.01 } : {}}
                    whileTap={!hasAnswered ? { scale: 0.99 } : {}}
                    onClick={() => selectAnswer(currentQ.id, idx)}
                    disabled={hasAnswered}
                    className={cn(
                      "w-full p-4 rounded-2xl border-2 text-left transition-all flex items-center gap-3",
                      optionStyle
                    )}
                  >
                    <span className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0",
                      hasAnswered && isCorrectAnswer ? "bg-emerald-200 text-emerald-700" :
                      hasAnswered && isSelected ? "bg-rose-200 text-rose-700" :
                      "bg-white text-slate-500 shadow-sm"
                    )}>
                      {hasAnswered && isCorrectAnswer ? <CheckCircle2 size={16} /> :
                       hasAnswered && isSelected ? <XCircle size={16} /> :
                       String.fromCharCode(65 + idx)}
                    </span>
                    <span className="font-medium">{opt}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Explanation */}
            <AnimatePresence>
              {showExplanation && hasAnswered && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-6"
                >
                  <div className={cn(
                    "p-4 rounded-2xl border",
                    isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
                  )}>
                    <div className="flex items-center gap-2 mb-2">
                      {isCorrect ? (
                        <><CheckCircle2 size={16} className="text-emerald-600" /><span className="font-bold text-emerald-700 text-sm">Chính xác!</span></>
                      ) : (
                        <><XCircle size={16} className="text-rose-600" /><span className="font-bold text-rose-700 text-sm">Chưa đúng</span></>
                      )}
                    </div>
                    {currentQ.explanation && (
                      <p className="text-sm text-slate-700 italic">{currentQ.explanation}</p>
                    )}
                  </div>

                  <button
                    onClick={nextQuestion}
                    className="mt-4 w-full py-3 gradient-bg text-white rounded-2xl font-bold shadow-lg shadow-primary-start/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    {currentIndex < questions.length - 1 ? (
                      <><span>Câu tiếp theo</span><ArrowRight size={18} /></>
                    ) : (
                      <><Trophy size={18} /><span>Xem kết quả</span></>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // REVIEW
  if (quizState === 'review') {
    const subjectName = data.subjects.find(s => s.id === selectedSubject)?.name || '';
    return (
      <div className="space-y-8 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center space-y-6"
        >
          <div className="w-20 h-20 rounded-full mx-auto flex items-center justify-center shadow-lg" 
            style={{ background: score >= 8 ? '#10b981' : score >= 5 ? '#f59e0b' : '#ef4444' }}>
            <Trophy size={36} className="text-white" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">Kết quả bài thi</h2>
            <p className="text-slate-500">{subjectName}</p>
          </div>

          <div className="text-6xl font-bold" style={{ color: score >= 8 ? '#10b981' : score >= 5 ? '#f59e0b' : '#ef4444' }}>
            {score}
            <span className="text-2xl text-slate-400">/10</span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-2xl font-bold text-emerald-600">{correctCount}</p>
              <p className="text-xs text-slate-500 font-medium">Đúng</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-2xl font-bold text-rose-600">{questions.length - correctCount}</p>
              <p className="text-xs text-slate-500 font-medium">Sai</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl">
              <p className="text-2xl font-bold text-primary-start">{formatTime(timeElapsed)}</p>
              <p className="text-xs text-slate-500 font-medium">Thời gian</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setQuizState('setup')}
              className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} />
              Làm lại
            </button>
            <button
              onClick={startQuiz}
              className="flex-1 py-3 gradient-bg text-white rounded-2xl font-bold shadow-lg shadow-primary-start/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
            >
              <Zap size={18} />
              Bài mới
            </button>
          </div>
        </motion.div>

        {/* Review answers */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Đáp án chi tiết</h3>
          {questions.map((q, i) => {
            const userAnswer = answers[q.id];
            const isCorrectQ = userAnswer === q.correctAnswer;
            return (
              <div key={q.id} className={cn(
                "p-5 rounded-2xl border",
                isCorrectQ ? "bg-emerald-50/50 border-emerald-100" : "bg-rose-50/50 border-rose-100"
              )}>
                <div className="flex items-start gap-3 mb-3">
                  <span className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    isCorrectQ ? "bg-emerald-100 text-emerald-600" : "bg-rose-100 text-rose-600"
                  )}>
                    {isCorrectQ ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  </span>
                  <p className="font-medium text-slate-900 text-sm">{q.content}</p>
                </div>
                <div className="ml-11 space-y-1">
                  {userAnswer !== q.correctAnswer && (
                    <p className="text-xs text-rose-600">Bạn chọn: {String.fromCharCode(65 + (userAnswer as number))}. {q.options?.[userAnswer as number]}</p>
                  )}
                  <p className="text-xs text-emerald-600 font-medium">Đáp án: {String.fromCharCode(65 + (q.correctAnswer as number))}. {q.options?.[q.correctAnswer as number]}</p>
                  {q.explanation && <p className="text-xs text-slate-500 italic mt-1">{q.explanation}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
