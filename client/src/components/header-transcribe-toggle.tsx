import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Mic } from 'lucide-react';
import LiveTranscribe from '@/components/speech/LiveTranscribe';

export function LiveTranscribeToggle() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline" size="icon" aria-label="Open live transcribe" title="Live Transcribe">
        <Mic className="h-4 w-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Live Transcription</DialogTitle>
          </DialogHeader>
          <LiveTranscribe />
        </DialogContent>
      </Dialog>
    </>
  );
}

export default LiveTranscribeToggle;
