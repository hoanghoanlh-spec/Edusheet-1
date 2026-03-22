import React, { useState } from 'react';
import { 
  Key, 
  Eye, 
  EyeOff, 
  Save, 
  Download, 
  Upload, 
  Trash2,
  CheckCircle2,
  Info,
  ExternalLink
} from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { Settings as SettingsType } from '../types';

interface SettingsProps {
  settings: SettingsType;
  onUpdateSettings: (settings: SettingsType) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onClearData: () => void;
}

export default function Settings({ settings, onUpdateSettings, onExportData, onImportData, onClearData }: SettingsProps) {
  const [showKey, setShowKey] = useState(false);
  const [apiKey, setApiKey] = useState(settings.apiKey);

  const handleSaveKey = () => {
    onUpdateSettings({ ...settings, apiKey });
    localStorage.setItem('gemini_api_key', apiKey);
    Swal.fire({
      icon: 'success',
      title: 'Đã lưu API Key',
      text: 'Bây giờ bạn có thể sử dụng các tính năng AI!',
      confirmButtonColor: '#4A90E2',
    });
  };

  const MODELS = [
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash (Nhanh & Hiệu quả)' },
    { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro (Thông minh nhất)' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash (Ổn định)' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-900">Cài đặt hệ thống</h1>
        <p className="text-slate-500">Cấu hình API Key và quản lý dữ liệu ứng dụng.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left Column: API Settings */}
        <div className="md:col-span-2 space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <Key size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Cấu hình Gemini AI</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Google Gemini API Key</label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Nhập API Key của bạn..."
                    className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all"
                  />
                  <button
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showKey ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
                <div className="mt-3 p-4 bg-blue-50 rounded-2xl border border-blue-100 flex gap-3">
                  <Info className="text-blue-500 shrink-0" size={18} />
                  <p className="text-xs text-blue-700 leading-relaxed">
                    Bạn có thể lấy API Key miễn phí tại <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="font-bold underline inline-flex items-center gap-1">Google AI Studio <ExternalLink size={10} /></a>. Key này được lưu an toàn trong trình duyệt của bạn.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Mô hình AI mặc định</label>
                <select
                  value={settings.selectedModel}
                  onChange={(e) => onUpdateSettings({ ...settings, selectedModel: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all"
                >
                  {MODELS.map(model => (
                    <option key={model.id} value={model.id}>{model.name}</option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSaveKey}
                className="w-full py-3 gradient-bg text-white rounded-2xl font-bold shadow-lg shadow-primary-start/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <Save size={20} />
                Lưu cấu hình
              </button>
            </div>
          </section>

          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Tùy chọn ứng dụng</h3>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-900">Âm thanh thông báo</p>
                  <p className="text-xs text-slate-500">Phát âm thanh khi hoàn thành bài tập</p>
                </div>
                <button 
                  onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all relative",
                    settings.soundEnabled ? "bg-primary-start" : "bg-slate-300"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                    settings.soundEnabled ? "left-7" : "left-1"
                  )} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-900">Tự động lưu</p>
                  <p className="text-xs text-slate-500">Lưu tiến độ làm bài sau mỗi câu hỏi</p>
                </div>
                <button 
                  onClick={() => onUpdateSettings({ ...settings, autoSave: !settings.autoSave })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all relative",
                    settings.autoSave ? "bg-primary-start" : "bg-slate-300"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                    settings.autoSave ? "left-7" : "left-1"
                  )} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div>
                  <p className="font-bold text-slate-900">Chế độ tối</p>
                  <p className="text-xs text-slate-500">Giao diện tối bảo vệ mắt</p>
                </div>
                <button 
                  onClick={() => onUpdateSettings({ ...settings, theme: settings.theme === 'dark' ? 'light' : 'dark' })}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all relative",
                    settings.theme === 'dark' ? "bg-primary-start" : "bg-slate-300"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                    settings.theme === 'dark' ? "left-7" : "left-1"
                  )} />
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Data Management */}
        <div className="space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-lg font-bold text-slate-900">Quản lý dữ liệu</h3>
            
            <div className="space-y-3">
              <button 
                onClick={onExportData}
                className="w-full p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl flex items-center gap-3 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-primary-start shadow-sm transition-colors">
                  <Download size={20} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-slate-900 text-sm">Xuất dữ liệu</p>
                  <p className="text-[10px] text-slate-500">Tải về file JSON dự phòng</p>
                </div>
              </button>

              <label className="w-full p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl flex items-center gap-3 transition-all group cursor-pointer">
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-primary-start shadow-sm transition-colors">
                  <Upload size={20} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-slate-900 text-sm">Nhập dữ liệu</p>
                  <p className="text-[10px] text-slate-500">Khôi phục từ file JSON</p>
                </div>
                <input 
                  type="file" 
                  accept=".json" 
                  className="hidden" 
                  onChange={(e) => e.target.files?.[0] && onImportData(e.target.files[0])}
                />
              </label>

              <button 
                onClick={onClearData}
                className="w-full p-4 bg-rose-50 hover:bg-rose-100 border border-rose-100 rounded-2xl flex items-center gap-3 transition-all group"
              >
                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 group-hover:text-rose-500 shadow-sm transition-colors">
                  <Trash2 size={20} />
                </div>
                <div className="text-left">
                  <p className="font-bold text-rose-900 text-sm">Xóa tất cả</p>
                  <p className="text-[10px] text-rose-500">Xóa vĩnh viễn mọi dữ liệu</p>
                </div>
              </button>
            </div>
          </section>

          <div className="p-6 rounded-3xl gradient-bg text-white space-y-4 shadow-xl shadow-primary-start/20">
            <h4 className="font-bold">SmartSheet AI v1.0</h4>
            <p className="text-xs opacity-80 leading-relaxed">
              Ứng dụng được thiết kế để tối ưu hóa việc tạo học liệu và cá nhân hóa giáo dục.
            </p>
            <div className="pt-2 border-t border-white/20">
              <p className="text-[10px] font-medium opacity-60">© 2024 SmartSheet Education</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
