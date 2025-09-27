// src/App.jsx
import React, { useMemo, useState } from 'react';
import ResumeUploader from './components/fileupload/ResumeUploader';
import MissingInfoForm from './components/chat/MissingInfoForm';
import InterviewChat from './components/chat/InterviewChat';
import InterviewerDashboard from './components/pages/InterviewerDashboard';
import WelcomeBackModal from './components/ui/WelcomeBackModal';
import { useInterviewStore } from './components/store/useinterviewstore';
import { Users, MessageSquare, Clock, CheckCircle } from 'lucide-react';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('interviewee');
  const [isHydrated, setIsHydrated] = React.useState(false);

  React.useEffect(() => {
    const unsubFinishHydration = useInterviewStore.persist.onFinishHydration(() => {
      setIsHydrated(true);
    });

    if (useInterviewStore.persist.hasHydrated()) {
      setIsHydrated(true);
    }
    
    return () => {
      unsubFinishHydration();
    };
  }, []);

  // Use individual selectors
  const currentCandidateId = useInterviewStore(state => state.currentCandidateId);
  const candidates = useInterviewStore(state => state.candidates);
  const interviewState = useInterviewStore(state => state.interviewState);
  const answers = useInterviewStore(state => state.answers);

  // Memoize the current candidate computation
  const currentCandidate = useMemo(
    () => currentCandidateId ? candidates[currentCandidateId] : null,
    [currentCandidateId, candidates]
  );

  // Check if there's an unfinished session
  const hasUnfinishedSession = useMemo(() => {
    return currentCandidate && 
           interviewState !== 'completed' && 
           interviewState !== 'idle' &&
           (answers.length > 0 || interviewState === 'in-progress');
  }, [currentCandidate, interviewState, answers.length]);

  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading session...</p>
        </div>
      </div>
    );
  }

  const renderIntervieweeContent = () => {
    // Stage 1: No candidate yet -> Show Uploader
    if (!currentCandidate) {
      return <ResumeUploader />;
    }

    // Stage 2: If info is missing, show the form
    if (interviewState === 'collecting-info') {
      return <MissingInfoForm />;
    }

    // Stage 3: Ready to start the interview
    if (interviewState === 'ready-to-start') {
      return (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="mb-6">
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">You're All Set!</h2>
              <p className="text-gray-600 mb-6">
                Your profile is complete. Ready to start your AI-powered interview?
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Interview Details</h3>
              <div className="text-sm text-gray-600 space-y-1">
                <p><strong>Role:</strong> Full Stack Developer (React/Node)</p>
                <p><strong>Questions:</strong> 6 total (2 Easy, 2 Medium, 2 Hard)</p>
                <p><strong>Duration:</strong> ~8 minutes</p>
              </div>
            </div>
            <button 
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition-colors duration-200"
              onClick={() => {
                const startInterviewWithAI = useInterviewStore.getState().startInterviewWithAI;
                startInterviewWithAI();
              }}
            >
              Start Interview
            </button>
          </div>
        </div>
      );
    }

    // Stage 4: Interview in progress or completed
    if (interviewState === 'in-progress' || interviewState === 'completed') {
      return <InterviewChat />;
    }

    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-2xl font-bold text-gray-900">AI Interview Assistant</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {currentCandidate && (
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Clock className="h-4 w-4" />
                  <span>Session Active</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('interviewee')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'interviewee'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <MessageSquare className="h-4 w-4 inline mr-2" />
              Interviewee
            </button>
            <button
              onClick={() => setActiveTab('interviewer')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'interviewer'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Users className="h-4 w-4 inline mr-2" />
              Interviewer Dashboard
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'interviewee' ? renderIntervieweeContent() : <InterviewerDashboard />}
      </main>

      {/* Welcome Back Modal */}
      {hasUnfinishedSession && <WelcomeBackModal />}
    </div>
  );
}

export default App;