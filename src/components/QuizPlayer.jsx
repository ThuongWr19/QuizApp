import React, { useState } from 'react';
import useQuizStore from '../store/useQuizStore';
import { ChevronLeft, ChevronRight, CheckCircle, LayoutGrid } from 'lucide-react';

const QuizPlayer = () => {
  const { examData, userAnswers, answersData, setUserAnswer, setStep, saveHistory } = useQuizStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showGrid, setShowGrid] = useState(false);

  if (examData.length === 0) return null;

  const currentQuestion = examData[currentIndex];
  
  const handleSelectOption = (optString) => {
    // optString is like "A. ...."
    const letter = optString.charAt(0);
    setUserAnswer(currentQuestion.id, letter);
  };

  const handleNext = () => {
    if (currentIndex < examData.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleSubmit = () => {
    if (window.confirm("Bạn có chắc chắn muốn nộp bài?")) {
      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;

      examData.forEach(q => {
        const uAns = userAnswers[q.id];
        const cAns = answersData[q.id];
        if (!uAns) unattempted++;
        else if (uAns === cAns) correct++;
        else incorrect++;
      });

      const score = examData.length > 0 ? ((correct / examData.length) * 10).toFixed(1) : 0;
      saveHistory({ score, correct, incorrect, unattempted, total: examData.length });
      setStep('result');
    }
  };

  const renderGrid = () => (
    <div className="flex flex-col h-full bg-white/50">
      <div className="p-5 border-b border-slate-100 shrink-0 flex items-center justify-between">
        <h3 className="font-extrabold text-slate-800 text-lg">Sơ đồ câu hỏi</h3>
        <span className="text-sm font-semibold bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full shadow-sm">
          {Object.keys(userAnswers).length} / {examData.length}
        </span>
      </div>
      <div className="flex-1 p-5 overflow-auto">
        <div className="grid grid-cols-5 gap-3">
          {examData.map((q, idx) => {
            const isAnswered = !!userAnswers[q.id];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={idx}
                onClick={() => { setCurrentIndex(idx); setShowGrid(false); }}
                className={`w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ease-out transform hover:scale-105
                  ${isCurrent ? 'ring-4 ring-indigo-200 bg-white text-indigo-700 border-2 border-indigo-600 shadow-md' : ''}
                  ${isAnswered && !isCurrent ? 'bg-gradient-to-br from-emerald-400 to-emerald-500 text-white shadow-md border border-transparent' : ''}
                  ${!isAnswered && !isCurrent ? 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 border border-slate-200' : ''}
                `}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex h-full w-full max-w-6xl mx-auto md:p-6 gap-6 relative overflow-hidden">
      
      {/* Main Column */}
      <div className="flex-1 flex flex-col bg-slate-50 md:bg-white md:rounded-2xl overflow-hidden relative shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-transparent md:border-white">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:px-8 md:py-5 bg-white/80 backdrop-blur-md border-b border-slate-100 shrink-0 z-10 relative">
          <button onClick={() => setShowGrid(true)} className="md:hidden flex items-center p-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium transition-colors">
            <LayoutGrid className="w-5 h-5 mr-1" />
            <span className="inline">Sơ đồ</span>
          </button>
          
          <div className="hidden md:flex flex-1"></div> {/* Spacer on desktop */}
          
          <div className="md:flex-1 md:text-center">
            <span className="inline-block px-4 py-1.5 bg-slate-100 rounded-full font-semibold text-slate-700 text-sm tracking-wide">
              Câu {currentIndex + 1} <span className="text-slate-400 font-normal mx-1">/</span> {examData.length}
            </span>
          </div>
          
          <div className="flex-1 flex justify-end">
            <button onClick={handleSubmit} className="text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all duration-300 transform hover:-translate-y-0.5">
              Nộp bài
            </button>
          </div>
        </div>

        {/* Question Body */}
        <div className="flex-1 overflow-auto p-4 md:p-8 space-y-6 bg-slate-50/50">
          <div className="bg-white p-6 md:p-10 rounded-2xl shadow-sm border border-slate-100">
            <div className="flex items-start mb-8">
              <span className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 font-bold text-lg mr-4 border border-indigo-100 shadow-sm">
                {currentQuestion.id}
              </span>
              <p className="text-lg md:text-xl font-medium text-slate-800 leading-relaxed pt-1.5">
                {currentQuestion.question}
              </p>
            </div>

            <div className="space-y-4">
              {currentQuestion.options.map((opt, idx) => {
                const letter = opt.charAt(0);
                const isSelected = userAnswers[currentQuestion.id] === letter;
                
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full text-left p-4 md:p-5 rounded-2xl border-2 transition-all duration-300 ease-out flex items-center group
                      ${isSelected 
                        ? 'border-indigo-500 bg-indigo-50/50 shadow-md shadow-indigo-100/50 transform scale-[1.01]' 
                        : 'border-slate-100 hover:border-indigo-200 hover:bg-slate-50 bg-white hover:shadow-sm'
                      }`}
                  >
                    <div className={`w-6 h-6 md:w-7 md:h-7 rounded-full border-2 mr-4 flex items-center justify-center shrink-0 transition-colors duration-300
                      ${isSelected ? 'border-indigo-600 bg-white' : 'border-slate-300 group-hover:border-indigo-400'}`}>
                      {isSelected && <div className="w-3 h-3 md:w-3.5 md:h-3.5 bg-indigo-600 rounded-full shadow-sm animate-pulse-once" />}
                    </div>
                    <span className={`text-base md:text-lg transition-colors duration-300 ${isSelected ? 'font-semibold text-indigo-900' : 'text-slate-700 group-hover:text-slate-900'}`}>
                      {opt}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="p-4 md:p-6 bg-white border-t border-slate-100 flex justify-between shrink-0">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="flex items-center px-5 py-3 text-slate-600 font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 rounded-xl transition-all duration-200 active:scale-95"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Câu trước
          </button>
          <button
            onClick={handleNext}
            disabled={currentIndex === examData.length - 1}
            className="flex items-center px-5 py-3 text-slate-600 font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 rounded-xl transition-all duration-200 active:scale-95"
          >
            Câu tiếp
            <ChevronRight className="w-5 h-5 ml-1" />
          </button>
        </div>
      </div>
      
      {/* Sidebar Desktop */}
      <div className="hidden md:block w-[340px] bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 shrink-0 overflow-hidden">
        {renderGrid()}
      </div>

      {/* Sidebar Mobile */}
      <div className={`
        md:hidden fixed inset-y-0 right-0 z-50 w-72 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out
        ${showGrid ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {renderGrid()}
      </div>

      {/* Mobile Backdrop */}
      {showGrid && (
        <div 
          className="md:hidden fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={() => setShowGrid(false)}
        />
      )}
    </div>
  );
};

export default QuizPlayer;
