import React, { useState, useEffect, useRef } from "react";
import { useInterviewStore } from "../store/useinterviewstore";
import { parseResume } from "../utils/resumeParser";
import { Upload, FileText, AlertCircle, CheckCircle, Loader2 } from "lucide-react";

const ResumeUploader = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);
  
  const addCandidate = useInterviewStore((state) => state.addCandidate);
  const startCollectingInfo = useInterviewStore((state) => state.startCollectingInfo);
  const setHydrated = useInterviewStore((state) => state.setHydrated);
  
  useEffect(() => {
    setHydrated();
  }, [setHydrated]);

  const handleFileChange = async (file) => {
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Invalid file type. Please upload a PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      setError("File size too large. Please upload a file smaller than 10MB.");
      return;
    }

    setIsLoading(true);
    setError("");
    setUploadedFile(file);

    try {
      const extractedDetails = await parseResume(file);

      const candidateId = addCandidate({
        name: extractedDetails.name,
        email: extractedDetails.email,
        phone: extractedDetails.phone,
        resumeFileName: file.name,
      });

      if (
        !extractedDetails.name ||
        !extractedDetails.email ||
        !extractedDetails.phone
      ) {
        startCollectingInfo();
      } else {
        console.log(
          "All details extracted successfully for candidate:",
          candidateId
        );
      }
    } catch (parseError) {
      setError(parseError.toString());
      setUploadedFile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileChange(e.target.files[0]);
    }
  };

  const resetUpload = () => {
    setUploadedFile(null);
    setError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to AI Interview Assistant</h2>
        <p className="text-lg text-gray-600">
          Upload your resume to get started with your personalized interview experience
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <div
          className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-200 ${
            dragActive
              ? "border-blue-400 bg-blue-50"
              : error
              ? "border-red-300 bg-red-50"
              : uploadedFile
              ? "border-green-300 bg-green-50"
              : "border-gray-300 hover:border-gray-400"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            onChange={handleInputChange}
            disabled={isLoading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />

          {isLoading ? (
            <div className="space-y-4">
              <Loader2 className="h-12 w-12 text-blue-500 mx-auto animate-spin" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Processing Resume</h3>
                <p className="text-gray-600">Extracting your information...</p>
              </div>
            </div>
          ) : uploadedFile && !error ? (
            <div className="space-y-4">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Resume Uploaded Successfully!</h3>
                <p className="text-gray-600 mb-2">{uploadedFile.name}</p>
                <button
                  onClick={resetUpload}
                  className="text-sm text-blue-600 hover:text-blue-800 underline"
                >
                  Upload a different file
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <Upload className="h-12 w-12 text-gray-400 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {dragActive ? "Drop your resume here" : "Upload your resume"}
                </h3>
                <p className="text-gray-600 mb-4">
                  Drag and drop your PDF resume, or click to browse
                </p>
                <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                  <FileText className="h-4 w-4" />
                  <span>PDF format only</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500">
            Your resume will be processed securely and your information will be extracted automatically
          </p>
        </div>
      </div>
    </div>
  );
};

export default ResumeUploader;
