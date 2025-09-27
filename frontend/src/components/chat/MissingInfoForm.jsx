// src/components/MissingInfoForm.js
import React, { useState, useEffect, useMemo } from 'react';
import { useInterviewStore } from '../store/useinterviewstore';
import { User, Mail, Phone, AlertCircle, CheckCircle } from 'lucide-react';

const MissingInfoForm = () => {
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle hydration
  useEffect(() => {
    const unsubHydrate = useInterviewStore.persist.onHydrate(() => setIsHydrated(false));
    const unsubFinishHydration = useInterviewStore.persist.onFinishHydration(() => setIsHydrated(true));
    
    setIsHydrated(useInterviewStore.persist.hasHydrated());
    
    return () => {
      unsubHydrate();
      unsubFinishHydration();
    };
  }, []);

  // Get the current candidate and necessary actions from the store
  const currentCandidateId = useInterviewStore(state => state.currentCandidateId);
  const candidates = useInterviewStore(state => state.candidates);
  const updateCandidate = useInterviewStore(state => state.updateCandidate);
  const setInterviewState = useInterviewStore(state => state.setInterviewState);

  // Memoize the current candidate
  const currentCandidate = useMemo(
    () => currentCandidateId ? candidates[currentCandidateId] : null,
    [currentCandidateId, candidates]
  );

  // Local state to manage form inputs, pre-filled with existing data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  // When the component loads, populate the form with data from the store
  useEffect(() => {
    if (currentCandidate) {
      setFormData({
        name: currentCandidate.name || '',
        email: currentCandidate.email || '',
        phone: currentCandidate.phone || '',
      });
    }
  }, [currentCandidate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Update the candidate's details in the Zustand store
      updateCandidate(currentCandidateId, formData);
      
      // Simulate a brief delay for better UX
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Change the interview state using the proper action
      setInterviewState('ready-to-start');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Check for hydration first
  if (!isHydrated) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If there's no candidate, don't render anything
  if (!currentCandidate) {
    return null;
  }

  // Determine which fields are missing to render them conditionally
  const isNameMissing = !currentCandidate.name;
  const isEmailMissing = !currentCandidate.email;
  const isPhoneMissing = !currentCandidate.phone;

  const missingFieldsCount = [isNameMissing, isEmailMissing, isPhoneMissing].filter(Boolean).length;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <AlertCircle className="h-12 w-12 text-amber-500 mr-3" />
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Complete Your Profile</h2>
              <p className="text-gray-600">We need a few more details to get started</p>
            </div>
          </div>
          <p className="text-sm text-gray-500">
            We found some information from your resume, but we need {missingFieldsCount} more field{missingFieldsCount !== 1 ? 's' : ''} to proceed.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {isNameMissing && (
            <div className="space-y-2">
              <label htmlFor="name" className="flex items-center text-sm font-medium text-gray-700">
                <User className="h-4 w-4 mr-2" />
                Full Name
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter your full name"
              />
            </div>
          )}

          {isEmailMissing && (
            <div className="space-y-2">
              <label htmlFor="email" className="flex items-center text-sm font-medium text-gray-700">
                <Mail className="h-4 w-4 mr-2" />
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter your email address"
              />
            </div>
          )}

          {isPhoneMissing && (
            <div className="space-y-2">
              <label htmlFor="phone" className="flex items-center text-sm font-medium text-gray-700">
                <Phone className="h-4 w-4 mr-2" />
                Phone Number
              </label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
                placeholder="Enter your phone number"
              />
            </div>
          )}

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Save and Proceed
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> This information will be used to personalize your interview experience and for follow-up communications.
          </p>
        </div>
      </div>
    </div>
  );
};

export default MissingInfoForm;