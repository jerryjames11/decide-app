'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardTitle, CardSubtitle, BigButton, ResultBanner } from './ui';

// Minimal shape of the Web Speech API we rely on — not fully typed in lib.dom.d.ts.
type SpeechRecognitionResultLike = { transcript: string };
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: { results: { [key: number]: { [key: number]: SpeechRecognitionResultLike } } }) => void) | null;
}
type WindowWithSpeech = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as WindowWithSpeech;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

type VoiceTabProps = {
  onDecision: (text: string) => void;
};

export function VoiceTab({ onDecision }: VoiceTabProps) {
  const [inputValue, setInputValue] = useState('');
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [micStatus, setMicStatus] = useState(() =>
    supported ? '' : 'Voice input not supported in this browser — try Chrome.'
  );
  const [result, setResult] = useState('');
  const [showResult, setShowResult] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionCtor();
    if (!SpeechRecognitionCtor) {
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setMicStatus('🎙️ Listening... say your options');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputValue((prev) => (prev ? `${prev}, ${transcript}` : transcript));
      setMicStatus('✅ Got it — tap Pick one, or speak again to add more');
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'permission-denied') {
        setMicStatus('Mic permission denied — allow access to use voice input.');
      } else if (event.error === 'no-speech') {
        setMicStatus("Didn't catch that — try again.");
      } else {
        setMicStatus(`Mic error: ${event.error}`);
      }
    };

    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
  }, []);

  const toggleMic = useCallback(() => {
    if (!recognitionRef.current) return;
    if (listening) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch {
        setMicStatus('Could not start mic — check permissions.');
      }
    }
  }, [listening]);

  const handlePick = () => {
    const opts = inputValue
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (opts.length === 0) return;
    const pick = opts[Math.floor(Math.random() * opts.length)];
    setResult(pick);
    setShowResult(true);
    onDecision(pick);
  };

  return (
    <Card>
      <CardTitle>Quick decide</CardTitle>
      <CardSubtitle>Type or say your options, separated by commas</CardSubtitle>

      <div className="flex gap-2 items-center bg-[#FFF3E4] border-2 border-[#2B1B0E] rounded-full pl-4.5 pr-2 py-2 mb-3.5">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="ramen, burger, salad..."
          className="border-none bg-transparent flex-1 text-sm font-semibold outline-none"
          onKeyDown={(e) => e.key === 'Enter' && handlePick()}
        />
        <button
          onClick={toggleMic}
          disabled={!supported}
          aria-label={listening ? 'Stop listening' : 'Start voice input'}
          className={`rounded-full w-10 h-10 flex items-center justify-center text-[17px] border-2 border-[#2B1B0E] text-white shrink-0 ${
            listening ? 'bg-[#d92b2b] animate-pulse' : 'bg-[#FF6B35]'
          } ${!supported ? 'opacity-40' : ''}`}
          style={listening ? { animation: 'pulse-mic 1s infinite' } : undefined}
        >
          🎤
        </button>
      </div>

      {micStatus && <p className="text-xs font-bold text-[#b5563c] mb-2.5 min-h-[16px]">{micStatus}</p>}
      {!micStatus && (
        <p className="text-xs text-[#8a7a64] font-semibold mb-3.5">
          Tap the mic and say something like &quot;pizza, sushi, or tacos&quot;
        </p>
      )}

      <BigButton onClick={handlePick} full>
        ✨ Pick one
      </BigButton>

      <ResultBanner text={`🎉 ${result}`} show={showResult} />
    </Card>
  );
}
