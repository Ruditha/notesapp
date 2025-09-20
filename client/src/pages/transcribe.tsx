import { useState } from "react";
import LiveTranscribe from "@/components/speech/LiveTranscribe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
export default function Transcribe() {
  const [title, setTitle] = useState<string>("Untitled Transcript");
  const [subject, setSubject] = useState<string>("Mathematics");
  const [isPublic, setIsPublic] = useState<boolean>(true);
  const [transcript, setTranscript] = useState<string>("");
  const { toast } = useToast();

  const handleSave = () => {
    // Persist transcript to localStorage
    try {
      const stored = JSON.parse(localStorage.getItem('quill_transcripts' ) || '[]');
      const id = `transcript_${Date.now()}`;
      const item = {
        id,
        title,
        subject,
        content: transcript,
        isPublic,
        uploader: { username: 'You', id: 'local' },
        createdAt: new Date().toISOString(),
      };
      stored.unshift(item);
      localStorage.setItem('quill_transcripts', JSON.stringify(stored));
    } catch (err) {
      console.error('Failed to save transcript to localStorage', err);
    }

    // Download transcript as txt
    const blob = new Blob([`Title: ${title}\nSubject: ${subject}\nPublic: ${isPublic}\n\n${transcript}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}-${new Date().toISOString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);

    toast({ title: 'Transcript saved', description: 'The transcription was downloaded to your device.' });
  };

  return (
    <div className="min-h-screen bg-background">

      <main className="max-w-4xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-4">Live Transcription</h1>
        <p className="text-sm text-muted-foreground mb-6">Use the live transcription tool to capture audio, edit, classify and save transcripts.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <LiveTranscribe onTranscript={(t) => setTranscript(t)} />

            <label className="block">
              <span className="text-sm font-medium">Edit Transcript</span>
              <textarea value={transcript} onChange={(e) => setTranscript(e.target.value)} className="w-full mt-2 p-3 rounded-md border bg-white dark:bg-gray-900 min-h-[200px]" />
            </label>
          </div>

          <aside className="md:col-span-1 space-y-4">
            <label className="block">
              <span className="text-sm font-medium">Title</span>
              <Input value={title} onChange={(e: any) => setTitle(e.target.value)} className="mt-2" />
            </label>

            <label className="block">
              <span className="text-sm font-medium">Subject</span>
              <Select defaultValue={subject} onValueChange={(v) => setSubject(v)}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mathematics">Mathematics</SelectItem>
                  <SelectItem value="English">English</SelectItem>
                  <SelectItem value="Physics">Physics</SelectItem>
                  <SelectItem value="Chemistry">Chemistry</SelectItem>
                </SelectContent>
              </Select>
            </label>

            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium">Visibility</div>
                <div className="text-sm text-muted-foreground">Choose whether this transcript is public or private.</div>
              </div>
              <div>
                <Button variant={isPublic ? 'default' : 'ghost'} size="sm" onClick={() => setIsPublic(true)} className="mr-2">Public</Button>
                <Button variant={!isPublic ? 'default' : 'ghost'} size="sm" onClick={() => setIsPublic(false)}>Private</Button>
              </div>
            </div>

            <div className="pt-4">
              <Button onClick={handleSave} className="w-full">Save / Publish</Button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
