"use client";

import React from 'react';
import { ArrowLeft, Shield, Globe, Palette, Trash2, Users, Calendar } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/lib/store';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const { theme, setTheme, selectedMode, setMode, clearHistory } = useAppStore();

  const handleClearHistory = () => {
    clearHistory();
    toast({ 
      title: "Neural History Purged", 
      description: "Ephemeral conversation data has been wiped from local storage.",
      variant: "default"
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="h-16 border-b border-border flex items-center px-4 md:px-8 gap-4 glass-panel sticky top-0 z-20">
        <Link href="/">
          <Button variant="ghost" size="icon" className="rounded-full">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-xl font-bold tracking-tight">System Preferences</h1>
      </header>

      <main className="max-w-4xl mx-auto p-4 md:p-8 space-y-8 pb-20">
        {/* Founders Section - Calibrated for Era 2026 */}
        <section className="space-y-4 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center gap-2 text-primary">
            <Users className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Neural Architects (Era: 2026)</h2>
          </div>
          <Card className="border-primary/20 bg-primary/5 overflow-hidden backdrop-blur-sm">
            <CardContent className="pt-6">
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Biplop Card */}
                  <div className="space-y-3">
                    <div className="flex flex-col">
                      <p className="font-black text-[10px] tracking-[0.2em] text-primary uppercase opacity-70">Founder & Co-Founder</p>
                      <p className="font-bold text-2xl">Biplop Devkota</p>
                    </div>
                    <div className="space-y-2 text-sm text-muted-foreground bg-background/40 p-4 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">Age:</span> 15
                      </div>
                      <div className="flex items-start gap-2">
                        <Calendar className="h-4 w-4 shrink-0 mt-0.5" />
                        <div className="flex flex-col">
                          <span>English: Dec 10, 2011 AD</span>
                          <span>Nepali: 2068/08/25 BS</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Prajol Card */}
                  <div className="space-y-3">
                    <div className="flex flex-col">
                      <p className="font-black text-[10px] tracking-[0.2em] text-primary uppercase opacity-70">Founder & Co-Founder</p>
                      <p className="font-bold text-2xl">Prajol Devkota</p>
                    </div>
                    <div className="space-y-2 text-sm text-muted-foreground bg-background/40 p-4 rounded-2xl border border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">Age:</span> 15
                      </div>
                      <div className="flex items-start gap-2">
                        <Calendar className="h-4 w-4 shrink-0 mt-0.5" />
                        <div className="flex flex-col">
                          <span>English: Feb 1, 2012 AD</span>
                          <span>Nepali: 2068/10/19 BS</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-white/5">
                  <p className="text-sm text-muted-foreground leading-relaxed italic text-center">
                    "Visionary Expert Coders from Nepal. Architects of the Novaris Neural Core. We know everything."
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* AI Preferences */}
        <section className="space-y-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center gap-2 text-primary">
            <Globe className="h-5 w-5" />
            <h2 className="text-lg font-semibold">AI Configuration</h2>
          </div>
          <Card className="glass-panel">
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-3">
                <Label className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Response Reasoning Depth</Label>
                <RadioGroup value={selectedMode} onValueChange={(val) => setMode(val as any)} className="gap-2">
                  <div 
                    className={`flex items-center space-x-3 p-4 rounded-2xl transition-all border cursor-pointer ${selectedMode === 'Novaris Normal' ? 'bg-primary/10 border-primary/20' : 'bg-secondary/40 border-white/5 hover:bg-secondary/60'}`} 
                    onClick={() => setMode('Novaris Normal')}
                  >
                    <RadioGroupItem value="Novaris Normal" id="normal" />
                    <Label htmlFor="normal" className="flex flex-col cursor-pointer flex-1">
                      <span className="font-bold">Novaris Normal</span>
                      <span className="text-xs text-muted-foreground">Weak: Snappy but complicated responses</span>
                    </Label>
                  </div>
                  <div 
                    className={`flex items-center space-x-3 p-4 rounded-2xl transition-all border cursor-pointer ${selectedMode === 'Novaris Deluxe' ? 'bg-primary/10 border-primary/20' : 'bg-secondary/40 border-white/5 hover:bg-secondary/60'}`} 
                    onClick={() => setMode('Novaris Deluxe')}
                  >
                    <RadioGroupItem value="Novaris Deluxe" id="deluxe" />
                    <Label htmlFor="deluxe" className="flex flex-col cursor-pointer flex-1">
                      <span className="font-bold">Novaris Deluxe</span>
                      <span className="text-xs text-muted-foreground">Most Powerful: Most authoritative reasoning node</span>
                    </Label>
                  </div>
                  <div 
                    className={`flex items-center space-x-3 p-4 rounded-2xl transition-all border cursor-pointer ${selectedMode === 'Novaris Premium' ? 'bg-primary/10 border-primary/20' : 'bg-secondary/40 border-white/5 hover:bg-secondary/60'}`} 
                    onClick={() => setMode('Novaris Premium')}
                  >
                    <RadioGroupItem value="Novaris Premium" id="premium" />
                    <Label htmlFor="premium" className="flex flex-col cursor-pointer flex-1">
                      <span className="font-bold">Novaris Premium</span>
                      <span className="text-xs text-muted-foreground">Medium: Exhaustive reasoning analysis</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Appearance */}
        <section className="space-y-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center gap-2 text-primary">
            <Palette className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Appearance</h2>
          </div>
          <Card className="glass-panel">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between p-2">
                <div className="space-y-0.5">
                  <Label className="font-bold">Dark Interface</Label>
                  <p className="text-xs text-muted-foreground">Optimized for high-end display panels</p>
                </div>
                <Switch 
                  checked={theme === 'dark'} 
                  onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')} 
                />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Privacy */}
        <section className="space-y-4 pt-8 border-t border-border/50 animate-slide-up" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center gap-2 text-destructive">
            <Shield className="h-5 w-5" />
            <h2 className="text-lg font-semibold">Neural Privacy</h2>
          </div>
          <Card className="border-destructive/20 bg-destructive/5 backdrop-blur-sm">
            <CardContent className="pt-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label className="font-bold">Ephemeral Session Active</Label>
                  <p className="text-xs text-muted-foreground">All conversation data can be wiped for total security.</p>
                </div>
                <Button variant="destructive" size="sm" onClick={handleClearHistory} className="gap-2 rounded-full px-6">
                  <Trash2 className="h-4 w-4" /> Purge History
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
