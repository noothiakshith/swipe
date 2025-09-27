import React from 'react';
import { useInterviewStore } from '../store/useinterviewstore';
import { Clock, Play, RotateCcw, X } from 'lucide-react';

const WelcomeBackModal = () => {
  const [isOpen, setIsOpen] = React.useState(true);
  
  const currentCandidateId = useInterviewStore(state => state.currentCandidateId);
  const candidates = useInterviewStore(state => state.candidates);
  const interviewState = useInterviewStore(state => state.interviewState);
  const answers = useInterviewStore(state => state.answers);
  const questions = useInterviewStore(state => state.questions);
  const currentQuestionIndex = useInterviewStore(state => state.currentQuestionIndex);
  
  const resetCurrentSession = useInterviewStore(state => state.resetCurrentSession);
  const setInterviewState = useInterviewStore(state => state.setInterviewState);

  const currentCandidate = candidates[currentCandidateId];
  
  if (!isOpen || !currentCandidate) return null;

  const handleResume = () => {
    setIsOpen(false);
    // The interview will continue from where it left off
  };

  const handleStartOver = () => {
    resetCurrentSession();
    setIsOpen(false);
  };

  const getProgressPercentage = () => {
    if (!questions.length) return 0;
    return Math.round((currentQuestionIndex / questions.length) * 100);
  };

  const getTimeElapsed = () => {
    if (!answers.length) return '0 minutes';
    const firstAnswer = answers[0];
    const lastAnswer = answers[answers.length - 1];
    const startTime = new Date(firstAnswer.timestamp);
    const endTime = new Date(lastAnswer.timestamp);
    const diffMs = endTime - startTime;
    const diffMins = Math.round(diffMs / (1000 * 60));
    return `${diffMins} minute${diffMins !== 1 ? 's' : ''}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Clock className="h-6 w-6 text-white" />
              <h2 className="text-xl font-semibold text-white">Welcome Back!</h2>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="text-center mb-6">
            <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-blue-600">
                {currentCandidate.name?.charAt(0) || '?'}
              </span>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Hi {currentCandidate.name || 'there'}!
            </h3>
            <p className="text-gray-600">
              You have an unfinished interview session. Would you like to continue where you left off?
            </p>
          </div>

          {/* Session Details */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h4 className="font-medium text-gray-900 mb-3">Session Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Progress:</span>
                <span className="font-medium">{getProgressPercentage()}% complete</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Questions answered:</span>
                <span className="font-medium">{answers.length} of {questions.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Time elapsed:</span>
                <span className="font-medium">{getTimeElapsed()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-medium capitalize">{interviewState.replace('-', ' ')}</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress</span>
              <span>{getProgressPercentage()}%</span>
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleResume}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <Play className="h-4 w-4" />
              <span>Resume Interview</span>
            </button>
            
            <button
              onClick={handleStartOver}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Start Over</span>
            </button>
          </div>

          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800">
              <strong>Note:</strong> Starting over will clear your current progress and begin a new interview session.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeBackModal;
