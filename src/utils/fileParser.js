import * as pdfjsLib from 'pdfjs-dist';
import mammoth from 'mammoth';
import Tesseract from 'tesseract.js';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

// Helper: Extract questions using RegEx (Very basic heuristical extraction)
// Assumes format: Câu 1: ... A. ... B. ... C. ... D. ...
const extractQuestionsFromText = (text) => {
  const questions = [];
  // Regex to split by "Câu X:" or "Question X:"
  const parts = text.split(/(?:Câu|Question)\s*(\d+)[\.:]/gi);
  
  // parts[0] is intro text, then alternates between question number and content
  for (let i = 1; i < parts.length; i += 2) {
    const qNumber = parts[i];
    let qContent = parts[i + 1] || "";
    
    // Find options A, B, C, D
    const optionsText = qContent;
    
    // Simplistic split for A., B., C., D.
    const optionMatches = [...optionsText.matchAll(/([A-D])[\.:]\s*(.*?)(?=[A-D][\.:]|$)/gs)];
    
    let options = [];
    let pureQuestion = qContent;
    
    if (optionMatches.length > 0) {
      pureQuestion = optionsText.substring(0, optionMatches[0].index).trim();
      options = optionMatches.map(m => m[1] + ". " + m[2].trim());
    }

    questions.push({
      id: qNumber,
      question: pureQuestion,
      options: options.length >= 2 ? options : ["A. Đang cập nhật", "B. Đang cập nhật", "C. Đang cập nhật", "D. Đang cập nhật"]
    });
  }
  return questions;
};

export const parseExamFile = async (file) => {
  if (file.name.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    return parsed.examData ? parsed.examData : parsed;
  }

  let fullText = "";

  if (file.name.endsWith('.pdf')) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const strings = textContent.items.map((item) => item.str);
      fullText += strings.join(" ") + "\n";
    }
  } else if (file.name.endsWith('.docx')) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    fullText = result.value;
  } else if (file.name.endsWith('.txt')) {
    fullText = await file.text();
  } else {
    throw new Error("Unsupported exam file format. Please upload PDF, DOCX, TXT or JSON.");
  }

  return extractQuestionsFromText(fullText);
};

export const parseAnswerFile = async (file) => {
  if (file.name.endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    return parsed.answersData ? parsed.answersData : parsed;
  }

  let fullText = "";

  if (file.type.startsWith('image/')) {
    const result = await Tesseract.recognize(file, 'eng');
    fullText = result.data.text;
  } else {
    fullText = await file.text();
  }

  // Basic extraction: 1A, 2.B, 3-C, etc.
  const answers = {};
  const matches = fullText.matchAll(/(\d+)\s*[\.\-:]?\s*([A-D])/gi);
  for (const match of matches) {
    answers[match[1]] = match[2].toUpperCase();
  }
  
  return answers;
};
