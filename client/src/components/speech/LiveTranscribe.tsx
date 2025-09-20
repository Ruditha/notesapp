import React, { useEffect, useRef, useState } from "react";

interface LiveTranscribeProps {
  initialText?: string;
  onTranscript?: (text: string) => void;
}

export default function LiveTranscribe({ initialText = "", onTranscript }: LiveTranscribeProps) {
  const [available, setAvailable] = useState<boolean>(true);
  const [listening, setListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>(initialText);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (onTranscript) onTranscript(transcript);
  }, [transcript, onTranscript]);

  useEffect(() => {
    // Feature detect
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setAvailable(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      // Show final + interim for smooth live update
      setTranscript((prev) => {
        // If final transcript exists, append it; otherwise replace interim
        if (finalTranscript) return prev + finalTranscript + " ";
        return prev.replace(/\u200B/g, "") + interim;
      });
    };

    recognition.onerror = (err: any) => {
      // Stop on errors to avoid noisy console messages
      console.error("Speech recognition error:", err);
      setListening(false);
      try {
        recognition.stop();
      } catch (_) {}
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      try {
        recognition.stop();
      } catch (_) {}
      recognitionRef.current = null;
    };
  }, []);

  const start = async () => {
    if (!recognitionRef.current) return;
    try {
      setTranscript((t) => t.replace(/\u200B/g, ""));
      recognitionRef.current.start();
      setListening(true);
    } catch (err) {
      console.error("Failed to start speech recognition:", err);
      setListening(false);
    }
  };

  const stop = () => {
    try {
      recognitionRef.current?.stop();
    } catch (_) {}
    setListening(false);
  };

  const clear = () => setTranscript("");

  const downloadTxt = () => {
    const blob = new Blob([transcript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `live-note-${new Date().toISOString()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!available) {
    return (
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100">
        <h3 className="text-lg font-medium mb-2">Live Note Taking (Speech-to-Text)</h3>
        <p className="text-sm text-gray-600">Your browser does not support the Web Speech API. Use Chrome or Edge for live transcription, or choose an external STT provider.</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100">
      <h3 className="text-lg font-medium mb-2">Live Note Taking (Speech-to-Text)</h3>

      <div className="flex items-center gap-2 mb-3">
        <button
          className={`px-3 py-1 rounded-md text-white ${listening ? 'bg-red-600 hover:bg-red-700' : 'bg-primary hover:bg-primary/90'}`}
          onClick={() => (listening ? stop() : start())}
        >
          {listening ? 'Stop' : 'Start'}
        </button>
        <button onClick={clear} className="px-3 py-1 rounded-md bg-gray-100 dark:bg-gray-700">Clear</button>
        <button onClick={downloadTxt} className="px-3 py-1 rounded-md bg-gray-100 dark:bg-gray-700">Download</button>
      </div>

      <div className="min-h-[120px] max-h-64 overflow-auto whitespace-pre-wrap bg-gray-50 dark:bg-gray-900 p-3 rounded-md border border-gray-100">
        {transcript || <span className="text-gray-400">No transcription yet. Click Start and speak clearly.</span>}
      </div>

      <p className="text-xs text-gray-500 mt-2">Note: This uses your browser's Web Speech API. It's client-side only; nothing is sent to our servers.</p>
    </div>
  );
}
