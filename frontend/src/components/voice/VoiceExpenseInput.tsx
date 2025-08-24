'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Mic, MicOff, Volume2, X, Brain } from 'lucide-react';

interface VoiceExpenseInputProps {
  onExpenseExtracted: (data: {
    amount: number;
    description: string;
    category?: string;
  }) => void;
  onClose: () => void;
}

export default function VoiceExpenseInput({ onExpenseExtracted, onClose }: VoiceExpenseInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const recognitionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    // Check if browser supports speech recognition
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Speech recognition not supported in this browser');
      return;
    }

    // Initialize speech recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-IN'; // Indian English

    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      setTranscript(finalTranscript + interimTranscript);
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      toast.error('Speech recognition error. Please try again.');
      setIsListening(false);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const startListening = async () => {
    try {
      // Start speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.start();
        setIsListening(true);
        setTranscript('');
      }

      // Start audio level monitoring
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioContextRef.current = new AudioContext();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);

      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
      
      const updateAudioLevel = () => {
        if (analyserRef.current && isListening) {
          analyserRef.current.getByteFrequencyData(dataArray);
          const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setAudioLevel(average);
          animationRef.current = requestAnimationFrame(updateAudioLevel);
        }
      };
      
      updateAudioLevel();
    } catch (error) {
      console.error('Error starting voice input:', error);
      toast.error('Unable to access microphone');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setAudioLevel(0);
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  const processVoiceInput = async () => {
    if (!transcript.trim()) {
      toast.error('No speech detected. Please try again.');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Mock AI processing (in real app, you'd send to your backend for NLP processing)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Extract expense data from transcript using simple regex patterns
      const expenseData = extractExpenseFromText(transcript);
      
      if (expenseData) {
        onExpenseExtracted(expenseData);
        toast.success('Expense extracted from voice! 🎉');
        onClose();
      } else {
        toast.error('Could not extract expense details. Please try again with more specific information.');
      }
    } catch (error) {
      console.error('Error processing voice input:', error);
      toast.error('Failed to process voice input');
    } finally {
      setIsProcessing(false);
    }
  };

  const extractExpenseFromText = (text: string) => {
    const lowerText = text.toLowerCase();
    
    // Extract amount using regex
    const amountMatch = lowerText.match(/(?:spent|paid|cost|price|amount|rupees?|rs\.?)\s*(?:of\s*)?(?:rs\.?\s*)?(\d+(?:\.\d{2})?)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : null;
    
    // Extract description
    let description = text;
    if (amountMatch) {
      description = text.replace(amountMatch[0], '').trim();
    }
    
    // Clean up description
    description = description
      .replace(/^(i\s+)?(spent|paid|bought|purchased)\s+/i, '')
      .replace(/\s+(for|on|at)\s+/i, ' at ')
      .trim();
    
    // Determine category based on keywords
    let category = 'Other';
    if (/food|restaurant|lunch|dinner|breakfast|coffee|tea|pizza|burger/i.test(lowerText)) {
      category = 'Food & Dining';
    } else if (/transport|taxi|uber|ola|bus|train|metro|petrol|fuel|gas/i.test(lowerText)) {
      category = 'Transportation';
    } else if (/shopping|clothes|shirt|shoes|electronics|mobile|laptop/i.test(lowerText)) {
      category = 'Shopping';
    } else if (/movie|cinema|entertainment|game|music/i.test(lowerText)) {
      category = 'Entertainment';
    } else if (/medical|doctor|medicine|hospital|pharmacy/i.test(lowerText)) {
      category = 'Healthcare';
    }
    
    if (amount && description) {
      return { amount, description, category };
    }
    
    return null;
  };

  const speakInstructions = () => {
    const utterance = new SpeechSynthesisUtterance(
      "Say something like: I spent 500 rupees on lunch at a restaurant, or I paid 200 for coffee"
    );
    utterance.lang = 'en-IN';
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Mic className="h-5 w-5 mr-2 text-primary-600" />
            Voice Expense Input
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Instructions */}
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <button
                onClick={speakInstructions}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                title="Hear instructions"
              >
                <Volume2 className="h-5 w-5" />
              </button>
            </div>
            <p className="text-gray-600 text-sm">
              Say something like: <br />
              <em>"I spent 500 rupees on lunch at a restaurant"</em> <br />
              <em>"I paid 200 for coffee at Starbucks"</em>
            </p>
          </div>

          {/* Voice Visualizer */}
          <div className="flex justify-center">
            <div className="relative">
              <button
                onClick={isListening ? stopListening : startListening}
                disabled={isProcessing}
                className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isListening 
                    ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                    : 'bg-primary-500 hover:bg-primary-600'
                } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                style={{
                  transform: isListening ? `scale(${1 + audioLevel / 500})` : 'scale(1)',
                }}
              >
                {isListening ? (
                  <MicOff className="h-8 w-8 text-white" />
                ) : (
                  <Mic className="h-8 w-8 text-white" />
                )}
              </button>
              
              {/* Audio level rings */}
              {isListening && (
                <>
                  <div 
                    className="absolute inset-0 rounded-full border-2 border-red-300 animate-ping"
                    style={{ opacity: audioLevel / 255 }}
                  ></div>
                  <div 
                    className="absolute inset-0 rounded-full border border-red-200"
                    style={{ 
                      transform: `scale(${1.2 + audioLevel / 400})`,
                      opacity: audioLevel / 400 
                    }}
                  ></div>
                </>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="text-center">
            {isListening && (
              <p className="text-green-600 font-medium">🎤 Listening...</p>
            )}
            {isProcessing && (
              <p className="text-blue-600 font-medium">🧠 Processing...</p>
            )}
            {!isListening && !isProcessing && (
              <p className="text-gray-500">Tap the microphone to start</p>
            )}
          </div>

          {/* Transcript */}
          {transcript && (
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">What you said:</h4>
              <p className="text-gray-900">{transcript}</p>
            </div>
          )}

          {/* Action Buttons */}
          {transcript && !isListening && (
            <div className="flex space-x-3">
              <button
                onClick={() => setTranscript('')}
                className="btn btn-secondary flex-1"
              >
                Clear
              </button>
              <button
                onClick={processVoiceInput}
                disabled={isProcessing}
                className="btn btn-primary flex-1 flex items-center justify-center"
              >
                {isProcessing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                ) : (
                  <Brain className="h-4 w-4 mr-2" />
                )}
                Extract Expense
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
