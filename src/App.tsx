import React, { useState, useEffect } from 'react';
import { Menu, X, Key, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';

import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Subjects from './components/Subjects';
import Worksheets from './components/Worksheets';
import AITutor from './components/AITutor';
import Settings from './components/Settings';
import Analytics from './components/Analytics';
import QuizMode from './components/QuizMode';

import { AppData, Question, Session, Settings as SettingsType, Subject } from './types';
import { INITIAL_DATA } from './constants';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('smartsheet_data');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('smartsheet_data', JSON.stringify(data));
  }, [data]);

  // Dark mode toggle
  useEffect(() => {
    if (data.settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [data.settings.theme]);

  useEffect(() => {
    const key = localStorage.getItem('gemini_api_key');
    if (!key) {
      Swal.fire({
        title: 'Cần thiết lập API Key',
        html: `
          <p class="mb-4 text-sm text-slate-600">Bạn cần một Google Gemini API Key để sử dụng ứng dụng này.</p>
          <div class="text-left text-sm mb-4 space-y-2">
            <p>1. Truy cập <a href="https://aistudio.google.com/api-keys" target="_blank" class="text-blue-600 font-bold hover:underline">Google AI Studio</a></p>
            <p>2. Chọn <strong>Create API Key</strong> và Copy</p>
            <p>3. Dán vào ô bên dưới để bắt đầu:</p>
          </div>
        `,
        input: 'text',
        inputPlaceholder: 'Nhập API Key của bạn...',
        allowOutsideClick: false,
        allowEscapeKey: false,
        confirmButtonText: 'Lưu & Bắt đầu',
        confirmButtonColor: '#4A90E2',
        preConfirm: (value) => {
          if (!value) {
            Swal.showValidationMessage('Vui lòng nhập API Key');
          }
          return value;
        }
      }).then((result) => {
        if (result.isConfirmed) {
          localStorage.setItem('gemini_api_key', result.value);
          setData(prev => ({
            ...prev,
            settings: { ...prev.settings, apiKey: result.value }
          }));
          Swal.fire({
            icon: 'success',
            title: 'Thành công!',
            text: 'Đã lưu API Key.',
            timer: 1500,
            showConfirmButton: false,
          });
        }
      });
    }
  }, []);

  const handleUpdateSettings = (newSettings: SettingsType) => {
    setData(prev => ({ ...prev, settings: newSettings }));
  };

  const handleAddQuestions = (newQuestions: Question[]) => {
    setData(prev => ({
      ...prev,
      questions: [...newQuestions, ...prev.questions], // Changed order to put new questions first
      subjects: prev.subjects.map(s => 
        s.id === newQuestions[0].subjectId 
          ? { ...s, questionsCount: s.questionsCount + newQuestions.length }
          : s
      )
    }));
  };

  const handleAddSubject = (subject: Subject) => {
    setData(prev => ({
      ...prev,
      subjects: [...prev.subjects, subject],
    }));
  };

  const handleDeleteSubject = (subjectId: string) => {
    Swal.fire({
      title: 'Xóa môn học?',
      text: 'Tất cả câu hỏi thuộc môn này cũng sẽ bị xóa!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        setData(prev => ({
          ...prev,
          subjects: prev.subjects.filter(s => s.id !== subjectId),
          questions: prev.questions.filter(q => q.subjectId !== subjectId),
          sessions: prev.sessions.filter(s => s.subjectId !== subjectId),
        }));
      }
    });
  };

  const handleNavigateToWorksheet = (topic: string) => {
    setActiveTab('worksheets');
    // Store topic for Worksheets to pick up
    localStorage.setItem('smartsheet_prefill_topic', topic);
  };

  const handleUpdateQuestion = (updatedQuestion: Question) => {
    setData(prev => ({
      ...prev,
      questions: prev.questions.map(q => q.id === updatedQuestion.id ? updatedQuestion : q)
    }));
  };

  const handleDeleteQuestion = (id: string) => {
    setData(prev => ({
      ...prev,
      questions: prev.questions.filter(q => q.id !== id)
    }));
  };

  const handleSaveSession = (session: Session) => {
    setData(prev => {
      const newSessions = [...prev.sessions, session];
      const totalScore = newSessions.reduce((sum, s) => sum + s.score, 0);
      return {
        ...prev,
        sessions: newSessions,
        progress: {
          ...prev.progress,
          totalAttempts: newSessions.length,
          averageScore: Math.round((totalScore / newSessions.length) * 10) / 10,
        },
      };
    });
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartsheet-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        setData(importedData);
        Swal.fire('Thành công', 'Dữ liệu đã được khôi phục!', 'success');
      } catch (err) {
        Swal.fire('Lỗi', 'File không hợp lệ!', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleClearData = () => {
    Swal.fire({
      title: 'Bạn có chắc chắn?',
      text: "Hành động này sẽ xóa toàn bộ dữ liệu và không thể hoàn tác!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Xóa ngay',
      cancelButtonText: 'Hủy'
    }).then((result) => {
      if (result.isConfirmed) {
        setData(INITIAL_DATA);
        localStorage.removeItem('smartsheet_data');
        Swal.fire('Đã xóa!', 'Dữ liệu của bạn đã được làm mới.', 'success');
      }
    });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard data={data} onNavigateToWorksheet={handleNavigateToWorksheet} />;
      case 'subjects':
        return <Subjects data={data} onSelectSubject={(s) => {
          setActiveTab('worksheets');
        }} onAddSubject={handleAddSubject} onDeleteSubject={handleDeleteSubject} />;
      case 'worksheets':
        return <Worksheets 
          data={data} 
          onAddQuestions={handleAddQuestions} 
          onUpdateQuestion={handleUpdateQuestion}
          onDeleteQuestion={handleDeleteQuestion}
        />;
      case 'ai-tutor':
        return <AITutor />;
      case 'quiz-mode':
        return <QuizMode data={data} onSaveSession={handleSaveSession} />;
      case 'analytics':
        return <Analytics data={data} />;
      case 'settings':
        return (
          <Settings 
            settings={data.settings} 
            onUpdateSettings={handleUpdateSettings}
            onExportData={handleExportData}
            onImportData={handleImportData}
            onClearData={handleClearData}
          />
        );
      default:
        return <Dashboard data={data} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="p-2 text-slate-500 hover:bg-slate-50 rounded-lg lg:hidden"
            >
              <Menu size={24} />
            </button>
            <div className="hidden lg:block">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest">
                {activeTab.replace('-', ' ')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={() => setActiveTab('settings')}
              className="hidden md:flex flex-col items-end group"
            >
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 text-slate-700 rounded-full text-xs font-bold border border-slate-200 group-hover:bg-slate-100 transition-colors">
                <Key size={14} className="text-primary-start" />
                Settings (API Key)
              </div>
              <span className="text-[10px] font-bold text-red-500 mt-1 animate-pulse">Lấy API key để sử dụng app</span>
            </button>
            <div className="w-px h-6 bg-slate-200 hidden md:block" />
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-slate-900">Hoàng Hoán</p>
                <p className="text-[10px] text-slate-500 font-medium">Giáo viên cao cấp</p>
              </div>
              <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold shadow-lg shadow-primary-start/20">
                HH
              </div>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                {renderContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
