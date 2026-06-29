import React from 'react';
import useQuizStore from '../store/useQuizStore';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';

const ReviewPanel = () => {
  const { examData, userAnswers, answersData, setStep } = useQuizStore();

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto">
      <div className="flex items-center justify-between p-4 bg-white shadow-sm shrink-0 z-10">
        <button onClick={() => setStep('result')} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="font-medium text-gray-800">Xem Lại Bài</span>
        <div className="w-9"></div>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4 bg-gray-50">
        {examData.map((q, idx) => {
          const uAns = userAnswers[q.id];
          const cAns = answersData[q.id];
          const isCorrect = uAns === cAns;
          const isUnattempted = !uAns;

          return (
            <div key={idx} className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <p className="text-gray-800 font-medium leading-relaxed flex-1 mr-4">
                  <span className="text-gray-400 mr-2">Câu {q.id}.</span>
                  {q.question}
                </p>
                <div className="shrink-0 mt-1">
                  {isUnattempted ? (
                    <span className="px-2 py-1 bg-gray-100 text-gray-500 text-xs font-bold rounded">BỎ TRỐNG</span>
                  ) : isCorrect ? (
                    <span className="px-2 py-1 bg-gray-900 text-white text-xs font-bold rounded">ĐÚNG</span>
                  ) : (
                    <span className="px-2 py-1 bg-gray-200 text-gray-800 text-xs font-bold rounded">SAI</span>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const letter = opt.charAt(0);
                  const isUserPick = uAns === letter;
                  const isCorrectPick = cAns === letter;

                  let boxStyle = "border-gray-100 bg-white";
                  let icon = null;

                  if (isCorrectPick) {
                    boxStyle = "border-gray-900 bg-gray-50 font-medium text-gray-900";
                    icon = <CheckCircle className="w-5 h-5 text-gray-900" />;
                  } else if (isUserPick && !isCorrectPick) {
                    boxStyle = "border-gray-300 bg-gray-100 text-gray-500 line-through";
                    icon = <XCircle className="w-5 h-5 text-gray-400" />;
                  } else {
                    boxStyle = "border-gray-100 text-gray-500";
                  }

                  return (
                    <div key={oIdx} className={`p-3 rounded-lg border-2 flex items-center justify-between ${boxStyle}`}>
                      <span className="text-sm">{opt}</span>
                      {icon}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReviewPanel;
