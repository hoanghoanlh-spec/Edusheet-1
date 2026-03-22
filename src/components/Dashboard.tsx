import React from 'react';
import { 
  Users, 
  BookOpen, 
  CheckCircle2, 
  Clock,
  TrendingUp,
  AlertCircle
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
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { AppData } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardProps {
  data: AppData;
  onNavigateToWorksheet?: (topic: string) => void;
}

export default function Dashboard({ data, onNavigateToWorksheet }: DashboardProps) {
  const stats = [
    { label: 'Tổng bài tập', value: data.sessions.length, icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-100' },
    { label: 'Điểm trung bình', value: data.progress.averageScore.toFixed(1), icon: TrendingUp, color: 'text-emerald-600', bg: 'bg-emerald-100' },
    { label: 'Chuỗi ngày học', value: data.progress.streakDays, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-100' },
    { label: 'Chủ đề cần cải thiện', value: data.progress.weakTopics.length, icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-100' },
  ];

  const lineData = {
    labels: data.sessions.map(s => s.date),
    datasets: [
      {
        label: 'Điểm số',
        data: data.sessions.map(s => s.score),
        borderColor: '#4A90E2',
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const barData = {
    labels: data.subjects.map(s => s.name),
    datasets: [
      {
        label: 'Số lượng câu hỏi',
        data: data.subjects.map(s => s.questionsCount),
        backgroundColor: [
          '#3b82f6', '#a855f7', '#10b981', '#f43f5e', '#f59e0b'
        ],
        borderRadius: 8,
      },
    ],
  };

  // Dùng data thực từ questions thay vì data cứng
  const easyCount = data.questions.filter(q => q.difficulty === 'Dễ').length;
  const mediumCount = data.questions.filter(q => q.difficulty === 'Trung bình').length;
  const hardCount = data.questions.filter(q => q.difficulty === 'Khó').length;
  const hasQuestions = data.questions.length > 0;

  const doughnutData = {
    labels: ['Dễ', 'Trung bình', 'Khó'],
    datasets: [
      {
        data: hasQuestions ? [easyCount, mediumCount, hardCount] : [1, 1, 1],
        backgroundColor: hasQuestions ? ['#10b981', '#f59e0b', '#ef4444'] : ['#e2e8f0', '#e2e8f0', '#e2e8f0'],
        borderWidth: 0,
      },
    ],
  };

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Chào mừng trở lại, Giáo viên! 👋</h1>
        <p className="text-slate-500">Dưới đây là tổng quan về tiến độ và kho học liệu của bạn.</p>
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Xu hướng điểm số</h3>
          <div className="h-64">
            <Line data={lineData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Kho câu hỏi theo môn học</h3>
          <div className="h-64">
            <Bar data={barData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } } }} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Chủ đề cần lưu ý</h3>
          <div className="space-y-4">
            {data.progress.weakTopics.length > 0 ? data.progress.weakTopics.map((topic, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-rose-50 rounded-xl border border-rose-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-600">
                    <AlertCircle size={16} />
                  </div>
                  <span className="font-medium text-rose-900">{topic}</span>
                </div>
                <button 
                  onClick={() => onNavigateToWorksheet?.(topic)}
                  className="text-sm font-semibold text-rose-600 hover:underline"
                >
                  Tạo bài tập bổ trợ
                </button>
              </div>
            )) : (
              <div className="text-center py-8 text-slate-400 text-sm">
                Chưa có chủ đề nào cần cải thiện. Tuyệt vời!
              </div>
            )}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-6">Phân bổ độ khó</h3>
          <div className="h-64 flex items-center justify-center">
            <Doughnut data={doughnutData} options={{ maintainAspectRatio: false }} />
          </div>
          {!hasQuestions && (
            <p className="text-center text-xs text-slate-400 mt-2">Chưa có câu hỏi nào</p>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

