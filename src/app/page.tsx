"use client";

import React, { useState, useEffect, useRef } from 'react';
import { ChatSidebar } from '@/components/chat/sidebar';
import { ChatInterface } from '@/components/chat/chat-interface';
import { cn } from '@/lib/utils';

const LOGO_URL = "https://i.postimg.cc/6qm5CjT8/E9AE7C06-EC57-4169-8F78-08C335745106.png";

export default function Home() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLaunching, setIsLaunching] = useState(true);
  
  // Swipe logic
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLaunching(false);
    }, 1500); 
    return () => clearTimeout(timer);
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diff = touchEndX - touchStartX.current;
    
    // Swipe right (threshold of 70px)
    if (diff > 70 && !isSidebarOpen) {
      setIsSidebarOpen(true);
    }
    // Swipe left (threshold of 70px)
    if (diff < -70 && isSidebarOpen) {
      setIsSidebarOpen(false);
    }
    touchStartX.current = null;
  };

  if (isLaunching) {
    return (
      <div className="fixed inset-0 bg-background flex flex-col items-center justify-center z-[100] animate-in fade-in duration-1000">
        <div className="relative w-24 h-24 rounded-full bg-white logo-container-novaris border border-border shadow-sm animate-pulse">
          <img src={LOGO_URL} alt="Novaris" className="logo-image-novaris" />
        </div>
        <div className="mt-8 space-y-2 text-center">
          <h1 className="text-3xl font-black tracking-tighter glowing-name-novaris">NOVARIS AI</h1>
          <p className="text-muted-foreground text-[10px] font-bold tracking-[0.4em] uppercase">Neural Core • Era 2026</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="flex h-screen overflow-hidden bg-background"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-md z-[60] md:hidden transition-opacity duration-500"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed md:relative inset-y-0 left-0 z-[70] w-72 md:w-80 transform transition-transform duration-500 ease-novaris h-full",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        <ChatSidebar onClose={() => setIsSidebarOpen(false)} />
      </aside>

      <main className="flex-1 relative flex flex-col min-w-0">
        <div className="flex-1 overflow-hidden relative">
          <ChatInterface onMenuClick={() => setIsSidebarOpen(true)} />
        </div>
      </main>
    </div>
  );
}