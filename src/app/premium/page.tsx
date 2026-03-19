"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';

export default function PremiumReturnPage() {
  const router = useRouter();
  const { unlockMode, setMode } = useAppStore();
  const [status, setStatus] = useState<'verifying' | 'success'>('verifying');

  useEffect(() => {
    // Automatically grant access to Premium
    unlockMode('Novaris Premium');
    setMode('Novaris Premium');

    const timer = setTimeout(() => {
      setStatus('success');
    }, 1500);

    return () => clearTimeout(timer);
  }, [unlockMode, setMode]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 glass-panel rounded-3xl border-primary/20 shadow-2xl text-center space-y-8 animate-fade-in">
        <div className="flex justify-center">
          {status === 'verifying' ? (
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
            </div>
          ) : (
            <div className="h-20 w-20 rounded-full bg-green-500/10 flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10 text-green-500" />
            </div>
          )}
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight">
            {status === 'verifying' ? 'Activating Premium...' : 'Premium Unlocked!'}
          </h1>
          <p className="text-muted-foreground text-sm">
            {status === 'verifying' 
              ? 'Finalizing your secure transaction...' 
              : 'You now have full access to exhaustive Novaris Premium reasoning.'}
          </p>
        </div>

        {status === 'success' && (
          <Button 
            className="w-full h-12 gap-2 text-base font-semibold"
            onClick={() => router.push('/')}
          >
            <Sparkles className="h-5 w-5" />
            Start Premium Chat
          </Button>
        )}
      </div>
    </div>
  );
}
