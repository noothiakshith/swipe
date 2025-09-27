import React, { useState, useEffect, useRef } from 'react';
import { useInterviewStore } from '../store/useinterviewstore';
import { Clock, Send, CheckCircle, AlertCircle, Play, Pause } from 'lucide-react';

const InterviewChat = () => {
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef(null);

  // Store selectors
  const currentCandidateId = useInterviewStore(state => state.currentCandidateId);
  const candidates = useInterviewStore(state => state.candidates);
  const questions = useInterviewStore(state => state.questions);
  const currentQuestionIndex = useInterviewStore(state => state.currentQuestionIndex);
  const answers = useInterviewStore(state => state.answers);
  const timer = useInterviewStore(state => state.timer);
  const isTimerRunning = useInterviewStore(state => state.isTimerRunning);
  const interviewState = useInterviewStore(state => state.interviewState);
  const finalScore = useInterviewStore(state => state.finalScore);
  const summary = useInterviewStore(state => state.summary);

  // Actions
  const submitAnswer = useInterviewStore(state => state.submitAnswer);
  const startQuestionTimer = useInterviewStore(state => state.startQuestionTimer);
  const decrementTimer = useInterviewStore(state => state.decrementTimer);
  const stopTimer = useInterviewStore(state => state.stopTimer);

  const currentCandidate = candidates[currentCandidateId];
  const currentQuestion = questions[currentQuestionIndex];

  // Timer effect
  useEffect(() => {
    let interval = null;
    if (isTimerRunning && timer > 0) {
      interval = setInterval(() => {
        decrementTimer();
      }, 1000);
    } else if (timer === 0 && isTimerRunning) {
      // Time's up - auto submit
      handleSubmitAnswer();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timer, decrementTimer]);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [answers, currentQuestion]);

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim() || isSubmitting) return;

    setIsSubmitting(true);
    stopTimer();

    try {
      await submitAnswer(currentAnswer.trim());
      setCurrentAnswer('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmitAnswer();
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Hard': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTimerColor = () => {
    if (timer <= 10) return 'text-red-600';
    if (timer <= 30) return 'text-yellow-600';
    return 'text-blue-600';
  };

  // Interview completed
  if (interviewState === 'completed') {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Interview Completed!</h2>
          <p className="text-lg text-gray-600 mb-8">
            Thank you for completing the interview, {currentCandidate?.name}.
          </p>
          
          {finalScore && (
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Your Results</h3>
              <div className="text-4xl font-bold text-blue-600 mb-2">{finalScore}/100</div>
              <p className="text-gray-600">Overall Score</p>
            </div>
          )}

          {summary && (
            <div className="bg-blue-50 rounded-lg p-6 text-left">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">AI Summary</h3>
              <p className="text-gray-700 leading-relaxed">{summary}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Interview in progress
  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">AI Interview Session</h2>
              <p className="text-blue-100 text-sm">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className={`text-2xl font-bold ${getTimerColor()}`}>
                  {formatTime(timer)}
                </div>
                <div className="text-blue-100 text-xs">Time Remaining</div>
              </div>
              <div className="flex items-center space-x-2">
                {isTimerRunning ? (
                  <Pause className="h-5 w-5 text-white" />
                ) : (
                  <Play className="h-5 w-5 text-white" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-200 h-2">
          <div 
            className="bg-blue-600 h-2 transition-all duration-300"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>

        {/* Chat Messages */}
        <div className="h-96 overflow-y-auto p-6 space-y-4">
          {/* Previous Q&A pairs */}
          {answers.map((qa, index) => (
            <div key={index} className="space-y-3">
              {/* Question */}
              <div className="flex justify-start">
                <div className="max-w-3xl">
                  <div className="bg-gray-100 rounded-lg p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(qa.question.difficulty)}`}>
                        {qa.question.difficulty}
                      </span>
                    </div>
                    <p className="text-gray-800">{qa.question.text}</p>
                  </div>
                </div>
              </div>

              {/* Answer */}
              <div className="flex justify-end">
                <div className="max-w-3xl">
                  <div className="bg-blue-600 text-white rounded-lg p-4">
                    <p>{qa.answer}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Current Question */}
          {currentQuestion && (
            <div className="flex justify-start">
              <div className="max-w-3xl">
                <div className="bg-gray-100 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                      {currentQuestion.difficulty}
                    </span>
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="h-3 w-3 mr-1" />
                      {currentQuestion.difficulty === 'Easy' ? '20s' : 
                       currentQuestion.difficulty === 'Medium' ? '60s' : '120s'}
                    </div>
                  </div>
                  <p className="text-gray-800">{currentQuestion.text}</p>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Answer Input */}
        <div className="border-t p-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your answer here..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={3}
                disabled={isSubmitting || !isTimerRunning}
              />
            </div>
            <button
              onClick={handleSubmitAnswer}
              disabled={!currentAnswer.trim() || isSubmitting || !isTimerRunning}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg transition-colors duration-200 flex items-center space-x-2"
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Press Enter to send, Shift+Enter for new line
          </p>
        </div>
      </div>
    </div>
  );
};

export default InterviewChat;
