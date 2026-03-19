"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, ChevronDown, Image as ImageIcon, X, Loader2, Camera, MapPin, MapPinOff, Zap, Menu, Clock } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { MessageItem } from './message-item';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { aiChatConversation, AiChatResponse } from '@/ai/flows/ai-chat-conversation';
import { toast } from '@/hooks/use-toast';
import { useUser, useFirestore, useCollection, useMemoFirebase, useAuth, setDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, serverTimestamp, getDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';
import { CameraCapture } from './camera-capture';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LOGO_URL = "https://i.postimg.cc/6qm5CjT8/E9AE7C06-EC57-4169-8F78-08C335745106.png";

export function ChatInterface({ onMenuClick }: { onMenuClick?: () => void }) {
  const { 
    currentSessionId, 
    setCurrentSession,
    selectedMode, 
    setMode,
    setTheme,
    theme
  } = useAppStore();

  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();

  const [input, setInput] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentResponse, setCurrentResponse] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [locationName, setLocationName] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  
  // High-fidelity status tracking
  const [loadingStatus, setLoadingStatus] = useState('NOVARIS AI 3');
  const [synthesisSeconds, setSynthesisSeconds] = useState(0);
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !user || !currentSessionId) return null;
    return query(
      collection(firestore, 'users', user.uid, 'conversations', currentSessionId, 'messages'),
      orderBy('createdAt', 'asc')
    );
  }, [firestore, user, currentSessionId]);

  const { data: messagesData } = useCollection(messagesQuery);
  const messages = messagesData || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, currentResponse, isLoading]);

  // Loading state management
  useEffect(() => {
    if (isLoading) {
      setSynthesisSeconds(0);
      setLoadingStatus('NOVARIS AI 3');
      timerRef.current = setInterval(() => {
        setSynthesisSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      setSynthesisSeconds(0);
      setLoadingStatus('NOVARIS AI 3');
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isLoading]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGetLocation = () => {
    if (locationName) {
      setLocationName(null);
      toast({ title: "Location Link Severed", description: "Geospatial data offline." });
      return;
    }

    setIsGettingLocation(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            const address = data.address.city || data.address.town || data.address.village || data.address.suburb || "Active Node";
            setLocationName(address);
            setIsGettingLocation(false);
            toast({ title: "Neural Link: Geospatial Active", description: `Location locked: ${address}` });
          } catch (e) {
            setLocationName(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`);
            setIsGettingLocation(false);
          }
        },
        () => {
          setIsGettingLocation(false);
          toast({ variant: "destructive", title: "Location Denied", description: "Optical sensors require GPS authorization." });
        }
      );
    } else {
      setIsGettingLocation(false);
    }
  };

  const processIntents = (text: string) => {
    const lower = text.toLowerCase();
    
    if (lower.includes("white mode") || lower.includes("light mode")) {
      setTheme('light');
    } else if (lower.includes("dark mode")) {
      setTheme('dark');
    }

    if (lower.includes("new chat")) {
      setCurrentSession(null);
      toast({ title: "Neural Link Reset", description: "Starting fresh conversation." });
      return true;
    }

    return false;
  };

  const saveMessage = (sessionId: string, role: 'user' | 'assistant', content: string, imageUrl?: string, currentUid?: string) => {
    const activeUid = currentUid || user?.uid;
    if (!firestore || !activeUid) return;
    
    const msgRef = doc(collection(firestore, 'users', activeUid, 'conversations', sessionId, 'messages'));
    
    setDocumentNonBlocking(msgRef, {
      id: msgRef.id,
      conversationId: sessionId,
      role,
      content,
      imageUrl: imageUrl || null,
      createdAt: serverTimestamp(),
    }, { merge: true });

    const convRef = doc(firestore, 'users', activeUid, 'conversations', sessionId);
    
    getDoc(convRef).then(convSnap => {
      const updateData: any = { updatedAt: serverTimestamp() };
      if (role === 'user' && (!convSnap.exists() || convSnap.data()?.title === 'New Conversation' || !convSnap.data()?.title)) {
        updateData.title = content.substring(0, 40) || 'Active Link';
      }
      setDocumentNonBlocking(convRef, updateData, { merge: true });
    });
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const handled = processIntents(input);
    if (handled) {
      setInput('');
      return;
    }

    let activeUser = user;
    if (!activeUser && auth) {
      try {
        const userCred = await signInAnonymously(auth);
        activeUser = userCred.user;
      } catch (e) {
        return;
      }
    }

    if (!activeUser || !firestore) return;

    let targetSessionId = currentSessionId;
    if (!targetSessionId) {
      const convRef = doc(collection(firestore, 'users', activeUser.uid, 'conversations'));
      targetSessionId = convRef.id;
      setDocumentNonBlocking(convRef, {
        id: targetSessionId,
        userId: activeUser.uid,
        title: 'New Conversation',
        aiMode: selectedMode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      }, { merge: true });
      setCurrentSession(targetSessionId);
    }

    const userMessage = input;
    const userImage = selectedImage;
    const userLoc = locationName;
    const userEmail = activeUser.email || '';
    
    setInput('');
    setSelectedImage(null);
    setIsLoading(true);
    setCurrentResponse('');
    setLoadingStatus('NOVARIS AI 3');

    saveMessage(targetSessionId, 'user', userMessage, userImage || undefined, activeUser.uid);

    try {
      const chatHistory = messages.map(m => ({
        role: (m.role === 'assistant' || m.role === 'model') ? 'model' : 'user',
        content: m.content,
        imageUrl: m.imageUrl
      }));

      const result = await aiChatConversation({
        message: userMessage,
        modelName: selectedMode,
        userEmail: userEmail,
        chatHistory: chatHistory as any,
        image: userImage || undefined,
        location: userLoc ? { readable: userLoc } : undefined
      });

      if (typeof result === 'object' && 'type' in result) {
        const aiRes = result as AiChatResponse;
        saveMessage(targetSessionId, 'assistant', aiRes.content, undefined, activeUser.uid);
      } else {
        let fullResponse = '';
        const iterator = result as AsyncIterable<string>;
        for await (const chunk of iterator) {
          fullResponse += chunk;
          setCurrentResponse(fullResponse);
          
          // Trigger "ALMOST DONE" state based on chunk flow
          if (fullResponse.length > 300) {
            setLoadingStatus('ALMOST DONE');
          }
        }
        saveMessage(targetSessionId, 'assistant', fullResponse, undefined, activeUser.uid);
      }
    } catch (error) {
      toast({ title: "Neural Link Interrupted", description: "Node reset. Try again.", variant: "destructive" });
    } finally {
      setIsLoading(false);
      setCurrentResponse('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-full bg-background relative overflow-hidden">
      <header className="mobile-header flex items-center justify-between px-3 md:px-8 border-b border-border/40 z-30 bg-background/80 backdrop-blur-xl shrink-0 h-16">
        <div className="flex items-center gap-2">
          {onMenuClick && (
            <Button variant="ghost" size="icon" onClick={onMenuClick} className="md:hidden rounded-full h-10 w-10 active:scale-90">
              <Menu className="h-5 w-5" />
            </Button>
          )}
          <div className="h-8 w-8 md:h-9 md:w-9 rounded-full logo-container-novaris border border-border bg-white flex shrink-0">
             <img src={LOGO_URL} className="logo-image-novaris" alt="Logo" />
          </div>
          <span className="glowing-name-novaris text-base md:text-xl mobile-logo-text whitespace-nowrap uppercase tracking-tighter font-black">NOVARIS AI</span>
        </div>

        <div className="flex items-center gap-1.5 md:gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                className="gap-2 font-bold text-[10px] md:text-xs uppercase tracking-widest rounded-full bg-secondary/50 border-primary/20 hover:border-primary/50 transition-all active:scale-95 px-2 md:px-4 h-8 md:h-10"
              >
                <Zap className="h-3 w-3 text-primary animate-pulse" />
                <span className="hidden sm:inline">{selectedMode}</span>
                <span className="sm:hidden">{selectedMode.split(' ')[1]}</span>
                <ChevronDown className="h-3 w-3 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-2xl shadow-2xl border-white/5 bg-background/95 backdrop-blur-xl">
              <DropdownMenuItem onClick={() => setMode('Novaris Normal')} className="cursor-pointer gap-2 p-3 rounded-xl font-bold">
                <div className="h-2 w-2 rounded-full bg-blue-500" />
                Normal Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMode('Novaris Deluxe')} className="cursor-pointer gap-2 p-3 rounded-xl font-bold">
                <div className="h-2 w-2 rounded-full bg-purple-500" />
                Deluxe Mode
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setMode('Novaris Premium')} className="cursor-pointer gap-2 p-3 rounded-xl font-bold">
                <div className="h-2 w-2 rounded-full bg-accent" />
                Premium Mode
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleGetLocation} 
            className={cn(
              "rounded-full gap-2 transition-all active:scale-95 px-2 md:px-4 h-8 md:h-10", 
              locationName ? "text-primary bg-primary/10" : "text-muted-foreground hover:bg-secondary"
            )}
            disabled={isGettingLocation}
          >
            {isGettingLocation ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : (locationName ? <MapPin className="h-3.5 w-3.5" /> : <MapPinOff className="h-3.5 w-3.5" />)}
          </Button>
        </div>
      </header>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 md:px-8 lg:px-24 xl:px-48"
      >
        {messages.length === 0 && !currentResponse && !isLoading ? (
          <div className="min-h-full flex flex-col items-center justify-center animate-in fade-in duration-1000 py-10">
            <div className="relative w-16 h-16 rounded-full bg-white logo-container-novaris mb-6 group shrink-0">
              <div className="rainbow-thinking-ring opacity-0 group-hover:opacity-100 transition-opacity" />
              <img src={LOGO_URL} alt="Novaris" className="logo-image-novaris relative z-10" />
            </div>
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-center mb-8 px-4">
              Hello, <span className="gemini-shimmer">I&apos;m NOVARIS AI</span>
            </h1>
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 w-full max-w-2xl px-2">
              {[
                "Research latest tech trends 2026",
                "Master Roblox Lua: Tower Defense script",
                "Explain Quantum Entanglement simply",
                "Nepal weather node (Kathmandu)"
              ].map((suggestion, i) => (
                <button 
                  key={i} 
                  onClick={() => setInput(suggestion)}
                  className="p-4 text-left rounded-2xl bg-secondary/30 hover:bg-secondary/60 border border-white/5 hover:border-primary/20 transition-all text-sm font-bold backdrop-blur-sm"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto w-full space-y-6">
            {messages.map((m) => (
              <MessageItem key={m.id} message={{...m, role: (m.role === 'assistant' || m.role === 'model') ? 'model' : 'user'}} />
            ))}
            {currentResponse && (
              <MessageItem 
                message={{ id: 'streaming', role: 'model', content: currentResponse, timestamp: Date.now() }} 
                isStreaming={true}
              />
            )}
            {isLoading && (
              <div className="flex animate-in fade-in duration-500 py-8 items-center gap-6">
                <div className="relative w-12 h-12 shrink-0">
                  <div className="rainbow-thinking-ring" />
                  <div className="relative w-full h-full rounded-full bg-white logo-container-novaris z-10 flex items-center justify-center">
                    <img src={LOGO_URL} alt="Novaris" className="logo-image-novaris" />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary animate-pulse">
                      {loadingStatus}
                    </span>
                    {synthesisSeconds > 8 && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground/60 font-mono">
                        <Clock className="h-3 w-3" />
                        <span>00:{synthesisSeconds.toString().padStart(2, '0')}</span>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-primary/40 animate-bounce [animation-delay:-0.3s]" />
                    <div className="h-1.5 w-1.5 rounded-full bg-primary/60 animate-bounce [animation-delay:-0.15s]" />
                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-bounce" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mobile-input-container px-3 pb-8 md:px-8 lg:px-24 xl:px-48 shrink-0">
        <div className="max-w-3xl mx-auto relative">
          {selectedImage && (
            <div className="absolute -top-16 left-2 z-10 group animate-in slide-in-from-bottom-2 duration-300">
              <div className="relative w-14 h-14 rounded-xl overflow-hidden border-2 border-primary shadow-2xl">
                <img src={selectedImage} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-1 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
          
          <div className="relative bg-secondary/40 backdrop-blur-2xl rounded-[2rem] border border-white/5 focus-within:border-primary/30 focus-within:bg-secondary/60 transition-all overflow-hidden p-1 shadow-2xl">
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageSelect} 
              className="hidden" 
              accept="image/*" 
            />
            <Textarea
              ref={textareaRef}
              placeholder="Query NOVARIS AI node..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[56px] max-h-[160px] border-none bg-transparent focus-visible:ring-0 resize-none pl-5 pr-28 py-4 text-base placeholder:text-muted-foreground/30 leading-relaxed overflow-y-auto"
            />
            <div className="absolute right-2 bottom-2 flex items-center gap-1">
              <Button 
                size="icon" 
                variant="ghost"
                onClick={() => fileInputRef.current?.click()}
                className="h-10 w-10 rounded-full text-muted-foreground hover:text-primary active:scale-90"
              >
                <ImageIcon className="h-5 w-5" />
              </Button>
              <Button 
                size="icon" 
                variant="ghost"
                onClick={() => setShowCamera(true)}
                className="h-10 w-10 rounded-full text-muted-foreground hover:text-primary active:scale-90"
              >
                <Camera className="h-5 w-5" />
              </Button>
              <Button 
                size="icon" 
                onClick={handleSend}
                disabled={(!input.trim() && !selectedImage) || isLoading}
                className="h-10 w-10 rounded-full bg-primary text-white hover:bg-primary/90 transition-all active:scale-85 disabled:opacity-20 shadow-lg shadow-primary/20"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
          <p className="mt-3 text-[9px] text-center text-muted-foreground font-bold uppercase tracking-[0.3em] opacity-40">
            Architects: Biplop & Prajol Devkota • 2026
          </p>
        </div>
      </div>

      {showCamera && (
        <CameraCapture 
          onCapture={(dataUri) => {
            setSelectedImage(dataUri);
            setShowCamera(false);
          }} 
          onClose={() => setShowCamera(false)} 
        />
      )}
    </div>
  );
}
