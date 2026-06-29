import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useQuizStore = create(
  persist(
    (set, get) => ({
      // --- Persisted State ---
      savedExams: [], // { id, title, folderId, examData, answersData, createdAt }
      folders: [], // { id, name, createdAt }
      history: [], // { id, examTitle, score, correct, incorrect, unattempted, total, date }

      // --- Ephemeral State ---
      activeExamTitle: "Đề thi tự do",
      activeExamId: null,
      examData: [], 
      answersData: {}, 
      userAnswers: {}, 
      currentStep: 'library', // 'library' | 'upload' | 'preview' | 'quiz' | 'result' | 'review'

      // --- Actions ---
      addFolder: (name) => set((state) => ({
        folders: [{ id: Date.now().toString(), name, createdAt: new Date().toISOString() }, ...state.folders]
      })),

      saveExamToLibrary: (title, folderId = null) => set((state) => {
        const newExamId = Date.now().toString();
        const newExam = {
          id: newExamId,
          title,
          folderId,
          examData: state.examData,
          answersData: state.answersData,
          createdAt: new Date().toISOString()
        };
        return {
          savedExams: [newExam, ...state.savedExams],
          currentStep: 'library',
          examData: [],
          answersData: {},
          activeExamTitle: "Đề thi tự do",
          activeExamId: null
        };
      }),

      loadExamFromLibrary: (examId) => set((state) => {
        const exam = state.savedExams.find(e => e.id === examId);
        if (exam) {
          return {
            examData: exam.examData,
            answersData: exam.answersData,
            activeExamTitle: exam.title,
            activeExamId: exam.id,
            userAnswers: {},
            currentStep: 'preview'
          };
        }
        return state;
      }),

      deleteExamFromLibrary: (examId) => set((state) => ({
        savedExams: state.savedExams.filter(e => e.id !== examId)
      })),

      saveHistory: (stats) => set((state) => {
        const newHistory = {
          id: Date.now().toString(),
          examId: state.activeExamId,
          examTitle: state.activeExamTitle,
          userAnswers: state.userAnswers,
          ...stats,
          date: new Date().toISOString()
        };
        return { history: [newHistory, ...state.history] };
      }),

      clearHistory: () => set({ history: [] }),

      setExamData: (data) => set({ examData: data }),
      setAnswersData: (data) => set({ answersData: data }),
      setUserAnswer: (questionId, answer) => set((state) => ({
        userAnswers: { ...state.userAnswers, [questionId]: answer }
      })),
      setStep: (step) => set({ currentStep: step }),
      
      resetQuiz: () => set({
        userAnswers: {},
        currentStep: 'preview' 
      }),
      
      fullReset: () => set({
        examData: [],
        answersData: {},
        userAnswers: {},
        activeExamTitle: "Đề thi tự do",
        currentStep: 'library'
      })
    }),
    {
      name: 'quiz-storage', 
      partialize: (state) => ({ 
        savedExams: state.savedExams,
        folders: state.folders,
        history: state.history,
        activeExamTitle: state.activeExamTitle,
        activeExamId: state.activeExamId,
        examData: state.examData,
        answersData: state.answersData,
        userAnswers: state.userAnswers,
        currentStep: state.currentStep
      }),
    }
  )
);

export default useQuizStore;
