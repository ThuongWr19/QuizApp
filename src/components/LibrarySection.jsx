import React, { useState } from 'react';
import useQuizStore from '../store/useQuizStore';
import { Search, Plus, Trash2, Clock, FileText, Folder, FolderPlus, ChevronRight, BookOpen } from 'lucide-react';

// Tự động load tất cả các file JSON trong thư mục src/data/exams
const presetExamsModules = import.meta.glob('../data/exams/*.json', { eager: true });
const presetExams = Object.keys(presetExamsModules).map((path) => {
  const filename = path.split('/').pop().replace('.json', '');
  const data = presetExamsModules[path].default || presetExamsModules[path];

  // Hỗ trợ cả 2 chuẩn: mảng (chỉ có câu hỏi) hoặc object (có examData và answersData)
  const examData = data.examData ? data.examData : (Array.isArray(data) ? data : []);
  const answersData = data.answersData ? data.answersData : {};

  return {
    id: `preset-${filename}`,
    title: filename.replace(/-/g, ' ').toUpperCase(),
    examData,
    answersData,
    isPreset: true
  };
});

const LibrarySection = () => {
  const { savedExams, folders, history, addFolder, loadExamFromLibrary, deleteExamFromLibrary, clearHistory, setStep, setExamData, setAnswersData, fullReset } = useQuizStore();
  const [activeTab, setActiveTab] = useState('library'); // 'library' or 'history'
  const [searchQuery, setSearchQuery] = useState("");
  const [currentFolderId, setCurrentFolderId] = useState(null); // null means root

  // --- LIBRARY TAB LOGIC ---
  const handleAddFolder = () => {
    const name = window.prompt("Nhập tên thư mục mới:");
    if (name && name.trim()) {
      addFolder(name.trim());
    }
  };

  const currentFolder = folders.find(f => f.id === currentFolderId);

  const allExamsToFilter = currentFolderId ? savedExams : [...presetExams, ...savedExams];

  const displayedExams = allExamsToFilter.filter(exam => {
    if (exam.isPreset) return exam.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchFolder = currentFolderId ? exam.folderId === currentFolderId : !exam.folderId;
    const matchSearch = exam.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchFolder && matchSearch;
  });

  const displayedFolders = currentFolderId
    ? [] // Đang ở trong folder thì không hiển thị subfolder để đơn giản
    : folders.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleStartPresetExam = (exam) => {
    fullReset(); // reset step to library implicitly but we override below
    setExamData(exam.examData);
    setAnswersData(exam.answersData);
    // Lưu tạm activeExamTitle vào store nếu cần, ở đây tạm mượn logic có sẵn
    useQuizStore.setState({ activeExamTitle: exam.title, activeExamId: exam.id, currentStep: 'preview' });
  };

  const handleViewHistory = (record) => {
    if (!record.examId) {
      alert("Lịch sử này không được lưu cùng với ID đề thi (đề tự do), không thể xem lại.");
      return;
    }
    const allExams = [...presetExams, ...savedExams];
    const exam = allExams.find(e => e.id === record.examId);
    if (!exam) {
      alert("Đề thi này đã bị xoá khỏi thư viện nên không thể xem lại chi tiết.");
      return;
    }

    useQuizStore.setState({
      examData: exam.examData,
      answersData: exam.answersData,
      userAnswers: record.userAnswers || {},
      activeExamTitle: record.examTitle,
      activeExamId: record.examId,
      currentStep: 'result'
    });
  };

  // --- RENDERERS ---
  const renderLibrary = () => (
    <div className="flex-1 flex flex-col space-y-4">
      <div className="flex items-center space-x-2 text-sm font-medium text-gray-500 mb-2">
        <button onClick={() => setCurrentFolderId(null)} className="hover:text-gray-900 transition-colors">Thư viện</button>
        {currentFolderId && (
          <>
            <ChevronRight className="w-4 h-4" />
            <span className="text-gray-900">{currentFolder.name}</span>
          </>
        )}
      </div>

      {!currentFolderId && (
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-gray-800">Thư mục</h3>
          <button onClick={handleAddFolder} className="text-sm font-medium text-gray-600 hover:text-gray-900 flex items-center bg-gray-100 px-3 py-1.5 rounded-lg">
            <FolderPlus className="w-4 h-4 mr-1" /> Tạo mới
          </button>
        </div>
      )}

      {displayedFolders.length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-5">
          {displayedFolders.map(folder => {
            const count = savedExams.filter(e => e.folderId === folder.id).length;
            return (
              <div
                key={folder.id}
                onClick={() => setCurrentFolderId(folder.id)}
                className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="p-3 bg-indigo-50/50 rounded-xl text-indigo-500">
                  <Folder className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-base line-clamp-1">{folder.name}</h4>
                  <p className="text-sm text-slate-500 font-medium">{count} đề thi</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <h3 className="font-bold text-gray-800 mt-2">Danh sách đề thi</h3>
      {displayedExams.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <FileText className="w-12 h-12 text-slate-200 mb-4" />
          <p className="text-slate-500 font-medium text-sm">Chưa có đề thi nào ở đây.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {displayedExams.map(exam => (
            <div key={exam.id} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:border-indigo-200 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group cursor-pointer" onClick={() => exam.isPreset ? handleStartPresetExam(exam) : loadExamFromLibrary(exam.id)}>
              <div className="flex items-start space-x-4">
                <div className={`p-3 rounded-xl shrink-0 mt-0.5 transition-colors ${exam.isPreset ? 'bg-indigo-50/80 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                  {exam.isPreset ? <BookOpen className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 line-clamp-1 text-base group-hover:text-indigo-700 transition-colors">Đề {exam.title}</h3>
                  <div className="flex flex-wrap items-center text-xs font-semibold text-slate-500 mt-1.5 gap-3">
                    <span className="bg-slate-50 px-2 py-1 rounded-md">{exam.examData.length} câu hỏi</span>
                    {!exam.isPreset && (
                      <span className="flex items-center text-slate-400">
                        <Clock className="w-3.5 h-3.5 mr-1" />
                        {new Date(exam.createdAt).toLocaleDateString('vi-VN')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center">
                {!exam.isPreset && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (window.confirm('Bạn có chắc chắn muốn xóa đề thi này?')) {
                        deleteExamFromLibrary(exam.id);
                      }
                    }}
                    className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderHistory = () => (
    <div className="flex-1 flex flex-col space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-bold text-gray-800">Lịch sử làm bài</h3>
        {history.length > 0 && (
          <button onClick={() => { if (window.confirm("Xóa toàn bộ lịch sử?")) clearHistory(); }} className="text-sm font-medium text-red-500 hover:text-red-600">
            Xóa tất cả
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-2xl border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <Clock className="w-12 h-12 text-slate-200 mb-4" />
          <p className="text-slate-500 font-medium text-sm">Bạn chưa hoàn thành bài thi nào.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map((record, idx) => (
            <div
              key={idx}
              onClick={() => handleViewHistory(record)}
              className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col space-y-3 cursor-pointer hover:border-indigo-200 hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 group"
            >
              <div className="flex justify-between items-start">
                <h4 className="font-bold text-slate-800 text-base line-clamp-1 flex-1 pr-3 group-hover:text-indigo-600 transition-colors">{record.examTitle}</h4>
                <span className="font-black text-white bg-gradient-to-r from-emerald-400 to-teal-500 px-3 py-1 rounded-lg text-sm shadow-sm">{record.score}đ</span>
              </div>
              <div className="flex items-center text-xs font-semibold text-slate-500 justify-between">
                <div className="flex space-x-2">
                  <span className="bg-emerald-50 text-emerald-700 px-2 py-1 rounded-md">Đúng: {record.correct}</span>
                  <span className="bg-rose-50 text-rose-700 px-2 py-1 rounded-md">Sai: {record.incorrect}</span>
                  <span className="bg-slate-50 text-slate-600 px-2 py-1 rounded-md">Trống: {record.unattempted}</span>
                </div>
                <span className="text-slate-400">{new Date(record.date).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' })}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-5 md:p-6 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 flex flex-col space-y-5 relative overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>

        <div className="flex items-center justify-between relative z-10">
          <div className="flex space-x-1.5 bg-slate-100/80 p-1.5 rounded-xl backdrop-blur-sm">
            <button
              onClick={() => setActiveTab('library')}
              className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${activeTab === 'library' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
            >
              Đề thi
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-5 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${activeTab === 'history' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'}`}
            >
              Lịch sử
            </button>
          </div>
          <button
            onClick={() => setStep('upload')}
            className="flex items-center px-4 md:px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all duration-300 transform hover:-translate-y-0.5 text-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" /> Tạo Đề Mới
          </button>
        </div>

        {activeTab === 'library' && (
          <div className="relative z-10 mt-2">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-300" />
            <input
              type="text"
              placeholder="Tìm kiếm đề thi, thư mục..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-indigo-300 focus:bg-white transition-all text-sm font-medium text-slate-700 shadow-inner"
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto rounded-2xl pb-6 px-1">
        {activeTab === 'library' ? renderLibrary() : renderHistory()}
      </div>
    </div>
  );
};

export default LibrarySection;
