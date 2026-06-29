import React, { useState } from 'react';
import useQuizStore from '../store/useQuizStore';
import { parseExamFile, parseAnswerFile } from '../utils/fileParser';
import { UploadCloud, Loader2, FileText, FileImage, ArrowLeft } from 'lucide-react';

const UploadSection = () => {
  const { setExamData, setAnswersData, setStep } = useQuizStore();
  const [examFile, setExamFile] = useState(null);
  const [answerFile, setAnswerFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleProcess = async () => {
    if (!examFile || !answerFile) {
      setError("Vui lòng tải lên cả đề thi và đáp án.");
      return;
    }
    
    setIsLoading(true);
    setError("");
    try {
      const parsedExam = await parseExamFile(examFile);
      const parsedAnswers = await parseAnswerFile(answerFile);
      
      if (parsedExam.length === 0) {
        throw new Error("Không tìm thấy câu hỏi nào trong đề thi. Vui lòng kiểm tra định dạng.");
      }

      setExamData(parsedExam);
      setAnswersData(parsedAnswers);
      setStep('preview');
    } catch (err) {
      console.error(err);
      setError("Lỗi xử lý file: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative flex flex-col items-center justify-center p-6 space-y-6 max-w-lg mx-auto bg-white rounded-xl shadow-sm border border-gray-100 w-full">
      <button 
        onClick={() => setStep('library')}
        className="absolute top-4 left-4 p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
      </button>

      <div className="text-center space-y-2 mt-4">
        <UploadCloud className="w-12 h-12 mx-auto text-gray-400" />
        <h2 className="text-xl font-medium text-gray-800">Tải lên đề thi & đáp án</h2>
        <p className="text-sm text-gray-500">Hỗ trợ PDF, DOCX cho đề và Ảnh/TXT cho đáp án</p>
      </div>

      {error && (
        <div className="w-full p-3 bg-red-50 text-red-600 text-sm rounded-lg text-left">
          {error}
        </div>
      )}

      <div className="w-full space-y-4">
        <label className="block p-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-gray-400 cursor-pointer transition-colors">
          <div className="flex items-center space-x-3">
            <FileText className="w-6 h-6 text-gray-400" />
            <div className="flex-1">
              <span className="block text-sm font-medium text-gray-700">File Đề Thi</span>
              <span className="block text-xs text-gray-500 truncate">
                {examFile ? examFile.name : "Chọn file PDF, DOCX hoặc JSON"}
              </span>
            </div>
            <input type="file" accept=".pdf,.docx,.txt,.json" className="hidden" onChange={(e) => setExamFile(e.target.files[0])} />
          </div>
        </label>

        <label className="block p-4 border-2 border-dashed border-gray-200 rounded-xl hover:border-gray-400 cursor-pointer transition-colors">
          <div className="flex items-center space-x-3">
            <FileImage className="w-6 h-6 text-gray-400" />
            <div className="flex-1">
              <span className="block text-sm font-medium text-gray-700">File Đáp Án</span>
              <span className="block text-xs text-gray-500 truncate">
                {answerFile ? answerFile.name : "Chọn file Hình ảnh, TXT hoặc JSON"}
              </span>
            </div>
            <input type="file" accept="image/*,.txt,.json" className="hidden" onChange={(e) => setAnswerFile(e.target.files[0])} />
          </div>
        </label>
      </div>

      <button
        onClick={handleProcess}
        disabled={isLoading || !examFile || !answerFile}
        className="w-full py-3 px-4 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
      >
        {isLoading ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Đang xử lý...
          </>
        ) : (
          "Bắt đầu xử lý"
        )}
      </button>
    </div>
  );
};

export default UploadSection;
