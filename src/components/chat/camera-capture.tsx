"use client";

import React, { useEffect, useRef, useState } from 'react';
import { Camera, X, RefreshCw, Zap, FlipHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface CameraCaptureProps {
  onCapture: (dataUri: string) => void;
  onClose: () => void;
}

export function CameraCapture({ onCapture, onClose }: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const startCamera = async (mode: 'user' | 'environment') => {
    setIsInitializing(true);
    // Stop existing tracks
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: mode } 
      });
      setHasCameraPermission(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setHasCameraPermission(false);
      toast({
        variant: 'destructive',
        title: 'Neural Lens Offline',
        description: 'Please enable camera permissions to capture visual data.',
      });
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    startCamera(facingMode);

    return () => {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const takePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        onCapture(dataUri);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-2xl flex flex-col items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="relative w-full max-w-2xl bg-secondary/20 rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl">
        <header className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10 bg-gradient-to-b from-black/60 to-transparent">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-accent animate-pulse" />
            <span className="text-xs font-black uppercase tracking-[0.2em] text-white">
              Neural Lens: {facingMode === 'user' ? 'Front' : 'Back'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleCamera} 
              className="rounded-full bg-white/10 hover:bg-white/20 text-white"
              title="Flip Camera"
            >
              <FlipHorizontal className="h-5 w-5" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full bg-white/10 hover:bg-white/20 text-white">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </header>

        <div className="relative aspect-video bg-black flex items-center justify-center">
          {isInitializing && (
            <div className="flex flex-col items-center gap-3">
              <RefreshCw className="h-8 w-8 animate-spin text-primary" />
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Initializing Lens...</p>
            </div>
          )}
          
          <video 
            ref={videoRef} 
            className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`} 
            autoPlay 
            muted 
            playsInline
          />
          
          <canvas ref={canvasRef} className="hidden" />

          {hasCameraPermission === false && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8 space-y-4">
              <Camera className="h-12 w-12 text-muted-foreground opacity-20" />
              <h2 className="text-xl font-bold">Lens Offline</h2>
              <p className="text-sm text-muted-foreground max-w-xs">Optical sensors require authorization. Please check your browser settings.</p>
              <Button variant="outline" onClick={onClose} className="rounded-xl">Dismiss</Button>
            </div>
          )}
        </div>

        {hasCameraPermission === true && (
          <div className="p-8 flex justify-center bg-black/40 backdrop-blur-md">
            <button 
              onClick={takePhoto}
              className="group relative h-20 w-20 rounded-full border-4 border-white flex items-center justify-center transition-transform active:scale-95"
            >
              <div className="h-16 w-16 rounded-full bg-white group-hover:bg-primary transition-colors" />
            </button>
          </div>
        )}
      </div>
      <p className="mt-8 text-[10px] text-white/30 font-bold uppercase tracking-[0.3em]">
        Novaris • Expert Coders from Nepal • Era 2026
      </p>
    </div>
  );
}