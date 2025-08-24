'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Play, Pause, RotateCcw, CheckCircle, Brain, ArrowLeft, Home } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface VoiceExpense {
  description: string;
  amount: number;
  category: string;
  date: string;
  merchant?: string;
  confidence: number;
}

export default function VoiceExpenseInput() {
  const router = useRouter();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<string>('');
  const [parsedExpense, setParsedExpense] = useState<VoiceExpense | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          setTranscript(finalTranscript);
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        toast.error('Speech recognition failed');
      };
    }
  }, []);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
      
      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
      
      toast.success('Recording started');
    } catch (error) {
      toast.error('Microphone access denied');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      toast.success('Recording stopped');
    }
  }, [isRecording]);

  const processVoiceInput = useCallback(async () => {
    if (!transcript) {
      toast.error('No transcript available');
      return;
    }

    setIsProcessing(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock AI parsing of natural language
    const mockParsedExpense: VoiceExpense = {
      description: transcript,
      amount: extractAmount(transcript),
      category: extractCategory(transcript),
      date: new Date().toISOString().split('T')[0],
      merchant: extractMerchant(transcript),
      confidence: 87.5
    };
    
    setParsedExpense(mockParsedExpense);
    setIsProcessing(false);
    toast.success('Voice input processed successfully!');
  }, [transcript]);

  // Helper functions for AI parsing simulation
  const extractAmount = (text: string): number => {
    const amountMatch = text.match(/(\d+(?:\.\d{2})?)/);
    return amountMatch ? parseFloat(amountMatch[1]) : 0;
  };

  const extractCategory = (text: string): string => {
    const categories = {
      'food': 'Food & Dining',
      'restaurant': 'Food & Dining',
      'coffee': 'Food & Dining',
      'lunch': 'Food & Dining',
      'dinner': 'Food & Dining',
      'uber': 'Transportation',
      'taxi': 'Transportation',
      'gas': 'Transportation',
      'fuel': 'Transportation',
      'movie': 'Entertainment',
      'shopping': 'Shopping',
      'clothes': 'Shopping',
      'grocery': 'Shopping'
    };
    
    const lowerText = text.toLowerCase();
    for (const [keyword, category] of Object.entries(categories)) {
      if (lowerText.includes(keyword)) {
        return category;
      }
    }
    return 'Other';
  };

  const extractMerchant = (text: string): string => {
    const merchants = ['starbucks', 'mcdonalds', 'uber', 'amazon', 'walmart'];
    const lowerText = text.toLowerCase();
    
    for (const merchant of merchants) {
      if (lowerText.includes(merchant)) {
        return merchant.charAt(0).toUpperCase() + merchant.slice(1);
      }
    }
    return '';
  };

  const playAudio = useCallback(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  }, [isPlaying]);

  const resetRecording = useCallback(() => {
    setAudioBlob(null);
    setAudioUrl(null);
    setTranscript('');
    setParsedExpense(null);
    setIsPlaying(false);
  }, []);

  const addExpense = useCallback(async () => {
    if (!parsedExpense) return;

    try {
      // Here you would call your API to add the expense
      toast.success('Expense added successfully!');
      resetRecording();
    } catch (error) {
      toast.error('Failed to add expense');
    }
  }, [parsedExpense, resetRecording]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Navigation Header */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>

            <button
              onClick={() => router.push('/dashboard')}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-700 transition-colors"
            >
              <Home className="h-4 w-4" />
              <span>Dashboard</span>
            </button>

            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg">
                <Mic className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Voice Expense Input</h2>
                <p className="text-gray-600">Speak naturally to add expenses instantly</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recording Interface */}
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center">
          {/* Recording Button */}
          <div className="mb-6">
            <button
              onClick={isRecording ? stopRecording : startRecording}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
                isRecording 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                  : 'bg-blue-500 hover:bg-blue-600'
              }`}
            >
              {isRecording ? (
                <MicOff className="h-10 w-10 text-white" />
              ) : (
                <Mic className="h-10 w-10 text-white" />
              )}
            </button>
          </div>

          {/* Status */}
          <div className="mb-6">
            {isRecording && (
              <div className="flex items-center justify-center space-x-2 text-red-600">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="font-medium">Recording... Speak now</span>
              </div>
            )}
            {!isRecording && !audioBlob && (
              <p className="text-gray-600">Click the microphone to start recording</p>
            )}
          </div>

          {/* Example Phrases */}
          {!audioBlob && (
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <h4 className="font-medium text-blue-900 mb-2">Try saying:</h4>
              <div className="text-sm text-blue-700 space-y-1">
                <p>"I spent 25 dollars on lunch at McDonald's"</p>
                <p>"Paid 15.50 for coffee at Starbucks this morning"</p>
                <p>"Uber ride cost me 12 dollars"</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Audio Playback */}
      {audioUrl && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recorded Audio</h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={playAudio}
              className="flex items-center space-x-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            
            <button
              onClick={resetRecording}
              className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Reset</span>
            </button>

            <button
              onClick={processVoiceInput}
              disabled={isProcessing}
              className="flex items-center space-x-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors disabled:opacity-50"
            >
              <Brain className="h-4 w-4" />
              <span>{isProcessing ? 'Processing...' : 'Process with AI'}</span>
            </button>
          </div>
          
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={() => setIsPlaying(false)}
            className="hidden"
          />
        </div>
      )}

      {/* Transcript */}
      {transcript && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Transcript</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-800">{transcript}</p>
          </div>
        </div>
      )}

      {/* Processing State */}
      {isProcessing && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Processing Voice Input</h3>
            <p className="text-gray-600">AI is analyzing your speech...</p>
          </div>
        </div>
      )}

      {/* Parsed Results */}
      {parsedExpense && !isProcessing && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Parsed Expense</h3>
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-sm text-green-600 font-medium">
                {parsedExpense.confidence}% Confidence
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <input
                type="text"
                value={parsedExpense.description}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                readOnly
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Amount</label>
              <input
                type="text"
                value={`₹${parsedExpense.amount}`}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Category</label>
              <select className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500">
                <option>{parsedExpense.category}</option>
                <option>Food & Dining</option>
                <option>Transportation</option>
                <option>Shopping</option>
                <option>Entertainment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Date</label>
              <input
                type="date"
                value={parsedExpense.date}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex space-x-3">
            <button
              onClick={addExpense}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Add Expense
            </button>
            <button
              onClick={resetRecording}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
            >
              Record Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
