"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Loader2, Mail, Lock, UserPlus, LogIn, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useUser } from '@/firebase';
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signInAnonymously
} from 'firebase/auth';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  
  // Manual Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  React.useEffect(() => {
    if (user && !isUserLoading) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleAuthError = (error: any) => {
    console.error(error);
    let message = error.message || "An unexpected error occurred.";
    
    if (error.code === 'auth/operation-not-allowed') {
      message = "This login method is not enabled. Please enable Google, Email/Password, and Anonymous in your Firebase Console (Authentication > Sign-in method).";
    } else if (error.code === 'auth/invalid-credential') {
      message = "Invalid email or password. Please check your credentials.";
    } else if (error.code === 'auth/email-already-in-use') {
      message = "This email is already registered. Please login instead.";
    } else if (error.code === 'auth/weak-password') {
      message = "Password should be at least 6 characters.";
    }

    toast({
      title: "Authentication Failed",
      description: message,
      variant: "destructive",
    });
  };

  const handleGoogleLogin = async () => {
    if (!auth) return;
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({
        title: "Welcome to NOVARIS AI",
        description: "Neural link established successfully via Google.",
      });
      router.push('/');
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnonymousLogin = async () => {
    if (!auth) return;
    setIsLoading(true);
    try {
      await signInAnonymously(auth);
      toast({
        title: "Guest Node Active",
        description: "Entering ephemeral neural interface.",
      });
      router.push('/');
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !email || !password) return;
    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Access Granted",
        description: "Standard neural interface initialized.",
      });
      router.push('/');
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !email || !password || !name) return;
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName: name });
      toast({
        title: "Registry Complete",
        description: "Welcome to the NOVARIS AI ecosystem.",
      });
      router.push('/');
    } catch (error: any) {
      handleAuthError(error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 opacity-30 pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-accent/20 blur-[120px] rounded-full animate-pulse delay-1000" />
      </div>

      <div className="w-full max-w-md space-y-8 text-center animate-in fade-in zoom-in duration-700">
        <div className="space-y-4">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
            <div className="relative h-16 w-16 mx-auto rounded-2xl bg-gradient-to-tr from-primary via-accent to-purple-500 flex items-center justify-center shadow-2xl">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tighter glowing-name-novaris">NOVARIS AI</h1>
            <p className="text-muted-foreground font-bold uppercase tracking-[0.3em] text-[10px]">Neural Interface Protocol</p>
          </div>
        </div>

        <div className="glass-panel p-6 md:p-8 rounded-[2rem] border-white/5 space-y-6 shadow-2xl shadow-primary/5">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-secondary/50 rounded-xl p-1 mb-6">
              <TabsTrigger value="login" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">Login</TabsTrigger>
              <TabsTrigger value="signup" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-white">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="space-y-4 animate-in slide-in-from-left-2 duration-300">
              <form onSubmit={handleEmailLogin} className="space-y-4 text-left">
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="text-xs font-bold uppercase tracking-wider opacity-60 ml-1">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="login-email"
                      type="email" 
                      placeholder="name@example.com" 
                      className="pl-10 h-12 bg-secondary/30 border-white/5 rounded-xl focus:ring-primary/50"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-xs font-bold uppercase tracking-wider opacity-60 ml-1">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="login-password"
                      type="password" 
                      placeholder="••••••••" 
                      className="pl-10 h-12 bg-secondary/30 border-white/5 rounded-xl focus:ring-primary/50"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={isLoading} className="w-full h-12 rounded-xl bg-primary hover:bg-primary/90 gap-2 font-bold text-base transition-all active:scale-95 shadow-lg shadow-primary/20">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                  Enter Neural Core
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup" className="space-y-4 animate-in slide-in-from-right-2 duration-300">
              <form onSubmit={handleEmailSignup} className="space-y-4 text-left">
                <div className="space-y-2">
                  <Label htmlFor="signup-name" className="text-xs font-bold uppercase tracking-wider opacity-60 ml-1">Display Name</Label>
                  <div className="relative">
                    <Input 
                      id="signup-name"
                      type="text" 
                      placeholder="Your Name" 
                      className="h-12 bg-secondary/30 border-white/5 rounded-xl focus:ring-primary/50"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email" className="text-xs font-bold uppercase tracking-wider opacity-60 ml-1">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="signup-email"
                      type="email" 
                      placeholder="name@example.com" 
                      className="pl-10 h-12 bg-secondary/30 border-white/5 rounded-xl focus:ring-primary/50"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password" className="text-xs font-bold uppercase tracking-wider opacity-60 ml-1">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="signup-password"
                      type="password" 
                      placeholder="••••••••" 
                      className="pl-10 h-12 bg-secondary/30 border-white/5 rounded-xl focus:ring-primary/50"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <Button type="submit" disabled={isLoading} className="w-full h-12 rounded-xl bg-accent hover:bg-accent/90 gap-2 font-bold text-base transition-all active:scale-95 shadow-lg shadow-accent/20">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                  Register Node
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-white/5"></span>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold">
              <span className="bg-background px-2 text-muted-foreground/60">Social Identity</span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <Button 
              onClick={handleGoogleLogin} 
              disabled={isLoading}
              variant="outline"
              className="w-full h-12 rounded-xl bg-white/5 border-white/10 text-white hover:bg-white/10 gap-3 font-bold transition-all active:scale-95"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              Continue with Google
            </Button>

            <Button 
              onClick={handleAnonymousLogin} 
              disabled={isLoading}
              variant="secondary"
              className="w-full h-12 rounded-xl bg-secondary/50 border border-white/5 text-white hover:bg-secondary/70 gap-3 font-bold transition-all active:scale-95"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4 text-yellow-400" />}
              Enter as Guest Node
            </Button>
          </div>

          <div className="pt-4 space-y-2 opacity-50">
            <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-primary">
              Architected by Biplop Devkota & Prajol Devkota
            </p>
            <p className="text-[8px] text-muted-foreground uppercase tracking-widest">NOVARIS AI • Founders & Co-Founders</p>
          </div>
        </div>
      </div>
    </div>
  );
}