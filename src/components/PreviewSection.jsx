import React, { useState } from 'react';
import useQuizStore from '../store/useQuizStore';
import { Download, Play, ArrowLeft, Bookmark } from 'lucide-react';

const PreviewSection = () => {
  const { examData, answersData, setStep, fullReset, saveExamToLibrary, folders } = useQuizStore();
  const [examTitle, setExamTitle] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("");

  const handleDownloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      examData,
      answersData
    }));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "quiz_data.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleSaveToLibrary = () => {
    if (!examTitle.trim()) {
      alert("Vui lòng nhập tên đề thi.");
      return;
    }
    saveExamToLibrary(examTitle.trim(), selectedFolder || null);
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border border-gray-100">
        <button onClick={fullReset} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-medium text-gray-800">Xác nhận dữ liệu</h2>
        <div className="w-9"></div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 space-y-3">
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-1">Tên đề thi</label>
          <input 
            type="text"
            placeholder="Nhập tên để lưu lại (VD: Đề thi Toán học kì 1)"
            value={examTitle}
            onChange={e => setExamTitle(e.target.value)}
            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-gray-900 transition-colors"
          />
        </div>
        
        {folders.length > 0 && (
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-1">Thư mục (Tùy chọn)</label>
            <select 
              value={selectedFolder}
              onChange={e => setSelectedFolder(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg outline-none focus:border-gray-900 transition-colors appearance-none"
            >
              <option value="">-- Không phân loại --</option>
              {folders.map(f => (
                <option key={f.id} value={f.id}>{f.name}</option>
              ))}
            </select>
          </div>
        )}

        <button 
          onClick={handleSaveToLibrary}
          className="w-full py-3 bg-gray-900 text-white font-medium rounded-lg flex justify-center items-center hover:bg-gray-800"
        >
          <Bookmark className="w-4 h-4 mr-2" />
          Lưu vào Thư Viện
        </button>
      </div>

      <div className="flex-1 overflow-auto bg-white rounded-xl shadow-sm border border-gray-100 p-4 space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-gray-100">
          <span className="text-sm font-medium text-gray-500">Tổng số câu hỏi:</span>
          <span className="text-lg font-bold text-gray-800">{examData.length}</span>
        </div>

        <div className="space-y-4">
          {examData.slice(0, 3).map((q, idx) => (
            <div key={idx} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
              <p className="font-medium text-gray-800 text-sm mb-2">Câu {q.id}: {q.question}</p>
              <div className="space-y-1">
                {q.options.map((opt, oIdx) => (
                  <p key={oIdx} className="text-sm text-gray-600">{opt}</p>
                ))}
              </div>
              <p className="mt-2 text-sm font-medium text-gray-900 border-t pt-2 border-gray-200">
                Đáp án đúng: {answersData[q.id] || "?"}
              </p>
            </div>
          ))}
          {examData.length > 3 && (
            <p className="text-center text-sm text-gray-500 italic">... và {examData.length - 3} câu hỏi khác.</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handleDownloadJson}
          className="flex flex-col items-center justify-center p-3 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-gray-700"
        >
          <Download className="w-5 h-5 mb-1" />
          <span className="text-sm font-medium">Tải JSON</span>
        </button>
        <button
          onClick={() => setStep('quiz')}
          className="flex flex-col items-center justify-center p-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors"
        >
          <Play className="w-5 h-5 mb-1" />
          <span className="text-sm font-medium">Bắt đầu thi ngay</span>
        </button>
      </div>
    </div>
  );
};

export default PreviewSection;
