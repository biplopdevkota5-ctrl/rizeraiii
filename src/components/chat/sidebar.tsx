"use client";

import React, { useState } from 'react';
import { Plus, MessageSquare, Settings, Trash2, Moon, Sun, X, LogOut, LogIn, Edit2, Check, Loader2, Sparkles, User, MoreVertical } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import Link from 'next/link';
import { useUser, useFirestore, useAuth, useCollection, useMemoFirebase, updateDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, doc, serverTimestamp } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const LOGO_URL = "https://i.postimg.cc/6qm5CjT8/E9AE7C06-EC57-4169-8F78-08C335745106.png";

interface ChatSidebarProps {
  onClose?: () => void;
}

export function ChatSidebar({ onClose }: ChatSidebarProps) {
  const router = useRouter();
  const { 
    currentSessionId, 
    setCurrentSession, 
    theme,
    setTheme
  } = useAppStore();

  const { user } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();

  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');

  const sessionsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'conversations'),
      orderBy('updatedAt', 'desc')
    );
  }, [firestore, user]);

  const { data: sessionsData, isLoading: sessionsLoading } = useCollection(sessionsQuery);
  const sessions = sessionsData || [];

  const handleNewChat = () => {
    setCurrentSession(null);
    if (onClose) onClose();
  };

  const handleDeleteSession = (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!firestore || !user) return;
    const docRef = doc(firestore, 'users', user.uid, 'conversations', sessionId);
    deleteDocumentNonBlocking(docRef);
    if (currentSessionId === sessionId) setCurrentSession(null);
    toast({ title: "Neural Link Purged", description: "History node cleared." });
  };

  const handleRenameSession = (e: React.MouseEvent, session: any) => {
    e.stopPropagation();
    setEditingSessionId(session.id);
    setNewTitle(session.title);
  };

  const saveNewTitle = () => {
    if (!firestore || !user || !editingSessionId || !newTitle.trim()) return;
    const docRef = doc(firestore, 'users', user.uid, 'conversations', editingSessionId);
    updateDocumentNonBlocking(docRef, { title: newTitle.trim(), updatedAt: serverTimestamp() });
    setEditingSessionId(null);
    toast({ title: "Neural ID Calibrated", description: "Link title updated." });
  };

  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
      router.push('/login');
    }
  };

  return (
    <div className="flex flex-col h-full bg-secondary/15 w-full border-r border-border/40 backdrop-blur-3xl overflow-hidden">
      <div className="p-5 flex flex-col gap-6 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white logo-container-novaris border border-border/50 shadow-sm flex items-center justify-center overflow-hidden shrink-0">
              <img src={LOGO_URL} alt="Novaris" className="logo-image-novaris" />
            </div>
            <span className="glowing-name-novaris text-xl whitespace-nowrap uppercase tracking-tighter font-black">NOVARIS AI</span>
          </div>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden rounded-full h-10 w-10 active:scale-90 bg-secondary/30">
              <X className="h-5 w-5" />
            </Button>
          )}
        </div>

        <Button 
          onClick={handleNewChat}
          className="w-full justify-start gap-3 bg-secondary/80 hover:bg-secondary text-foreground border border-border/20 rounded-[1.75rem] px-5 py-7 font-black shadow-lg transition-all active:scale-95 group uppercase text-xs tracking-widest"
        >
          <Plus className="h-5 w-5 text-primary group-hover:rotate-90 transition-transform duration-300" />
          Establish Link
        </Button>
      </div>

      <ScrollArea className="flex-1 px-3">
        <div className="space-y-1.5 mb-10">
          <p className="px-4 py-3 text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] opacity-40">Neural History</p>
          {!user ? (
            <div className="p-6 text-center bg-background/20 rounded-[2rem] border border-dashed border-border/30 mx-2 space-y-4">
              <p className="text-xs text-muted-foreground font-bold">Registry Required</p>
              <Link href="/login">
                <Button variant="outline" size="sm" className="w-full rounded-full gap-2 text-[10px] uppercase font-bold tracking-widest border-primary/20 hover:bg-primary/5 h-10">
                  <LogIn className="h-3.5 w-3.5" /> Establish Node
                </Button>
              </Link>
            </div>
          ) : sessionsLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-primary/30" /></div>
          ) : sessions.length > 0 ? (
            sessions.map((session) => (
              <div
                key={session.id}
                className={cn(
                  "group flex items-center p-2 rounded-2xl cursor-pointer transition-all relative mx-1 mb-2 h-14",
                  currentSessionId === session.id 
                    ? 'bg-secondary/60 text-foreground font-black shadow-sm' 
                    : 'hover:bg-secondary/30 text-muted-foreground font-bold'
                )}
                onClick={() => {
                  setCurrentSession(session.id);
                  if (onClose) onClose();
                }}
              >
                {/* Left-Side Utilities: Permanently Visible */}
                <div className="flex items-center gap-1 shrink-0 pr-2 border-r border-border/10">
                   <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 rounded-full hover:bg-primary/10 hover:text-primary active:scale-90"
                    onClick={(e) => handleRenameSession(e, session)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-9 w-9 rounded-full hover:bg-destructive/10 hover:text-destructive active:scale-90"
                    onClick={(e) => handleDeleteSession(e, session.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-2 px-3 flex-1 min-w-0">
                  <MessageSquare className={cn("h-4 w-4 shrink-0", currentSessionId === session.id ? "text-primary" : "opacity-40")} />
                  <span className="truncate text-sm tracking-tight">{session.title || 'Active Neural Link'}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center py-12 gap-3 opacity-30">
              <Sparkles className="h-8 w-8 text-muted-foreground" />
              <p className="text-center text-[10px] text-muted-foreground font-bold uppercase tracking-[0.2em]">No history established</p>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-5 bg-secondary/5 border-t border-border/10 backdrop-blur-2xl shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full justify-start gap-3 h-16 hover:bg-secondary/40 rounded-[1.75rem] px-3 transition-all active:scale-98">
              <div className="w-10 h-10 rounded-full bg-secondary overflow-hidden flex items-center justify-center border border-primary/20 shadow-inner shrink-0">
                {user?.photoURL ? (
                  <img src={user.photoURL} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <User className="h-5 w-5 text-primary" />
                )}
              </div>
              <div className="flex flex-col items-start min-w-0 flex-1">
                <span className="text-sm font-black truncate text-left w-full tracking-tight">
                  {user?.displayName || (user?.isAnonymous ? 'Guest Node' : user?.email?.split('@')[0]) || 'Disconnected'}
                </span>
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest opacity-60">
                  {user?.isAnonymous ? 'Ephemeral Link' : 'Secure Core'}
                </span>
              </div>
              <MoreVertical className="h-4 w-4 text-muted-foreground shrink-0" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="top" className="w-64 rounded-[1.75rem] shadow-2xl p-2 border-white/5 bg-background/98 backdrop-blur-xl mb-3 z-[100]">
            <Link href="/settings">
              <DropdownMenuItem className="cursor-pointer gap-3 p-4 rounded-xl">
                <Settings className="h-4 w-4 text-primary" /> 
                <span className="font-bold">Neural Preferences</span>
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem 
              className="cursor-pointer gap-3 p-4 rounded-xl"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-yellow-500" /> : <Moon className="h-4 w-4 text-blue-500" />} 
              <span className="font-bold">{theme === 'dark' ? 'White Interface' : 'Dark Interface'}</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/5 my-2" />
            {user && (
              <DropdownMenuItem className="cursor-pointer gap-3 p-4 rounded-xl text-destructive focus:text-destructive" onClick={handleLogout}>
                <LogOut className="h-4 w-4" /> 
                <span className="font-bold">Sever Link</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
        
        <div className="mt-5 px-3 flex flex-col gap-1 opacity-50">
          <p className="text-[10px] text-primary font-black uppercase tracking-[0.3em]">Era 2026</p>
          <p className="text-[9px] text-muted-foreground uppercase font-bold tracking-[0.1em]">Founders: Biplop & Prajol Devkota</p>
        </div>
      </div>

      <Dialog open={!!editingSessionId} onOpenChange={(open) => !open && setEditingSessionId(null)}>
        <DialogContent className="rounded-[2rem] border-white/5 bg-background/95 backdrop-blur-3xl p-6 md:p-8 max-w-[92%] md:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black tracking-tighter shimmer-text">Rename Neural ID</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <Input 
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="rounded-2xl h-14 bg-secondary/30 border-white/10 px-6 font-bold focus:ring-primary/50 text-base"
              placeholder="Enter link name..."
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && saveNewTitle()}
            />
          </div>
          <DialogFooter className="flex flex-row justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditingSessionId(null)} className="rounded-full h-12 px-5 font-bold uppercase text-[10px] tracking-widest">Cancel</Button>
            <Button onClick={saveNewTitle} className="rounded-full h-12 px-6 bg-primary text-white font-black uppercase text-[10px] tracking-widest shadow-lg active:scale-95">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
