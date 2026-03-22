import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Clock, 
  Target,
  BookOpen,
  Award,
  Sparkles,
  Loader2
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  RadialLinearScale,
  Filler,
} from 'chart.js';
import { Bar, Doughnut, Radar, Line } from 'react-chartjs-2';
import { AppData } from '../types';
import { callGeminiAI, PROMPTS } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsProps {
  data: AppData;
}

export default function Analytics({ data }: AnalyticsProps) {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Tính toán thống kê
  const totalQuestions = data.questions.length;
  const totalSessions = data.sessions.length;
  const totalTime = data.sessions.reduce((acc, s) => acc + s.timeSpent, 0);
  const avgTime = totalSessions > 0 ? Math.round(totalTime / totalSessions) : 0;

  // Đếm câu hỏi theo độ khó
  const difficultyCount = {
    'Dễ': data.questions.filter(q => q.difficulty === 'Dễ').length,
    'Trung bình': data.questions.filter(q => q.difficulty === 'Trung bình').length,
    'Khó': data.questions.filter(q => q.difficulty === 'Khó').length,
  };

  // Đếm câu hỏi theo môn
  const questionsBySubject = data.subjects.map(s => ({
    name: s.name,
    count: data.questions.filter(q => q.subjectId === s.id).length,
    sessions: data.sessions.filter(ss => ss.subjectId === s.id).length,
    avgScore: (() => {
      const subSessions = data.sessions.filter(ss => ss.subjectId === s.id);
      return subSessions.length > 0 
        ? subSessions.reduce((acc, ss) => acc + ss.score, 0) / subSessions.length 
        : 0;
    })(),
  }));

  // Radar chart: điểm trung bình theo môn
  const radarData = {
    labels: questionsBySubject.map(q => q.name),
    datasets: [{
      label: 'Điểm trung bình',
      data: questionsBySubject.map(q => q.avgScore),
      backgroundColor: 'rgba(74, 144, 226, 0.15)',
      borderColor: '#4A90E2',
      borderWidth: 2,
      pointBackgroundColor: '#4A90E2',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
    }],
  };

  // Bar chart: số bài thi theo môn
  const sessionsBarData = {
    labels: questionsBySubject.map(q => q.name),
    datasets: [{
      label: 'Số bài thi',
      data: questionsBySubject.map(q => q.sessions),
      backgroundColor: ['#3b82f6', '#a855f7', '#10b981', '#f43f5e', '#f59e0b'],
      borderRadius: 8,
    }],
  };

  // Line chart: xu hướng điểm số theo thời gian
  const scoreLineData = {
    labels: data.sessions.map(s => s.date),
    datasets: [{
      label: 'Điểm số',
      data: data.sessions.map(s => s.score),
      borderColor: '#4A90E2',
      backgroundColor: 'rgba(74, 144, 226, 0.1)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#4A90E2',
      pointBorderColor: '#fff',
      pointBorderWidth: 2,
      pointRadius: 5,
    }],
  };

  // Doughnut: phân bổ độ khó
  const difficultyDoughnut = {
    labels: ['Dễ', 'Trung bình', 'Khó'],
    datasets: [{
      data: [difficultyCount['Dễ'], difficultyCount['Trung bình'], difficultyCount['Khó']],
      backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
      borderWidth: 0,
    }],
  };

  const handleAIAnalysis = async () => {
    setIsAnalyzing(true);
    const dataStr = JSON.stringify({
      sessions: data.sessions,
      progress: data.progress,
      totalQuestions,
      questionsBySubject: questionsBySubject.map(q => ({ name: q.name, count: q.count, avgScore: q.avgScore })),
    });
    const response = await callGeminiAI(PROMPTS.ANALYZE_PROGRESS(dataStr));
    setAiAnalysis(response.error || response.text);
    setIsAnalyzing(false);
  };

  const stats = [
    { label: 'Tổng câu hỏi', value: totalQuestions, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Tổng bài thi', value: totalSessions, icon: Target, color: 'text-purple-600', bg: 'bg-purple-100' },
    { label: 'Điểm TB', value: data.progress.averageScore.toFixed(1), icon: Award, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'TB thời gian/bài', value: `${Math.floor(avgTime / 60)}p${avgTime % 60}s`, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Thống kê chi tiết</h1>
          <p className="text-slate-500">Phân tích dữ liệu học tập và hiệu suất giảng dạy.</p>
        </div>
        <button
          onClick={handleAIAnalysis}
          disabled={isAnalyzing}
          className="flex items-center gap-2 px-5 py-2.5 gradient-bg text-white rounded-xl shadow-lg shadow-primary-start/20 hover:opacity-90 disabled:opacity-70 transition-all font-medium"
        >
          {isAnalyzing ? (
            <><Loader2 size={18} className="animate-spin" /> Đang phân tích...</>
          ) : (
            <><Sparkles size={18} /> Phân tích bằng AI</>
          )}
        </button>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4"
          >
            <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", stat.bg)}>
              <stat.icon className={stat.color} size={24} />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* AI Analysis */}
      {aiAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Sparkles size={20} />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Phân tích AI</h3>
          </div>
          <div className="prose prose-slate prose-sm max-w-none">
            <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
          </div>
        </motion.div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Xu hướng điểm số</h3>
          <div className="h-64">
            {data.sessions.length > 0 ? (
              <Line data={scoreLineData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm">Chưa có dữ liệu bài thi</div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Điểm trung bình theo môn</h3>
          <div className="h-64">
            <Radar data={radarData} options={{ maintainAspectRatio: false, scales: { r: { min: 0, max: 10 } } }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Số bài thi theo môn học</h3>
          <div className="h-64">
            <Bar data={sessionsBarData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Phân bổ độ khó</h3>
          <div className="h-64 flex items-center justify-center">
            {totalQuestions > 0 ? (
              <Doughnut data={difficultyDoughnut} options={{ maintainAspectRatio: false }} />
            ) : (
              <div className="text-slate-400 text-sm">Chưa có câu hỏi</div>
            )}
          </div>
        </div>
      </div>

      {/* Bảng chi tiết */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-semibold mb-6">Chi tiết theo môn học</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="text-left py-3 px-4 font-semibold text-slate-600">Môn học</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Câu hỏi</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Bài thi</th>
                <th className="text-center py-3 px-4 font-semibold text-slate-600">Điểm TB</th>
              </tr>
            </thead>
            <tbody>
              {questionsBySubject.map((sub, i) => (
                <tr key={i} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-slate-900">{sub.name}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{sub.count}</td>
                  <td className="py-3 px-4 text-center text-slate-600">{sub.sessions}</td>
                  <td className="py-3 px-4 text-center">
                    <span className={cn(
                      "px-2 py-1 rounded-full text-xs font-bold",
                      sub.avgScore >= 8 ? "bg-emerald-100 text-emerald-600" :
                      sub.avgScore >= 5 ? "bg-amber-100 text-amber-600" :
                      sub.avgScore > 0 ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-400"
                    )}>
                      {sub.avgScore > 0 ? sub.avgScore.toFixed(1) : '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
