import React from 'react';
import useQuizStore from './store/useQuizStore';
import LibrarySection from './components/LibrarySection';
import UploadSection from './components/UploadSection';
import PreviewSection from './components/PreviewSection';
import QuizPlayer from './components/QuizPlayer';
import ResultSummary from './components/ResultSummary';
import ReviewPanel from './components/ReviewPanel';
import { BookOpen } from 'lucide-react';

function App() {
  const { currentStep, setStep } = useQuizStore();

  const renderStep = () => {
    switch (currentStep) {
      case 'library':
        return <LibrarySection />;
      case 'upload':
        return <UploadSection />;
      case 'preview':
        return <PreviewSection />;
      case 'quiz':
        return <QuizPlayer />;
      case 'result':
        return <ResultSummary />;
      case 'review':
        return <ReviewPanel />;
      default:
        return <LibrarySection />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col selection:bg-indigo-100 selection:text-indigo-900">
      <header className="border-b border-white/40 bg-white/70 backdrop-blur-lg sticky top-0 z-50 shadow-[0_2px_20px_rgb(0,0,0,0.02)]">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center">
          <BookOpen className="w-6 h-6 mr-2.5 text-indigo-600" />
          <h1 className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
            Trắc nghiệm
          </h1>
        </div>
      </header>

      <main className="flex-1 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 flex flex-col relative h-[calc(100vh-64px)]">
        {currentStep === 'upload' ? (
          <div className="flex-1 overflow-auto p-4 md:p-8 flex items-center justify-center">
            {renderStep()}
          </div>
        ) : (
          <div className="absolute inset-0 md:p-4">
            {renderStep()}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
