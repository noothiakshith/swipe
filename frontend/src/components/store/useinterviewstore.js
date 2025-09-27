import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { createJSONStorage } from 'zustand/middleware';

const initialState = {
  candidates: {},
  currentCandidateId: null,
  interviewState: 'idle',
  questions: [],
  currentQuestionIndex: 0,
  answers: [],
  timer: 0,
  isTimerRunning: false,
  finalScore: null,
  summary: '',
};

export const useInterviewStore = create(persist(
    (set, get) => ({
      // Initial state
      ...initialState,

      // Actions for managing candidates
      addCandidate: (candidateDetails) => {
        const newCandidateId = `candidate-${Date.now()}`;
        set((state) => ({
          candidates: {
            ...state.candidates,
            [newCandidateId]: {
              id: newCandidateId,
              ...candidateDetails,
              score: null,
              summary: null,
              chatHistory: [],
            },
          },
          currentCandidateId: newCandidateId,
        }));
        return newCandidateId;
      },
      updateCandidate: (candidateId, updatedDetails) => {
        set((state) => ({
          candidates: {
            ...state.candidates,
            [candidateId]: {
              ...state.candidates[candidateId],
              ...updatedDetails,
            },
          },
        }));
      },
      removeCandidate: (candidateId) => {
        set((state) => {
          const newCandidates = { ...state.candidates };
          delete newCandidates[candidateId];
          return { candidates: newCandidates };
        });
      },
      setCurrentCandidateId: (candidateId) => {
        set({ currentCandidateId: candidateId });
      },

      setInterviewState: (state) => {
        set({ interviewState: state });
      },

      // Actions for managing the interview flow
      startInterview: (questions) => {
        set({
          interviewState: 'in-progress',
          questions,
          currentQuestionIndex: 0,
          answers: [],
          finalScore: null,
          summary: '',
        });
        get().startQuestionTimer();
      },
      startInterviewWithAI: () => {
        // Generate AI questions for full stack developer role
        const questions = [
          // Easy questions
          { text: "What is React and what are its main advantages?", difficulty: "Easy" },
          { text: "Explain the difference between let, const, and var in JavaScript.", difficulty: "Easy" },
          // Medium questions
          { text: "How would you handle state management in a large React application? Discuss different approaches.", difficulty: "Medium" },
          { text: "Explain the concept of closures in JavaScript with a practical example.", difficulty: "Medium" },
          // Hard questions
          { text: "Design a scalable architecture for a real-time chat application. Consider both frontend and backend components.", difficulty: "Hard" },
          { text: "How would you optimize a React application that's experiencing performance issues? Walk through your debugging process.", difficulty: "Hard" }
        ];
        
        get().startInterview(questions);
      },
      startCollectingInfo: () => {
        set({ interviewState: 'collecting-info' });
      },
      submitAnswer: (answer) => {
        const { currentQuestionIndex, questions } = get();
        const newAnswers = [...get().answers, { question: questions[currentQuestionIndex], answer, timestamp: new Date().toISOString() }];
        set({ answers: newAnswers });

        if (currentQuestionIndex < questions.length - 1) {
          set({ currentQuestionIndex: currentQuestionIndex + 1 });
          get().startQuestionTimer();
        } else {
          get().completeInterview();
        }
      },
      completeInterview: () => {
        const { currentCandidateId, answers } = get();
        
        // Simple AI scoring simulation based on answer length and content
        const score = get().calculateAIScore(answers);
        const summary = get().generateAISummary(answers, score);
        
        set({
          interviewState: 'completed',
          isTimerRunning: false,
          finalScore: score,
          summary: summary,
        });
        if (currentCandidateId) {
          get().updateCandidate(currentCandidateId, {
            score,
            summary,
            chatHistory: answers,
          });
        }
      },
      calculateAIScore: (answers) => {
        // Simple scoring algorithm based on answer quality indicators
        let totalScore = 0;
        let questionCount = 0;
        
        answers.forEach((qa, index) => {
          const answer = qa.answer.toLowerCase();
          const question = qa.question;
          let questionScore = 0;
          
          // Base score for attempting to answer
          questionScore += 10;
          
          // Length bonus (encouraging detailed answers)
          if (answer.length > 50) questionScore += 10;
          if (answer.length > 100) questionScore += 10;
          if (answer.length > 200) questionScore += 10;
          
          // Technical keyword bonuses
          const technicalKeywords = [
            'react', 'javascript', 'node', 'api', 'database', 'component', 'state',
            'props', 'hook', 'async', 'promise', 'function', 'variable', 'object',
            'array', 'method', 'class', 'inheritance', 'closure', 'scope', 'event',
            'callback', 'middleware', 'routing', 'authentication', 'authorization',
            'optimization', 'performance', 'scalability', 'architecture', 'design pattern'
          ];
          
          const keywordMatches = technicalKeywords.filter(keyword => 
            answer.includes(keyword)
          ).length;
          questionScore += Math.min(keywordMatches * 2, 20);
          
          // Difficulty multiplier
          const difficultyMultiplier = {
            'Easy': 1.0,
            'Medium': 1.2,
            'Hard': 1.5
          };
          
          questionScore *= difficultyMultiplier[question.difficulty] || 1.0;
          
          totalScore += Math.min(questionScore, 100); // Cap at 100 per question
          questionCount++;
        });
        
        return questionCount > 0 ? Math.round(totalScore / questionCount) : 0;
      },
      generateAISummary: (answers, score) => {
        const totalAnswers = answers.length;
        const avgLength = answers.reduce((sum, qa) => sum + qa.answer.length, 0) / totalAnswers;
        
        let summary = `The candidate completed ${totalAnswers} interview questions with an average answer length of ${Math.round(avgLength)} characters. `;
        
        if (score >= 80) {
          summary += "The candidate demonstrated strong technical knowledge and provided comprehensive answers. They showed good understanding of key concepts and provided detailed explanations. ";
        } else if (score >= 60) {
          summary += "The candidate showed solid technical knowledge with room for improvement. Their answers were generally good but could benefit from more depth in some areas. ";
        } else if (score >= 40) {
          summary += "The candidate provided basic answers but lacked depth in technical explanations. They would benefit from further study and practice. ";
        } else {
          summary += "The candidate struggled with the technical questions and provided minimal responses. Significant improvement in technical knowledge is needed. ";
        }
        
        // Add specific feedback based on answers
        const hasReactMention = answers.some(qa => qa.answer.toLowerCase().includes('react'));
        const hasJavaScriptMention = answers.some(qa => qa.answer.toLowerCase().includes('javascript'));
        
        if (hasReactMention && hasJavaScriptMention) {
          summary += "The candidate demonstrated familiarity with React and JavaScript technologies. ";
        }
        
        summary += "Overall, this candidate shows potential but may require additional training depending on the role requirements.";
        
        return summary;
      },

      setTimer: (time) => {
        set({ timer: time });
      },
      startQuestionTimer: () => {
        const { questions, currentQuestionIndex } = get();
        const currentQuestion = questions[currentQuestionIndex];
        let time = 0;
        switch (currentQuestion.difficulty) {
          case 'Easy':
            time = 20;
            break;
          case 'Medium':
            time = 60;
            break;
          case 'Hard':
            time = 120;
            break;
          default:
            time = 30; // Fallback
        }
        set({ timer: time, isTimerRunning: true });
      },
      decrementTimer: () => {
        set((state) => ({ timer: state.timer - 1 }));
      },
      stopTimer: () => {
        set({ isTimerRunning: false });
      },

      // Actions for session management
      resetCurrentSession: () => {
        set({
          ...initialState,
          candidates: get().candidates, // Keep the list of all candidates
        });
      },

      // Reset the entire store to its initial state
      resetStore: () => {
        set(initialState);
      },
      
      // Mark hydration as complete
      setHydrated: () => {
        set({ hydrated: true });
      },
    }),
    {
      name: 'interview-store',
      version: 1,
      partialize: (state) => ({
        candidates: state.candidates,
        currentCandidateId: state.currentCandidateId,
        interviewState: state.interviewState,
        finalScore: state.finalScore,
        summary: state.summary
      })
    }
  )
);