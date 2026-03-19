
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Loader2, ArrowLeft, AlertCircle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OrbAnimation } from '@/components/voice/orb-animation';
import { aiChatConversation } from '@/ai/flows/ai-chat-conversation';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';

export default function VoiceModePage() {
  const router = useRouter();
  const { selectedMode } = useAppStore();
  
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [transcript, setTranscript] = useState('');
  const [aiText, setAiText] = useState('');
  
  const recognitionRef = useRef<any>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize Speech Recognition
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onresult = (event: any) => {
          const current = event.resultIndex;
          const transcriptValue = event.results[current][0].transcript;
          setTranscript(transcriptValue);
          
          if (event.results[current].isFinal) {
            handleVoiceCommand(transcriptValue);
          }
        };

        recognitionRef.current.onstart = () => {
          setIsListening(true);
          setHasPermission(true);
        };
        recognitionRef.current.onend = () => setIsListening(false);
        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsListening(false);
          if (event.error === 'not-allowed') {
            setHasPermission(false);
            toast({
              title: "Mic Permission Denied",
              description: "Please enable microphone access in your browser settings to talk with the Novaris Voice Agent.",
              variant: "destructive"
            });
          }
        };
      } else {
        toast({
          title: "Browser Not Supported",
          description: "Speech recognition is not supported in this browser. Try Chrome or Edge.",
          variant: "destructive"
        });
      }
    }

    // Check for existing permission on mount
    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(() => setHasPermission(true))
      .catch(() => setHasPermission(false));

    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleListening = async () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      // Explicitly ask for permission if not granted
      if (hasPermission === false) {
        try {
          await navigator.mediaDevices.getUserMedia({ audio: true });
          setHasPermission(true);
        } catch (e) {
          toast({
            title: "Microphone Required",
            description: "Novaris Voice Agent requires microphone access to function.",
            variant: "destructive"
          });
          return;
        }
      }

      if (audioRef.current) {
        audioRef.current.pause();
        setIsSpeaking(false);
      }
      setTranscript('');
      setAiText('');
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Recognition start error:", e);
      }
    }
  };

  const handleVoiceCommand = async (text: string) => {
    if (!text.trim()) return;
    
    setIsProcessing(true);
    setAiText('Neuralizing pulse...');
    
    try {
      const result = await aiChatConversation({
        message: text,
        modelName: selectedMode,
        chatHistory: [] // Ephemeral for Voice mode
      });

      let fullResponse = '';
      if (typeof result === 'object' && 'type' in result) {
        fullResponse = "Visual synthesis complete. Description transmitted to neural link.";
      } else {
        for await (const chunk of result as AsyncIterable<string>) {
          fullResponse += chunk;
        }
      }
      
      setAiText(fullResponse);
      
      // Convert to Speech
      const { audioUri } = await textToSpeech({ text: fullResponse });
      
      // Play Audio
      setIsSpeaking(true);
      const audio = new Audio(audioUri);
      audioRef.current = audio;
      audio.onended = () => {
        setIsSpeaking(false);
        setIsProcessing(false);
        audioRef.current = null;
      };
      audio.play().catch(e => {
        console.error("Audio play error:", e);
        setIsSpeaking(false);
        setIsProcessing(false);
      });
    } catch (error) {
      console.error(error);
      setAiText("Connection interrupted. Please try again.");
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6 z-[1000] overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-primary/5 blur-[120px] rounded-full animate-pulse" />
      
      <header className="absolute top-8 left-8 right-8 flex justify-between items-center">
        <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-white" onClick={() => router.push('/')}>
          <ArrowLeft className="h-4 w-4" /> Exit Voice Agent
        </Button>
        <div className="flex items-center gap-2">
          <div className={cn("h-2 w-2 rounded-full animate-pulse", hasPermission === false ? "bg-destructive" : "bg-green-500")} />
          <span className="text-xs font-bold tracking-widest uppercase opacity-50">
            {hasPermission === false ? "Permission Required" : "Neural Link Active"}
          </span>
        </div>
      </header>

      <main className="flex flex-col items-center justify-center space-y-12 max-w-2xl w-full text-center">
        <OrbAnimation 
          isListening={isListening} 
          isSpeaking={isSpeaking} 
        />
        
        <div className="space-y-4 min-h-[140px] px-4 w-full">
          {hasPermission === false ? (
            <div className="flex flex-col items-center gap-4 animate-in fade-in zoom-in">
              <AlertCircle className="h-12 w-12 text-destructive" />
              <div className="space-y-2">
                <h2 className="text-2xl font-bold">Microphone Access Denied</h2>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                  The Voice Agent needs your microphone to interact. Please enable microphone permissions in your browser.
                </p>
              </div>
              <Button onClick={toggleListening} variant="outline" className="rounded-full">
                Try Again
              </Button>
            </div>
          ) : (
            <>
              {transcript && (
                <p className="text-lg font-medium text-muted-foreground animate-in fade-in slide-in-from-bottom-2">
                  &ldquo;{transcript}&rdquo;
                </p>
              )}
              
              {aiText && (
                <h2 className="text-2xl md:text-3xl font-bold shimmer-text leading-tight animate-in fade-in slide-in-from-bottom-4">
                  {aiText}
                </h2>
              )}
              
              {!transcript && !aiText && !isProcessing && (
                <div className="space-y-2">
                  <h1 className="text-4xl font-black tracking-tighter">I&apos;m Listening</h1>
                  <p className="text-muted-foreground">Tap the neural orb or button to speak</p>
                </div>
              )}

              {isProcessing && !isSpeaking && (
                <div className="flex items-center justify-center gap-2 text-accent animate-pulse">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span className="font-bold tracking-widest uppercase text-xs">Synthesizing...</span>
                </div>
              )}
            </>
          )}
        </div>

        {hasPermission !== false && (
          <div className="flex items-center gap-6">
            <Button 
              size="lg" 
              variant={isListening ? "destructive" : "default"}
              className={cn(
                "h-24 w-24 rounded-full shadow-2xl transition-all duration-500 hover:scale-110",
                isListening && "scale-110 animate-pulse"
              )}
              onClick={toggleListening}
            >
              {isListening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
            </Button>
          </div>
        )}
      </main>

      <footer className="absolute bottom-8 flex flex-col items-center gap-4 text-center">
        <div className="flex gap-4 p-2 bg-secondary/50 backdrop-blur-xl rounded-2xl border border-white/5">
          <div className="px-4 py-2 text-[10px] font-bold tracking-widest text-muted-foreground border-r border-white/5">
            VOICE: ALGENIB
          </div>
          <div className="px-4 py-2 text-[10px] font-bold tracking-widest text-primary">
            MODE: {selectedMode.toUpperCase()}
          </div>
        </div>
        
        <div className="space-y-1">
          <p className="text-[10px] text-muted-foreground/50 uppercase tracking-[0.3em] flex items-center justify-center gap-2">
             <Sparkles className="h-3 w-3 text-primary" />
             Founders: <span className="text-primary font-bold">Biplop Devkota / Prajol Devkota</span>
          </p>
          <p className="text-[9px] text-muted-foreground/30 uppercase tracking-[0.4em]">
            Novaris Neural Core • Expert Coders from Nepal
          </p>
        </div>
      </footer>
    </div>
  );
}
