'use client';

import { useState, useCallback, useRef } from 'react';

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setMessage(msg);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setMessage(null), 1800);
  }, []);

  const ToastUI = message ? (
    <div
      className="fixed top-4 left-1/2 -translate-x-1/2 bg-[#2B1B0E] text-[#FFC857] font-[var(--font-display)] font-bold text-sm px-4.5 py-2.5 rounded-full z-50 max-w-[90%] text-center animate-fade-up"
    >
      {message}
    </div>
  ) : null;

  return { showToast, ToastUI };
}
