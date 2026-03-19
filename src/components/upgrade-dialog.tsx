"use client";

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAppStore } from '@/lib/store';
import { Sparkles, Loader2, XCircle } from 'lucide-react';
import { Button } from './ui/button';

export function UpgradeDialog() {
  const { upgradeModalOpen, upgradeTargetPlan, closeUpgradeModal } = useAppStore();
  const [iframeLoading, setIframeLoading] = React.useState(true);

  const planLinks = {
    deluxe: 'https://www.paypal.com/ncp/payment/NDE4TNFBYP34U',
    premium: 'https://www.paypal.com/ncp/payment/SXSLDJ9JDZK5J'
  };

  const currentLink = upgradeTargetPlan ? planLinks[upgradeTargetPlan] : '';

  React.useEffect(() => {
    if (upgradeModalOpen) {
      setIframeLoading(true);
    }
  }, [upgradeModalOpen]);

  return (
    <Dialog open={upgradeModalOpen} onOpenChange={(open) => !open && closeUpgradeModal()}>
      <DialogContent className="sm:max-w-[600px] h-[85vh] flex flex-col p-0 overflow-hidden border-primary/20 bg-background/95 backdrop-blur-xl">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold">
            <Sparkles className={`h-6 w-6 ${upgradeTargetPlan === 'premium' ? 'text-accent' : 'text-primary'}`} />
            Upgrade to Novaris {upgradeTargetPlan?.charAt(0).toUpperCase()}{upgradeTargetPlan?.slice(1)}
          </DialogTitle>
          <DialogDescription>
            Complete your checkout securely via PayPal to unlock full access.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 relative bg-white/5 mx-6 mb-6 rounded-xl border border-white/10 overflow-hidden">
          {iframeLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-background z-10 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground animate-pulse">Initializing Secure Checkout...</p>
            </div>
          )}
          
          {currentLink ? (
            <iframe
              src={currentLink}
              className="w-full h-full border-none"
              onLoad={() => setIframeLoading(false)}
              title="PayPal Checkout"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center">
              <XCircle className="h-12 w-12 text-destructive" />
              <div>
                <h3 className="text-lg font-bold">Unable to load checkout</h3>
                <p className="text-sm text-muted-foreground">Please try selecting the plan again from settings.</p>
              </div>
              <Button onClick={closeUpgradeModal}>Close</Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}