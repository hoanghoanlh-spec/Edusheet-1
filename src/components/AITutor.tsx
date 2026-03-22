import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw,
  Copy,
  Check,
  BrainCircuit,
  Lightbulb,
  BookOpen,
  HelpCircle,
  ListChecks
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { callGeminiAI } from '../services/geminiService';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string; // ISO string for serialization
}

const SYSTEM_PROMPT = `Bạn là Trợ lý AI Giáo dục của SmartSheet, chuyên hỗ trợ giáo viên và học sinh Việt Nam. 
Hãy trả lời bằng Tiếng Việt, ngắn gọn, dễ hiểu. Dùng markdown formatting khi phù hợp.
Khi giải thích kiến thức: dùng ví dụ thực tế, phân tích từng bước, highlight công thức quan trọng.
Khi tạo câu hỏi: đánh số rõ ràng, phân loại theo độ khó, kèm đáp án.
Luôn khuyến khích và động viên người học.`;

const QUICK_SUGGESTIONS = [
  { icon: Lightbulb, text: 'Giải thích dễ hiểu về...', prompt: 'Hãy giải thích dễ hiểu cho học sinh cấp 3 về ' },
  { icon: HelpCircle, text: 'Tóm tắt kiến thức...', prompt: 'Hãy tóm tắt ngắn gọn kiến thức chương ' },
  { icon: ListChecks, text: 'Tạo 5 câu hỏi ôn tập...', prompt: 'Tạo 5 câu hỏi trắc nghiệm ôn tập về chủ đề ' },
  { icon: BookOpen, text: 'So sánh giữa...', prompt: 'Hãy so sánh sự giống nhau và khác nhau giữa ' },
];

const STORAGE_KEY = 'smartsheet_ai_chat_history';
const WELCOME_MSG: Message = {
  id: '1',
  role: 'assistant',
  content: 'Xin chào! Tôi là Trợ lý AI của SmartSheet. Tôi có thể giúp bạn:\n- 💡 Giải thích kiến thức\n- 📝 Tạo câu hỏi ôn tập\n- 📖 Tóm tắt bài học\n- 🔍 So sánh khái niệm\n\nBạn cần giúp gì hôm nay?',
  timestamp: new Date().toISOString(),
};

export default function AITutor() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {}
    }
    return [WELCOME_MSG];
  });
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Save chat history to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (customPrompt?: string) => {
    const text = customPrompt || input.trim();
    if (!text || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Build context with system prompt + last 10 messages
    const contextMessages = [...messages.slice(-10), userMessage]
      .map(m => `${m.role === 'user' ? 'Học sinh' : 'Trợ lý'}: ${m.content}`)
      .join('\n\n');

    const fullPrompt = `${SYSTEM_PROMPT}\n\n--- Lịch sử hội thoại ---\n${contextMessages}\n\n--- Trả lời câu hỏi mới nhất ---`;

    const response = await callGeminiAI(fullPrompt);

    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response.error || response.text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const handleReset = () => {
    setMessages([{ ...WELCOME_MSG, timestamp: new Date().toISOString() }]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSuggestion = (prompt: string) => {
    setInput(prompt);
  };

  const showSuggestions = messages.length <= 1 && !isLoading;

  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white shadow-lg shadow-primary-start/20">
            <BrainCircuit size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">Trợ lý AI Thông minh</h2>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-slate-500 font-medium">
                Đang trực tuyến • {messages.length - 1} tin nhắn
              </span>
            </div>
          </div>
        </div>
        <button 
          onClick={handleReset}
          className="p-2 text-slate-400 hover:text-primary-start hover:bg-white rounded-lg transition-all"
          title="Làm mới cuộc trò chuyện"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "flex gap-4",
              msg.role === 'user' ? "flex-row-reverse" : "flex-row"
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-sm",
              msg.role === 'user' ? "bg-primary-start text-white" : "bg-slate-100 text-slate-600"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={cn(
              "max-w-[80%] space-y-2",
              msg.role === 'user' ? "items-end" : "items-start"
            )}>
              <div className={cn(
                "p-4 rounded-2xl text-sm leading-relaxed shadow-sm",
                msg.role === 'user' 
                  ? "bg-primary-start text-white rounded-tr-none" 
                  : "bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100"
              )}>
                <div className="markdown-body prose prose-slate prose-sm max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
              </div>
              <div className={cn(
                "flex items-center gap-2 px-1",
                msg.role === 'user' ? "flex-row-reverse" : "flex-row"
              )}>
                <span className="text-[10px] text-slate-400 font-medium">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {msg.role === 'assistant' && (
                  <button 
                    onClick={() => copyToClipboard(msg.content, msg.id)}
                    className="text-slate-400 hover:text-primary-start transition-colors"
                  >
                    {copiedId === msg.id ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100 flex gap-1">
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 rounded-full bg-slate-300" />
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Suggestions */}
      {showSuggestions && (
        <div className="px-4 pb-2">
          <div className="flex flex-wrap gap-2">
            {QUICK_SUGGESTIONS.map((sug, i) => (
              <button
                key={i}
                onClick={() => handleSuggestion(sug.prompt)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:bg-primary-start/5 hover:border-primary-start/30 hover:text-primary-start transition-all"
              >
                <sug.icon size={12} />
                {sug.text}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-slate-50/50 border-t border-slate-100">
        <div className="relative flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Nhập câu hỏi của bạn tại đây..."
              className="w-full pl-4 pr-12 py-3 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-start/20 focus:border-primary-start transition-all shadow-sm"
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <Sparkles size={18} className="text-primary-start animate-pulse" />
            </div>
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-2xl gradient-bg text-white flex items-center justify-center shadow-lg shadow-primary-start/20 hover:opacity-90 disabled:opacity-50 disabled:shadow-none transition-all"
          >
            <Send size={20} />
          </button>
        </div>
        <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">
          AI có thể đưa ra thông tin chưa chính xác. Hãy kiểm tra lại các thông tin quan trọng.
        </p>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

