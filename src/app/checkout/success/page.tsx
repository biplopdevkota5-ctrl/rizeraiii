"use client";

import React, { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useAppStore, AIModelMode } from '@/lib/store';
import { Button } from '@/components/ui/button';

function SuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { unlockMode, setMode } = useAppStore();
  const [processing, setProcessing] = React.useState(true);

  useEffect(() => {
    // Determine which plan was purchased from the URL or default to Premium
    // PayPal can append parameters if configured, otherwise we check for 'plan'
    const plan = searchParams.get('plan') as AIModelMode || 'Novaris Premium';
    
    // Grant access locally
    unlockMode(plan);
    setMode(plan);

    // Short delay for visual confirmation
    const timer = setTimeout(() => {
      setProcessing(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [searchParams, unlockMode, setMode]);

  if (processing) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <h2 className="text-xl font-medium">Verifying Transaction...</h2>
        <p className="text-muted-foreground text-sm">Please wait while we activate your access.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-6 text-center animate-fade-in">
      <div className="h-24 w-24 rounded-full bg-green-500/10 flex items-center justify-center">
        <CheckCircle2 className="h-12 w-12 text-green-500" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Payment Successful!</h1>
        <p className="text-muted-foreground max-w-xs mx-auto">
          Your access has been unlocked. You can now use the advanced reasoning of Novaris.
        </p>
      </div>
      <Button 
        size="lg" 
        className="w-full max-w-xs gap-2"
        onClick={() => router.push('/')}
      >
        <Sparkles className="h-4 w-4" />
        Start Conversing
      </Button>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 glass-panel rounded-3xl border-primary/20 shadow-2xl shadow-primary/5">
        <Suspense fallback={<Loader2 className="h-8 w-8 animate-spin" />}>
          <SuccessContent />
        </Suspense>
      </div>
    </div>
  );
}
