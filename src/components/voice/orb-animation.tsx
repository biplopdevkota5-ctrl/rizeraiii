"use client";

import React from 'react';
import { cn } from '@/lib/utils';

interface OrbAnimationProps {
  isListening: boolean;
  isSpeaking: boolean;
  className?: string;
}

export function OrbAnimation({ isListening, isSpeaking, className }: OrbAnimationProps) {
  return (
    <div className={cn("orb-container", className)}>
      <div className={cn(
        "orb-layer orb-layer-1",
        (isListening || isSpeaking) ? "animate-pulse" : "opacity-20"
      )} />
      <div className={cn(
        "orb-layer orb-layer-2",
        (isListening || isSpeaking) ? "animate-pulse delay-75" : "opacity-20"
      )} />
      <div className={cn(
        "orb-layer orb-layer-3",
        (isListening || isSpeaking) ? "animate-pulse delay-150" : "opacity-20"
      )} />
      
      {/* Core */}
      <div className={cn(
        "relative w-32 h-32 rounded-full bg-gradient-to-tr from-primary via-accent to-purple-500 shadow-2xl flex items-center justify-center transition-all duration-500",
        isListening && "scale-125 shadow-primary/50",
        isSpeaking && "scale-110 shadow-accent/50 animate-pulse"
      )}>
        <div className="w-full h-full rounded-full bg-white/10 backdrop-blur-sm border border-white/20" />
      </div>
      
      {/* Visualizer bars for when active */}
      {(isListening || isSpeaking) && (
        <div className="absolute inset-0 flex items-center justify-center gap-1">
          {[...Array(5)].map((_, i) => (
            <div 
              key={i} 
              className={cn(
                "w-1 bg-white rounded-full transition-all duration-300",
                isListening ? "animate-bounce" : "animate-pulse"
              )}
              style={{ 
                height: `${Math.random() * 40 + 20}px`,
                animationDelay: `${i * 0.1}s` 
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}