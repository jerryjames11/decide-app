'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase, Decision } from '@/lib/supabaseClient';

function dayKey(isoString: string): string {
  return new Date(isoString).toISOString().slice(0, 10);
}

export function useDecisions() {
  const [history, setHistory] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('decisions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      setError(error.message);
    } else {
      setHistory(data || []);
      setError(null);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from('decisions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (cancelled) return;
      if (error) {
        setError(error.message);
      } else {
        setHistory(data || []);
        setError(null);
      }
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const logDecision = useCallback(async (text: string, source: Decision['source']) => {
    // Optimistic update so the UI feels instant.
    const optimistic: Decision = {
      id: `optimistic-${Date.now()}`,
      text,
      source,
      created_at: new Date().toISOString(),
    };
    setHistory((prev) => [optimistic, ...prev]);

    const { data, error } = await supabase
      .from('decisions')
      .insert({ text, source })
      .select()
      .single();

    if (error) {
      setError(error.message);
      // Roll back the optimistic entry on failure.
      setHistory((prev) => prev.filter((d) => d.id !== optimistic.id));
      return { ok: false as const, error: error.message };
    }

    // Replace the optimistic entry with the real saved row.
    setHistory((prev) => prev.map((d) => (d.id === optimistic.id ? data : d)));
    return { ok: true as const };
  }, []);

  const streak = (() => {
    if (history.length === 0) return 0;
    const days = new Set(history.map((d) => dayKey(d.created_at)));
    let count = 0;
    const cursor = new Date();
    while (days.has(dayKey(cursor.toISOString()))) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  })();

  const todayCount = (() => {
    const today = dayKey(new Date().toISOString());
    return history.filter((d) => dayKey(d.created_at) === today).length;
  })();

  return {
    history,
    loading,
    error,
    streak,
    todayCount,
    totalCount: history.length,
    logDecision,
    refetch: fetchHistory,
  };
}
