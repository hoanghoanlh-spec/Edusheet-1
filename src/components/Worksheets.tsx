import React, { useState, useRef, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Download, 
  Printer, 
  Eye, 
  Trash2,
  FileSearch,
  Sparkles,
  Loader2,
  FileUp,
  Edit2,
  Check,
  X,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import { callGeminiAI, PROMPTS } from '../services/geminiService';
import { exportToDoc, exportToJSON, exportToPPTX } from '../services/exportService';
import { AppData, Subject, Question } from '../types';
import { cn } from '../utils';

interface WorksheetsProps {
  data: AppData;
  onAddQuestions: (questions: Question[]) => void;
  onUpdateQuestion: (updatedQuestion: Question) => void;
  onDeleteQuestion: (id: string) => void;
}

export default function Worksheets({ data, onAddQuestions, onUpdateQuestion, onDeleteQuestion }: WorksheetsProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(data.subjects[0]?.id || '');
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(10);
  const [grade, setGrade] = useState('12');
  const [questionType, setQuestionType] = useState('multiple-choice');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Question>>({});
  const [generateError, setGenerateError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check for prefilled topic from Dashboard navigation
  useEffect(() => {
    const prefilled = localStorage.getItem('smartsheet_prefill_topic');
    if (prefilled) {
      setTopic(prefilled);
      localStorage.removeItem('smartsheet_prefill_topic');
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Hỗ trợ đọc file text thực (txt)
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = ev.target?.result as string;
        setTopic(text.substring(0, 5000)); // Giới hạn 5000 ký tự
        Swal.fire({
          icon: 'success',
          title: 'Đã đọc nội dung file',
          text: `Trích xuất ${text.length} ký tự từ "${file.name}". Bạn có thể chỉnh sửa trước khi tạo câu hỏi.`,
          confirmButtonColor: '#4A90E2',
        });
      };
      reader.readAsText(file);
    } else {
      // Với các file khác, thông báo tính năng sẽ được mở rộng
      Swal.fire({
        icon: 'info',
        title: 'Hỗ trợ file text',
        text: 'Hiện tại hỗ trợ đọc file .txt. Các định dạng PDF, DOCX, hình ảnh sẽ được cập nhật trong phiên bản tới.',
        confirmButtonColor: '#4A90E2',
      });
    }
    // Reset input
    if (e.target) e.target.value = '';
  };

  const handleGenerate = async () => {
    if (!topic.trim()) {
      Swal.fire('Lỗi', 'Vui lòng nhập chủ đề bài học!', 'error');
      return;
    }

    setIsGenerating(true);
    setGenerateError(null);
    const subjectName = data.subjects.find(s => s.id === selectedSubject)?.name || '';
    const prompt = PROMPTS.GENERATE_QUESTIONS(subjectName, grade, topic, count, questionType);
    
    const response = await callGeminiAI(prompt);

    if (response.error) {
      setGenerateError(response.error);
      setIsGenerating(false);
      return;
    }

    try {
      // Extract JSON from response
      let jsonStr = response.text.replace(/```json|```/g, '').trim();
      // Handle potential prefix or postfix text
      const firstBracket = jsonStr.indexOf('[');
      const lastBracket = jsonStr.lastIndexOf(']');
      if (firstBracket !== -1 && lastBracket !== -1) {
        jsonStr = jsonStr.substring(firstBracket, lastBracket + 1);
      }

      const questions: any[] = JSON.parse(jsonStr);
      
      const formattedQuestions: Question[] = questions.map((q, i) => ({
        id: Date.now().toString() + i,
        subjectId: selectedSubject,
        content: q.content,
        type: q.type || 'multiple-choice',
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        difficulty: q.difficulty,
      }));

      onAddQuestions(formattedQuestions);
      
      Swal.fire({
        icon: 'success',
        title: 'Thành công!',
        text: `Đã tạo ${formattedQuestions.length} câu hỏi cho chủ đề ${topic}.`,
        confirmButtonColor: '#4A90E2',
      });
      
      setTopic('');
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      Swal.fire('Lỗi', 'AI trả về định dạng không hợp lệ. Vui lòng thử lại!', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tạo phiếu học tập AI</h1>
          <p className="text-slate-500">Sử dụng AI để tạo nhanh phiếu bài tập từ chủ đề hoặc tài liệu.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Generator Panel */}
        <div className="lg:col-span-1 space-y-6">
          <section className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Sparkles size={20} />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Thiết lập AI</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Môn học</label>
                <select 
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all"
                >
                  {data.subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Khối lớp (1-12)</label>
                <select 
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all"
                >
                  {[...Array(12)].map((_, i) => (
                    <option key={i+1} value={String(i+1)}>Lớp {i+1}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Loại câu hỏi</label>
                <select 
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all"
                >
                  <option value="multiple-choice">Chỉ trắc nghiệm (4 đáp án)</option>
                  <option value="essay">Chỉ tự luận</option>
                  <option value="mixed">Hỗn hợp (Trắc nghiệm + Tự luận)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Chủ đề hoặc Nội dung tài liệu</label>
                <div className="relative">
                  <textarea 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Ví dụ: Đạo hàm của hàm số lượng giác, Định luật bảo toàn cơ năng... hoặc dán nội dung tài liệu vào đây."
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all h-32 resize-none"
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-3 right-3 p-2 bg-white border border-slate-200 rounded-xl text-slate-400 hover:text-primary-start hover:border-primary-start transition-all shadow-sm"
                    title="Tải lên tài liệu"
                  >
                    <FileUp size={18} />
                  </button>
                  <input 
                    type="file" 
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.txt,image/*"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Số lượng câu hỏi: {count}</label>
                <input 
                  type="range" 
                  min="5" 
                  max="20" 
                  step="5"
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-primary-start"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-bold mt-1">
                  <span>5</span>
                  <span>10</span>
                  <span>15</span>
                  <span>20</span>
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className={cn(
                  "w-full py-4 rounded-2xl font-bold transition-all flex items-center justify-center gap-2",
                  generateError 
                    ? "bg-rose-50 text-rose-600 border border-rose-200" 
                    : "gradient-bg text-white shadow-lg shadow-primary-start/20 hover:opacity-90 disabled:opacity-70"
                )}
              >
                {isGenerating ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    Đang tạo câu hỏi...
                  </>
                ) : generateError ? (
                  <>
                    <AlertCircle size={20} />
                    Đã dừng do lỗi
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Tạo phiếu bài tập
                  </>
                )}
              </button>
              
              {generateError && (
                <div className="p-4 bg-rose-50 rounded-2xl border border-rose-100 flex gap-3 text-rose-600 text-sm mt-4">
                  <AlertCircle className="shrink-0" size={18} />
                  <p className="leading-relaxed whitespace-pre-wrap font-mono text-xs">{generateError}</p>
                </div>
              )}
            </div>
          </section>

          <div className="p-6 bg-blue-50 rounded-3xl border border-blue-100 space-y-3">
            <div className="flex items-center gap-2 text-blue-700 font-bold">
              <FileSearch size={18} />
              <h4 className="text-sm">Mẹo nhỏ</h4>
            </div>
            <p className="text-xs text-blue-600 leading-relaxed">
              Bạn có thể dán nội dung văn bản từ tài liệu vào ô "Chủ đề bài học" để AI trích xuất câu hỏi chính xác hơn.
            </p>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 min-h-[600px] flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-lg font-bold text-slate-900">Xem trước phiếu bài tập</h3>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      exportToPPTX(data.questions, `Bài Giảng - ${topic || 'Không tên'}`);
                    }}
                    className="p-2 text-slate-400 hover:text-orange-500 transition-colors" 
                    title="Xuất PowerPoint (.pptx)"
                  >
                    <Download size={20} className="mb-1" />
                    <span className="text-[10px] font-bold block text-center -mt-1">PPTX</span>
                  </button>
                  <button 
                    onClick={() => {
                      exportToDoc(data.questions, `Phiếu bài tập`);
                    }}
                    className="p-2 text-slate-400 hover:text-primary-start transition-colors" 
                    title="Tải xuống Word (.doc)"
                  >
                    <Download size={20} className="mb-1" />
                    <span className="text-[10px] font-bold block text-center -mt-1">DOC</span>
                  </button>
                  <button 
                    onClick={() => {
                      const printContent = data.questions.map((q, i) => {
                        const opts = q.options ? q.options.map((o, idx) => '<p style="margin-left:20px;">' + String.fromCharCode(65 + idx) + '. ' + o + '</p>').join('') : '';
                        return '<div style="margin-bottom:20px;page-break-inside:avoid;"><p><strong>Câu ' + String(i+1) + ':</strong> ' + q.content + '</p>' + opts + '</div>';
                      }).join('');
                      
                      const htmlStr = [
                        '<html><head><title>Phiếu bài tập</title>',
                        '<style>body{font-family:"Arial",sans-serif;padding:40px;max-width:800px;margin:0 auto;}</style>',
                        '</head><body><h2 style="text-align:center;">PHIẾU BÀI TẬP</h2>',
                        '<p style="text-align:center;color:#666;">Tạo bởi SmartSheet AI</p><hr/>',
                        printContent,
                        '</body></html>'
                      ].join('');

                      const printWindow = window.open('', '_blank');
                      if (printWindow) {
                        printWindow.document.write(htmlStr);
                        printWindow.document.close();
                        printWindow.print();
                      }
                    }}
                    className="p-2 text-slate-400 hover:text-primary-start transition-colors" 
                    title="In phiếu bài tập"
                  >
                    <Printer size={20} className="mb-1" />
                    <span className="text-[10px] font-bold block text-center -mt-1">IN</span>
                  </button>
                </div>
            </div>

            {data.questions.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-4">
                <div className="w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                  <FileText size={40} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">Chưa có câu hỏi nào</h4>
                  <p className="text-sm text-slate-500">Hãy sử dụng AI để tạo câu hỏi hoặc tải lên tài liệu của bạn.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                {data.questions.map((q, i) => (
                  <div key={q.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 relative group transition-all">
                    {/* Hành động sửa/xóa */}
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                      <button 
                        onClick={() => {
                          setEditingId(q.id);
                          setEditForm({ ...q });
                        }}
                        className="p-1.5 bg-white text-slate-400 hover:text-blue-500 rounded-lg shadow-sm border border-slate-200" title="Chỉnh sửa"
                      ><Edit2 size={16} /></button>
                      <button 
                        onClick={() => {
                          Swal.fire({
                            title: 'Xóa câu hỏi?',
                            text: "Không thể hoàn tác sau khi xóa!",
                            icon: 'warning',
                            showCancelButton: true,
                            confirmButtonText: 'Xóa',
                            cancelButtonText: 'Hủy'
                          }).then(res => {
                            if(res.isConfirmed) onDeleteQuestion(q.id);
                          });
                        }}
                        className="p-1.5 bg-white text-slate-400 hover:text-rose-500 rounded-lg shadow-sm border border-slate-200" title="Xóa"
                      ><Trash2 size={16} /></button>
                    </div>

                    {editingId === q.id ? (
                      <div className="space-y-4">
                        <textarea 
                          value={editForm.content || ''} 
                          onChange={e => setEditForm({...editForm, content: e.target.value})}
                          className="w-full p-3 border rounded-xl" rows={3}
                        />
                        {q.type === 'multiple-choice' && (
                          <div className="grid grid-cols-2 gap-2">
                            {editForm.options?.map((opt, idx) => (
                              <div key={idx} className="flex gap-2 items-center">
                                <input 
                                  type="radio" name={`correct-${q.id}`} 
                                  checked={editForm.correctAnswer === idx}
                                  onChange={() => setEditForm({...editForm, correctAnswer: idx})}
                                />
                                <input 
                                  className="w-full p-2 border rounded-lg text-sm"
                                  value={opt}
                                  onChange={e => {
                                    const newOpts = [...(editForm.options || [])];
                                    newOpts[idx] = e.target.value;
                                    setEditForm({...editForm, options: newOpts});
                                  }}
                                />
                              </div>
                            ))}
                          </div>
                        )}
                        {(q.type === 'essay' && typeof editForm.correctAnswer === 'string') && (
                          <textarea 
                            value={editForm.correctAnswer as string}
                            onChange={e => setEditForm({...editForm, correctAnswer: e.target.value})}
                            className="w-full p-3 border rounded-xl placeholder:text-slate-400" rows={3}
                            placeholder="Hướng dẫn giải / Đáp án tham khảo"
                          />
                        )}
                        <textarea 
                          value={editForm.explanation || ''} 
                          onChange={e => setEditForm({...editForm, explanation: e.target.value})}
                          className="w-full p-3 border rounded-xl" rows={2} placeholder="Lời giải chi tiết..."
                        />
                        <div className="flex justify-end gap-2">
                          <button onClick={() => setEditingId(null)} className="px-4 py-2 text-slate-600 bg-slate-200 rounded-lg flex items-center gap-1"><X size={16}/> Hủy</button>
                          <button onClick={() => {
                            onUpdateQuestion(editForm as Question);
                            setEditingId(null);
                          }} className="px-4 py-2 text-white bg-primary-start rounded-lg flex items-center gap-1"><Check size={16}/> Lưu</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-4 pr-16">
                          <div className="flex items-start gap-3">
                            <span className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center font-bold text-primary-start shrink-0">
                              {i + 1}
                            </span>
                            <div className="pt-1">
                              <span className={cn(
                                "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md text-white mr-2",
                                q.type === 'essay' ? "bg-purple-500" : "bg-blue-500"
                              )}>
                                {q.type === 'essay' ? 'Tự luận' : 'Trắc nghiệm'}
                              </span>
                              <p className="font-medium text-slate-900 inline">{q.content}</p>
                            </div>
                          </div>
                          <span className={cn(
                            "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0",
                            q.difficulty === 'Dễ' ? "bg-emerald-100 text-emerald-600" :
                            q.difficulty === 'Trung bình' ? "bg-amber-100 text-amber-600" :
                            "bg-rose-100 text-rose-600"
                          )}>
                            {q.difficulty}
                          </span>
                        </div>

                        {q.type === 'multiple-choice' && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-11">
                            {q.options?.map((opt, idx) => (
                              <div key={idx} className="p-3 bg-white rounded-xl border border-slate-200 text-sm text-slate-700">
                                <span className="font-bold text-slate-400 mr-2">{String.fromCharCode(65 + idx)}.</span>
                                {opt}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="pl-11 pt-2">
                          <details className="group/details">
                            <summary className="text-xs font-bold text-primary-start cursor-pointer hover:underline list-none flex items-center gap-1 w-fit">
                              <Eye size={14} />
                              <span className="group-open/details:hidden">Xem đáp án & lời giải</span>
                              <span className="hidden group-open/details:inline">Ẩn đáp án</span>
                            </summary>
                            <div className="mt-3 p-4 bg-white rounded-xl border border-primary-start/20 text-sm space-y-2">
                              {q.type === 'multiple-choice' ? (
                                <p className="font-bold text-emerald-600">Đáp án: {String.fromCharCode(65 + (q.correctAnswer as number))}</p>
                              ) : (
                                <div>
                                  <p className="font-bold text-emerald-600">Hướng dẫn giải / Đáp án:</p>
                                  <p className="text-slate-700 whitespace-pre-wrap">{q.correctAnswer}</p>
                                </div>
                              )}
                              {q.explanation && (
                                <div className="pt-2 border-t border-slate-100 mt-2">
                                  <p className="font-bold text-slate-500 text-xs mb-1">Lời giải chi tiết:</p>
                                  <p className="text-slate-600 italic whitespace-pre-wrap">{q.explanation}</p>
                                </div>
                              )}
                            </div>
                          </details>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
