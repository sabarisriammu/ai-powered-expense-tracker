'use client';

import { useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { Camera, Upload, X, Scan, Brain } from 'lucide-react';

interface ReceiptScannerProps {
  onReceiptScanned: (data: {
    amount: number;
    description: string;
    date: string;
    merchant?: string;
  }) => void;
  onClose: () => void;
}

export default function ReceiptScanner({ onReceiptScanned, onClose }: ReceiptScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [showCamera, setShowCamera] = useState(false);

  // Mock OCR function (in real app, you'd use Tesseract.js or Google Vision API)
  const extractReceiptData = async (imageData: string) => {
    setIsScanning(true);
    
    // Simulate OCR processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Mock extracted data (in real implementation, this would come from OCR)
    const mockData = {
      amount: Math.floor(Math.random() * 1000) + 50, // Random amount between 50-1050
      description: [
        'Restaurant Bill - Dominos Pizza',
        'Grocery Shopping - Big Bazaar',
        'Fuel - Indian Oil Petrol Pump',
        'Coffee - Cafe Coffee Day',
        'Medical - Apollo Pharmacy'
      ][Math.floor(Math.random() * 5)],
      date: new Date().toISOString().split('T')[0],
      merchant: [
        'Dominos Pizza',
        'Big Bazaar',
        'Indian Oil',
        'Cafe Coffee Day',
        'Apollo Pharmacy'
      ][Math.floor(Math.random() * 5)],
    };
    
    setIsScanning(false);
    onReceiptScanned(mockData);
    toast.success('Receipt scanned successfully! 🎉');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const imageData = e.target?.result as string;
          setPreviewImage(imageData);
          extractReceiptData(imageData);
        };
        reader.readAsDataURL(file);
      } else {
        toast.error('Please select an image file');
      }
    }
  };

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' } // Use back camera on mobile
      });
      setStream(mediaStream);
      setShowCamera(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera. Please upload an image instead.');
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      context?.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg');
      
      setPreviewImage(imageData);
      stopCamera();
      extractReceiptData(imageData);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <Scan className="h-5 w-5 mr-2 text-primary-600" />
            Receipt Scanner
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {!showCamera && !previewImage && (
            <div className="space-y-4">
              <div className="text-center">
                <Brain className="h-16 w-16 text-primary-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  AI-Powered Receipt Scanner
                </h3>
                <p className="text-gray-600 mb-6">
                  Automatically extract expense details from receipt images using AI
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={startCamera}
                  className="btn btn-primary flex items-center justify-center py-3"
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Take Photo
                </button>
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="btn btn-secondary flex items-center justify-center py-3"
                >
                  <Upload className="h-5 w-5 mr-2" />
                  Upload Image
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> For best results, ensure the receipt is well-lit and all text is clearly visible.
                </p>
              </div>
            </div>
          )}

          {/* Camera View */}
          {showCamera && (
            <div className="space-y-4">
              <div className="relative">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-lg"
                />
                <canvas ref={canvasRef} className="hidden" />
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={capturePhoto}
                  className="btn btn-primary flex-1 flex items-center justify-center"
                >
                  <Camera className="h-5 w-5 mr-2" />
                  Capture
                </button>
                <button
                  onClick={stopCamera}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Preview and Processing */}
          {previewImage && (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={previewImage}
                  alt="Receipt preview"
                  className="w-full rounded-lg max-h-64 object-contain"
                />
                {isScanning && (
                  <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center rounded-lg">
                    <div className="text-center text-white">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                      <p className="text-sm">Scanning receipt...</p>
                    </div>
                  </div>
                )}
              </div>

              {!isScanning && (
                <div className="flex space-x-3">
                  <button
                    onClick={() => extractReceiptData(previewImage)}
                    className="btn btn-primary flex-1 flex items-center justify-center"
                  >
                    <Brain className="h-5 w-5 mr-2" />
                    Scan Again
                  </button>
                  <button
                    onClick={() => setPreviewImage(null)}
                    className="btn btn-secondary"
                  >
                    Retake
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
