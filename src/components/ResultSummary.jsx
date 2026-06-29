import React, { useMemo } from 'react';
import useQuizStore from '../store/useQuizStore';
import { FileDown, RotateCcw, CheckCircle, XCircle, Search } from 'lucide-react';

const ResultSummary = () => {
  const { examData, answersData, userAnswers, resetQuiz, fullReset, setStep, activeExamTitle } = useQuizStore();

  const stats = useMemo(() => {
    let correct = 0;
    let incorrect = 0;
    let unattempted = 0;

    examData.forEach(q => {
      const userAnswer = userAnswers[q.id];
      const correctAnswer = answersData[q.id];
      
      if (!userAnswer) {
        unattempted++;
      } else if (userAnswer === correctAnswer) {
        correct++;
      } else {
        incorrect++;
      }
    });

    const score = examData.length > 0 ? ((correct / examData.length) * 10).toFixed(1) : 0;
    
    return { correct, incorrect, unattempted, score, total: examData.length };
  }, [examData, answersData, userAnswers]);

  const handleDownloadPDF = () => {
    // Kích hoạt tính năng in của trình duyệt
    window.print();
  };

  return (
    <>
      {/* Khu vực hiển thị trên Web (Sẽ bị ẩn khi in bằng print:hidden) */}
      <div className="flex flex-col h-full max-w-2xl mx-auto space-y-6 print:hidden">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Hoàn thành bài thi!</h2>
          <div className="text-6xl font-black text-gray-900 my-6">
            {stats.score}
            <span className="text-2xl text-gray-400 font-medium"> / 10</span>
          </div>
          
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-1" />
              <div className="text-xl font-bold text-gray-900">{stats.correct}</div>
              <div className="text-xs text-gray-500 uppercase font-medium">Đúng</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <XCircle className="w-6 h-6 text-red-600 mx-auto mb-1" />
              <div className="text-xl font-bold text-gray-900">{stats.incorrect}</div>
              <div className="text-xs text-gray-500 uppercase font-medium">Sai</div>
            </div>
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
              <div className="w-6 h-6 text-gray-400 mx-auto mb-1 flex items-center justify-center font-bold text-lg">-</div>
              <div className="text-xl font-bold text-gray-900">{stats.unattempted}</div>
              <div className="text-xs text-gray-500 uppercase font-medium">Bỏ trống</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setStep('review')}
              className="flex items-center justify-center p-3 bg-gray-900 text-white rounded-xl hover:bg-gray-800 transition-colors font-medium"
            >
              <Search className="w-5 h-5 mr-2" />
              Xem lại bài
            </button>
            <button
              onClick={handleDownloadPDF}
              className="flex items-center justify-center p-3 bg-white border-2 border-gray-900 text-gray-900 rounded-xl hover:bg-gray-50 transition-colors font-medium"
            >
              <FileDown className="w-5 h-5 mr-2" />
              Tải PDF
            </button>
          </div>
        </div>

        <div className="flex justify-center space-x-4">
          <button
            onClick={resetQuiz}
            className="flex items-center text-gray-600 hover:text-gray-900 text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Làm lại đề này
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={fullReset}
            className="flex items-center text-gray-600 hover:text-gray-900 text-sm font-medium"
          >
            Tải đề khác
          </button>
        </div>
      </div>

      {/* Khu vực ẩn chỉ dùng để in ra PDF (Sẽ hiện khi in bằng print:block) */}
      <div id="printable-area" className="hidden print:block absolute top-0 left-0 w-full min-h-screen bg-white z-50 text-black text-sm">
        <div className="text-center mb-8 border-b pb-4">
          <h1 className="text-2xl font-bold uppercase mb-2">{activeExamTitle}</h1>
          <h2 className="text-xl font-bold">KẾT QUẢ BÀI LÀM: {stats.score} / 10 ĐIỂM</h2>
          <div className="text-gray-600 mt-2 flex justify-center space-x-6">
            <span>Số câu đúng: {stats.correct}</span>
            <span>Số câu sai: {stats.incorrect}</span>
            <span>Bỏ trống: {stats.unattempted}</span>
          </div>
        </div>
        
        <div className="space-y-6">
          {examData.map((q, idx) => {
            const userAnswer = userAnswers[q.id];
            const correctAnswer = answersData[q.id];
            
            return (
              <div key={q.id} className="print-avoid-break mb-6 border border-gray-200 p-4 rounded-lg">
                <div className="font-bold text-gray-900 mb-3 text-lg">Câu {idx + 1}: {q.question}</div>
                <div className="space-y-2 pl-4">
                  {q.options.map((opt, i) => {
                    const isCorrectOption = correctAnswer && opt.startsWith(correctAnswer);
                    const isUserOption = userAnswer && opt.startsWith(userAnswer);
                    
                    let className = "text-gray-700";
                    let icon = null;

                    if (isCorrectOption) {
                      className = "text-green-600 font-bold bg-green-50 px-2 py-1 inline-block rounded";
                      icon = "✓";
                    } else if (isUserOption && !isCorrectOption) {
                      className = "text-red-500 line-through bg-red-50 px-2 py-1 inline-block rounded";
                      icon = "✗";
                    }

                    return (
                      <div key={i} className={className}>
                        {icon && <span className="mr-2 font-black">{icon}</span>}
                        {opt}
                      </div>
                    );
                  })}
                </div>
                {!userAnswer && (
                  <div className="mt-3 text-gray-500 italic text-sm bg-gray-50 p-2 rounded inline-block">
                    Bạn đã bỏ qua câu này (Đáp án đúng: {correctAnswer})
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default ResultSummary;
