import { Question } from '../types';
import pptxgen from 'pptxgenjs';

/**
 * Xuất phiếu bài tập ra file .doc (HTML-based, mở được bằng Word/LibreOffice)
 */
export function exportToDoc(questions: Question[], title?: string) {
  const docTitle = title || 'Phiếu bài tập';
  const date = new Date().toLocaleDateString('vi-VN');

  const questionsHtml = questions.map((q, i) => {
    if (q.type === 'multiple-choice' && q.options) {
      const optionsHtml = q.options.map((opt, idx) => 
        `<p style="margin:4px 0 4px 24px;">${String.fromCharCode(65 + idx)}. ${opt}</p>`
      ).join('');
      return `
        <div style="margin-bottom:16px;">
          <p style="margin:8px 0;"><b>Câu ${i + 1}</b> <i style="color:#888;">(${q.difficulty})</i>: ${q.content}</p>
          ${optionsHtml}
        </div>`;
    }
    return `
      <div style="margin-bottom:16px;">
        <p style="margin:8px 0;"><b>Câu ${i + 1}</b> <i style="color:#888;">(${q.difficulty})</i>: ${q.content}</p>
        <p style="margin:4px 0 4px 24px; border-bottom: 1px dotted #ccc; height: 60px;"></p>
      </div>`;
  }).join('');

  // Đáp án
  const answersHtml = questions
    .filter(q => q.type === 'multiple-choice' && q.correctAnswer !== undefined)
    .map((q, i) => {
      const idx = questions.indexOf(q);
      return `<span style="margin-right:16px;"><b>Câu ${idx + 1}</b>: ${String.fromCharCode(65 + (q.correctAnswer as number))}</span>`;
    }).join('');

  const htmlContent = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office"
          xmlns:w="urn:schemas-microsoft-com:office:word"
          xmlns="http://www.w3.org/TR/REC-html40">
    <head>
      <meta charset="utf-8">
      <title>${docTitle}</title>
      <style>
        body { font-family: 'Times New Roman', serif; font-size: 13pt; line-height: 1.5; margin: 40px; }
        h1 { text-align: center; font-size: 16pt; margin-bottom: 4px; }
        h2 { text-align: center; font-size: 13pt; font-weight: normal; color: #666; margin-top: 0; }
        .header-line { border-top: 2px solid #333; margin: 16px 0; }
        .footer { margin-top: 32px; font-size: 10pt; color: #888; text-align: center; }
        .answers { margin-top: 24px; padding: 12px; background: #f5f5f5; border: 1px solid #ddd; }
        @page { size: A4; margin: 2cm; }
      </style>
    </head>
    <body>
      <h1>${docTitle.toUpperCase()}</h1>
      <h2>Ngày tạo: ${date} — Tạo bởi SmartSheet AI</h2>
      <div class="header-line"></div>

      <p><b>Họ và tên:</b> .................................&emsp;&emsp;<b>Lớp:</b> ............&emsp;&emsp;<b>Điểm:</b> ............</p>

      ${questionsHtml}

      ${answersHtml ? `
        <div class="answers" style="page-break-before: always;">
          <p><b>ĐÁP ÁN:</b></p>
          <p>${answersHtml}</p>
        </div>
      ` : ''}

      <div class="footer">
        <p>Phiếu bài tập được tạo tự động bởi SmartSheet AI — ${date}</p>
      </div>
    </body>
    </html>
  `;

  const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${docTitle.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.doc`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Xuất câu hỏi ra file JSON
 */
export function exportToJSON(questions: Question[]) {
  const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `phieu-bai-tap-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Xuất bài giảng PowerPoint (.pptx)
 */
export async function exportToPPTX(questions: Question[], title?: string) {
  const pptx = new pptxgen();
  const docTitle = title || 'Bài Tập Trắc Nghiệm & Tự Luận';

  // Title Slide
  const slide1 = pptx.addSlide();
  slide1.background = { fill: 'F3F4F6' }; // slate-100
  slide1.addText(docTitle, { 
    x: 1, y: 2, w: '80%', h: 1.5, 
    fontSize: 44, bold: true, color: '1E293B', align: 'center', 
    fontFace: 'Arial'
  });
  slide1.addText('Tạo bởi SmartSheet AI', {
    x: 1, y: 3.5, w: '80%', h: 1,
    fontSize: 24, color: '64748B', align: 'center',
    fontFace: 'Arial'
  });

  // Question Slides
  questions.forEach((q, i) => {
    const slide = pptx.addSlide();
    slide.background = { fill: 'FFFFFF' };

    // Header
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: '4A90E2' }); // primary-start
    slide.addText(`Câu ${i + 1} (${q.type === 'essay' ? 'Tự luận' : 'Trắc nghiệm'} - ${q.difficulty})`, {
      x: 0.5, y: 0.1, w: '90%', h: 0.6,
      fontSize: 20, bold: true, color: 'FFFFFF', align: 'left',
      fontFace: 'Arial'
    });

    // Content
    slide.addText(q.content, {
      x: 0.5, y: 1.2, w: '90%', h: 2,
      fontSize: 24, bold: true, color: '333333', align: 'left',
      fontFace: 'Arial', valign: 'top'
    });

    // Options for multiple-choice
    if (q.type === 'multiple-choice' && q.options) {
      const optionColors = ['F8FAFC', 'F8FAFC', 'F8FAFC', 'F8FAFC']; // slate-50
      q.options.forEach((opt, idx) => {
        const row = Math.floor(idx / 2);
        const col = idx % 2;
        const xPos = 0.5 + (col * 4.8);
        const yPos = 3.5 + (row * 1.2);
        
        slide.addShape(pptx.ShapeType.roundRect, {
          x: xPos, y: yPos, w: 4.2, h: 0.8,
          fill: optionColors[idx], line: { color: 'E2E8F0', width: 1 }, rectRadius: 0.2
        });
        
        slide.addText(`${String.fromCharCode(65 + idx)}. ${opt}`, {
          x: xPos + 0.1, y: yPos, w: 4, h: 0.8,
          fontSize: 18, color: '475569', align: 'left',
          fontFace: 'Arial'
        });
      });
    }

    // Answer Slide
    const ansSlide = pptx.addSlide();
    ansSlide.background = { fill: 'F8FAFC' };
    
    ansSlide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: '100%', h: 0.8, fill: '10B981' }); // emerald-500
    ansSlide.addText(`Đáp án Câu ${i + 1}`, {
      x: 0.5, y: 0.1, w: '90%', h: 0.6,
      fontSize: 20, bold: true, color: 'FFFFFF', align: 'left',
      fontFace: 'Arial'
    });

    ansSlide.addText(q.content, {
      x: 0.5, y: 1.2, w: '90%', h: 1.5,
      fontSize: 18, color: '64748B', align: 'left',
      fontFace: 'Arial', valign: 'top'
    });

    if (q.type === 'multiple-choice') {
      const correctText = q.options ? q.options[q.correctAnswer as number] : '';
      ansSlide.addText(`Đáp án đúng: ${String.fromCharCode(65 + (q.correctAnswer as number))} - ${correctText}`, {
        x: 0.5, y: 2.8, w: '90%', h: 0.8,
        fontSize: 22, bold: true, color: '10B981', align: 'left',
        fontFace: 'Arial'
      });
    } else {
      ansSlide.addText(`Hướng dẫn giải:`, {
        x: 0.5, y: 2.8, w: '90%', h: 0.5,
        fontSize: 18, bold: true, color: '10B981', align: 'left',
        fontFace: 'Arial'
      });
      ansSlide.addText(q.correctAnswer as string, {
        x: 0.5, y: 3.3, w: '90%', h: 1.5,
        fontSize: 18, color: '333333', align: 'left',
        fontFace: 'Arial', valign: 'top'
      });
    }

    if (q.explanation) {
      ansSlide.addText(`Giải thích chi tiết:`, {
        x: 0.5, y: 4.8, w: '90%', h: 0.4,
        fontSize: 16, bold: true, color: '64748B', align: 'left',
        fontFace: 'Arial'
      });
      ansSlide.addText(q.explanation, {
        x: 0.5, y: 5.2, w: '90%', h: 1.5,
        fontSize: 16, italic: true, color: '475569', align: 'left',
        fontFace: 'Arial', valign: 'top'
      });
    }
  });

  const fileName = `${docTitle.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.pptx`;
  await pptx.writeFile({ fileName });
}
