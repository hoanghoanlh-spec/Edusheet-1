import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const FALLBACK_MODELS = ['gemini-3-flash-preview', 'gemini-3-pro-preview', 'gemini-2.5-flash'];

export interface AIResponse {
  text: string;
  error?: string;
}

function getModelOrder(): string[] {
  const saved = localStorage.getItem('smartsheet_data');
  if (saved) {
    try {
      const data = JSON.parse(saved);
      const selected = data?.settings?.selectedModel;
      if (selected) {
        // Đặt model user chọn lên đầu, giữ các model còn lại làm fallback
        const others = FALLBACK_MODELS.filter(m => m !== selected);
        return [selected, ...others];
      }
    } catch {}
  }
  return FALLBACK_MODELS;
}

export async function callGeminiAI(prompt: string, modelIndex = 0): Promise<AIResponse> {
  const apiKey = localStorage.getItem('gemini_api_key');
  if (!apiKey) {
    return { text: '', error: 'Vui lòng nhập API Key trong phần cài đặt!' };
  }

  const models = getModelOrder();

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: models[modelIndex],
      contents: prompt,
    });

    return { text: response.text || '' };
  } catch (error: any) {
    console.error(`Error with model ${models[modelIndex]}:`, error);
    
    // Fallback logic
    if (modelIndex < models.length - 1) {
      return callGeminiAI(prompt, modelIndex + 1);
    }
    
    return { 
      text: '', 
      error: error?.message || 'Lỗi kết nối API. Vui lòng kiểm tra lại API Key hoặc kết nối mạng.' 
    };
  }
}

export const PROMPTS = {
  GENERATE_QUESTIONS: (subject: string, grade: string, topic: string, count: number, type: string) => `
    Hãy đóng vai một chuyên gia giáo dục theo chương trình GDPT 2018 của Việt Nam.
    Tạo ${count} câu hỏi cho môn ${subject}, lớp ${grade}, chủ đề: ${topic}.
    Yêu cầu:
    - Bám sát chương trình.
    - Loại câu hỏi cần tạo: ${type === 'mixed' ? 'Kết hợp cả Trắc nghiệm và Tự luận' : type === 'multiple-choice' ? 'Chỉ Trắc nghiệm (có 4 đáp án A, B, C, D)' : 'Chỉ Tự luận'}.
    - Với Trắc nghiệm: Cung cấp đáp án đúng ở dạng số nguyên (0, 1, 2, 3 tương ứng A, B, C, D) và lời giải chi tiết.
    - Với Tự luận: Không cần mảng options, correctAnswer là tham khảo/hướng dẫn giải, explanation là gợi ý đáp án.
    - Định dạng trả về phải LÀ MỘT MẢNG JSON, ví dụ: 
      [
        { "content": "câu hỏi trắc nghiệm", "type": "multiple-choice", "options": ["A", "B", "C", "D"], "correctAnswer": 0, "explanation": "lời giải", "difficulty": "Dễ/Trung bình/Khó" },
        { "content": "câu hỏi tự luận", "type": "essay", "correctAnswer": "hướng dẫn giải chi tiết", "explanation": "gợi ý cách làm", "difficulty": "Dễ/Trung bình/Khó" }
      ]
    Chỉ trả về chuỗi JSON hợp lệ, không kèm markdown \`\`\`json hay văn bản mở đầu/kết thúc.
  `,
  EXPLAIN_CONCEPT: (concept: string) => `
    Giải thích khái niệm "${concept}" một cách dễ hiểu cho học sinh trung học phổ thông. 
    Sử dụng ví dụ thực tế và định dạng Markdown.
  `,
  ANALYZE_PROGRESS: (data: string) => `
    Dựa trên dữ liệu học tập sau: ${data}.
    Hãy phân tích điểm mạnh, điểm yếu và đề xuất lộ trình học tập cá nhân hóa cho học sinh này.
    Trả về định dạng Markdown.
  `
};
