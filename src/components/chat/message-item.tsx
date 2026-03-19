"use client";

import React, { useState } from 'react';
import { Copy, RefreshCw, Check, User, Video, Download, ExternalLink, Sparkles } from 'lucide-react';
import { ChatMessage } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useUser } from '@/firebase';
import { cn } from '@/lib/utils';

interface MessageItemProps {
  message: ChatMessage;
  onRegenerate?: () => void;
  isLast?: boolean;
  isStreaming?: boolean;
}

const LOGO_URL = "https://i.postimg.cc/6qm5CjT8/E9AE7C06-EC57-4169-8F78-08C335745106.png";

const CodeBlock = ({ language, value }: { language: string; value: string }) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    toast({ title: "Neural Code Copied" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative my-6 group/code rounded-2xl overflow-hidden border border-primary/20 bg-secondary/30 shadow-2xl animate-in zoom-in-95 duration-300">
      <div className="flex items-center justify-between px-4 py-2.5 bg-secondary/50 border-b border-white/5">
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">NODE: {language || 'NEURAL_CODE'}</span>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 rounded-full hover:bg-primary/10"
          onClick={copy}
        >
          {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
        </Button>
      </div>
      <div className="p-5 overflow-x-auto max-w-full">
        <pre className="text-[13px] md:text-sm font-code leading-relaxed text-foreground/90">
          <code>{value}</code>
        </pre>
      </div>
    </div>
  );
};

export function MessageItem({ message, onRegenerate, isLast, isStreaming }: MessageItemProps) {
  const { user } = useUser();
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    toast({ title: "Neural link data copied" });
    setTimeout(() => setCopied(false), 2000);
  };

  const isUser = message.role === 'user';
  const isVideo = message.content.startsWith('data:video/') || message.content.includes('.mp4');
  const isLogoManifestation = message.content.includes("Neural Identity Manifested");

  return (
    <div className={cn("flex w-full group animate-in fade-in slide-in-from-bottom-3 duration-500 ease-novaris", isUser ? "justify-end" : "justify-start")}>
      <div className={cn("flex gap-3 md:gap-5 max-w-full md:max-w-3xl w-full", isUser ? "flex-row-reverse" : "flex-row")}>
        {/* Avatar Node */}
        <div className="shrink-0 mt-1">
          {isUser ? (
            <div className="w-9 h-9 rounded-full bg-secondary/80 flex items-center justify-center overflow-hidden border border-white/10 shadow-sm">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
              ) : (
                <User className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
          ) : (
            <div className="relative w-9 h-9">
              {isStreaming && <div className="rainbow-thinking-ring scale-110" />}
              <div className="relative w-9 h-9 rounded-full bg-white logo-container-novaris shadow-xl border border-border/50 flex items-center justify-center z-10 overflow-hidden">
                <img src={LOGO_URL} alt="Novaris" className="logo-image-novaris" />
              </div>
            </div>
          )}
        </div>

        {/* Content Node */}
        <div className={cn("flex flex-col gap-2 flex-1 min-w-0", isUser ? "items-end" : "items-start")}>
          <div className={cn(isUser ? "chat-bubble-user" : "w-full py-1 text-foreground/90", isUser ? "max-w-[92%]" : "max-w-full")}>
            
            {/* User Photo Capture Display */}
            {message.imageUrl && (
              <div className="mb-6 overflow-hidden rounded-[2rem] border border-primary/20 max-w-sm relative group/image bg-secondary/20 shadow-2xl animate-in zoom-in-95 duration-300">
                <img 
                  src={message.imageUrl} 
                  alt="Neural capture" 
                  className="w-full h-auto object-cover cursor-zoom-in hover:opacity-90 transition-opacity" 
                  onClick={() => window.open(message.imageUrl, '_blank')}
                />
              </div>
            )}

            {/* Logo Hologram Box */}
            {isLogoManifestation ? (
              <div className="hologram-box my-6 animate-in zoom-in duration-700">
                <div className="flex flex-col items-center gap-6">
                  <div className="relative w-32 h-32">
                    <div className="rainbow-thinking-ring scale-125" />
                    <div className="relative w-32 h-32 rounded-full bg-white logo-container-novaris shadow-2xl border border-primary/50 flex items-center justify-center z-10 overflow-hidden">
                      <img src={LOGO_URL} alt="Novaris Logo" className="logo-image-novaris" />
                    </div>
                  </div>
                  <div className="text-center space-y-2">
                    <h3 className="text-2xl font-black glowing-name-novaris">NOVARIS AI</h3>
                    <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-primary/70">Neural Identity Node • 85% Scale</p>
                    <p className="text-xs text-muted-foreground max-w-xs leading-relaxed">
                      Architected by Biplop & Prajol Devkota for the Era of 2026. Apex Clarity established.
                    </p>
                  </div>
                </div>
              </div>
            ) : isVideo ? (
              <div className="mb-6 overflow-hidden rounded-[2.5rem] border border-primary/30 max-w-md relative group/video bg-black shadow-2xl animate-in zoom-in-95 duration-500">
                <video src={message.content} controls className="w-full h-auto" />
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/60 rounded-full flex items-center gap-2 text-[10px] font-black text-white backdrop-blur-md border border-white/10 tracking-[0.15em] uppercase">
                   <Video className="h-3 w-3 text-primary animate-pulse" />
                   NEURAL VIDEO SYNTHESIS
                </div>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none text-[15px] md:text-[17px] font-medium leading-relaxed break-words">
                <ReactMarkdown 
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({node, ...props}) => <h1 className="text-xl md:text-2xl font-black tracking-tight mb-5 mt-2 shimmer-text" {...props} />,
                    p: ({node, ...props}) => <p className="mb-4 last:mb-0 leading-relaxed" {...props} />,
                    a: ({node, ...props}) => (
                      <span className="inline-block my-1 px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-xl shadow-sm transition-all hover:bg-primary/20 animate-in zoom-in-95">
                        <a 
                          {...props} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-primary font-black flex items-center gap-1.5 no-underline uppercase text-[10px] tracking-widest"
                        >
                          {props.children}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </span>
                    ),
                    code: ({node, inline, className, children, ...props}: any) => {
                      const match = /language-(\w+)/.exec(className || '');
                      const language = match ? match[1] : '';
                      const value = String(children).replace(/\n$/, '');

                      if (inline) {
                        return (
                          <code className="bg-secondary/60 px-1.5 py-0.5 rounded-md text-[13px] font-code border border-white/5 text-primary" {...props}>
                            {children}
                          </code>
                        );
                      }
                      return <CodeBlock language={language} value={value} />;
                    },
                  }}
                >
                  {message.content}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* Action Node */}
          {!isUser && message.id !== 'streaming' && !isVideo && !isLogoManifestation && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity mt-2">
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full text-muted-foreground hover:text-primary"
                onClick={copyToClipboard}
              >
                {copied ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
