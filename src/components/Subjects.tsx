import React, { useState } from 'react';
import { 
  Calculator, 
  Zap, 
  Beaker, 
  Dna, 
  Cpu, 
  Plus, 
  FileUp,
  ChevronRight,
  Search,
  BookOpen,
  Trash2
} from 'lucide-react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import { AppData, Subject } from '../types';

interface SubjectsProps {
  data: AppData;
  onSelectSubject: (subject: Subject) => void;
  onAddSubject?: (subject: Subject) => void;
  onDeleteSubject?: (subjectId: string) => void;
}

const ICON_OPTIONS = [
  { value: 'Calculator', label: '🧮 Toán' },
  { value: 'Zap', label: '⚡ Vật lý' },
  { value: 'Beaker', label: '🧪 Hóa học' },
  { value: 'Dna', label: '🧬 Sinh học' },
  { value: 'Cpu', label: '💻 Tin học' },
  { value: 'BookOpen', label: '📖 Khác' },
];

const COLOR_OPTIONS = [
  'bg-blue-500', 'bg-purple-500', 'bg-emerald-500', 'bg-rose-500', 
  'bg-amber-500', 'bg-cyan-500', 'bg-indigo-500', 'bg-pink-500',
];

export default function Subjects({ data, onSelectSubject, onAddSubject, onDeleteSubject }: SubjectsProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Calculator': return <Calculator size={24} />;
      case 'Zap': return <Zap size={24} />;
      case 'Beaker': return <Beaker size={24} />;
      case 'Dna': return <Dna size={24} />;
      case 'Cpu': return <Cpu size={24} />;
      default: return <BookOpen size={24} />;
    }
  };

  const filteredSubjects = data.subjects.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddSubject = async () => {
    const { value: formValues } = await Swal.fire({
      title: 'Thêm môn học mới',
      html: `
        <div style="text-align:left;display:flex;flex-direction:column;gap:12px;">
          <div>
            <label style="font-size:13px;font-weight:600;color:#475569;display:block;margin-bottom:4px;">Tên môn học</label>
            <input id="swal-name" class="swal2-input" placeholder="VD: Lịch sử" style="margin:0;width:100%;box-sizing:border-box;">
          </div>
          <div>
            <label style="font-size:13px;font-weight:600;color:#475569;display:block;margin-bottom:4px;">Biểu tượng</label>
            <select id="swal-icon" class="swal2-select" style="margin:0;width:100%;box-sizing:border-box;">
              ${ICON_OPTIONS.map(i => `<option value="${i.value}">${i.label}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:13px;font-weight:600;color:#475569;display:block;margin-bottom:4px;">Màu sắc</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;" id="swal-colors">
              ${COLOR_OPTIONS.map((c, idx) => `
                <label style="cursor:pointer;">
                  <input type="radio" name="color" value="${c}" ${idx === 0 ? 'checked' : ''} style="display:none;">
                  <div style="width:32px;height:32px;border-radius:8px;border:3px solid transparent;" class="color-swatch" data-color="${c}"></div>
                </label>
              `).join('')}
            </div>
          </div>
        </div>
      `,
      confirmButtonText: 'Thêm môn học',
      confirmButtonColor: '#4A90E2',
      showCancelButton: true,
      cancelButtonText: 'Hủy',
      didOpen: () => {
        // Apply TW-like colors to swatches
        const colorMap: Record<string, string> = {
          'bg-blue-500': '#3b82f6', 'bg-purple-500': '#a855f7', 'bg-emerald-500': '#10b981',
          'bg-rose-500': '#f43f5e', 'bg-amber-500': '#f59e0b', 'bg-cyan-500': '#06b6d4',
          'bg-indigo-500': '#6366f1', 'bg-pink-500': '#ec4899',
        };
        document.querySelectorAll('.color-swatch').forEach((el: any) => {
          const c = el.dataset.color;
          el.style.backgroundColor = colorMap[c] || '#3b82f6';
          const input = el.parentElement?.querySelector('input') as HTMLInputElement;
          if (input?.checked) el.style.borderColor = '#1e293b';
          el.addEventListener('click', () => {
            document.querySelectorAll('.color-swatch').forEach((s: any) => s.style.borderColor = 'transparent');
            el.style.borderColor = '#1e293b';
          });
        });
      },
      preConfirm: () => {
        const name = (document.getElementById('swal-name') as HTMLInputElement)?.value;
        const icon = (document.getElementById('swal-icon') as HTMLSelectElement)?.value;
        const colorInput = document.querySelector('input[name="color"]:checked') as HTMLInputElement;
        // Find the clicked one
        const selectedSwatch = document.querySelector('.color-swatch[style*="border-color: rgb(30, 41, 59)"]') as HTMLElement;
        const color = selectedSwatch?.dataset.color || colorInput?.value || 'bg-blue-500';
        
        if (!name?.trim()) {
          Swal.showValidationMessage('Vui lòng nhập tên môn học!');
          return;
        }
        return { name: name.trim(), icon, color };
      }
    });

    if (formValues) {
      const newSubject: Subject = {
        id: Date.now().toString(),
        name: formValues.name,
        icon: formValues.icon,
        questionsCount: 0,
        color: formValues.color,
      };
      onAddSubject?.(newSubject);
      Swal.fire({ icon: 'success', title: `Đã thêm "${formValues.name}"!`, timer: 1500, showConfirmButton: false });
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Môn học & Chủ đề</h1>
          <p className="text-slate-500">Quản lý kho câu hỏi và học liệu theo từng môn học.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Tìm kiếm môn học..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all w-full md:w-64"
            />
          </div>
          <button 
            onClick={handleAddSubject}
            className="flex items-center gap-2 px-4 py-2 gradient-bg text-white rounded-xl shadow-lg shadow-primary-start/20 hover:opacity-90 transition-all font-medium whitespace-nowrap"
          >
            <Plus size={20} />
            Thêm môn học
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSubjects.map((subject, index) => (
          <motion.div
            key={subject.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-primary-start/20 transition-all cursor-pointer relative overflow-hidden"
          >
            <div className={cn("absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 rounded-full opacity-10 transition-transform group-hover:scale-110", subject.color)} />
            
            {/* Delete button */}
            <button
              onClick={(e) => { e.stopPropagation(); onDeleteSubject?.(subject.id); }}
              className="absolute top-3 right-3 p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 z-10"
              title="Xóa môn học"
            >
              <Trash2 size={14} />
            </button>

            <div onClick={() => onSelectSubject(subject)}>
              <div className="flex items-start justify-between mb-6">
                <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg", subject.color)}>
                  {getIcon(subject.icon)}
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-slate-900">{subject.questionsCount}</p>
                  <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Câu hỏi</p>
                </div>
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-2">{subject.name}</h3>
              <p className="text-sm text-slate-500 mb-6">Chương trình GDPT 2018 - Kết nối tri thức</p>

              <div className="flex items-center justify-between">
                <div className="flex -space-x-2">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400">
                      L{9+i}
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1 text-primary-start font-semibold text-sm group-hover:gap-2 transition-all">
                  Chi tiết <ChevronRight size={16} />
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {/* Upload Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: filteredSubjects.length * 0.05 }}
          className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center gap-4 hover:bg-slate-100 hover:border-primary-start/40 transition-all cursor-pointer group"
        >
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-slate-400 group-hover:text-primary-start shadow-sm transition-colors">
            <FileUp size={32} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">Tải lên tài liệu</h3>
            <p className="text-sm text-slate-500">PDF, Word hoặc Hình ảnh để AI tạo câu hỏi</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

