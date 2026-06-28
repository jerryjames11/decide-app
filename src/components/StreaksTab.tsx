'use client';

import { Card, CardTitle } from './ui';
import { Decision } from '@/lib/supabaseClient';

const SOURCE_LABELS: Record<Decision['source'], string> = {
  random: 'RANDOM',
  mood: 'MOOD',
  voice: 'VOICE',
};

type StreaksTabProps = {
  streak: number;
  totalCount: number;
  todayCount: number;
  history: Decision[];
  loading: boolean;
};

export function StreaksTab({ streak, totalCount, todayCount, history, loading }: StreaksTabProps) {
  return (
    <>
      <Card>
        <CardTitle>Your streak</CardTitle>
        <div className="flex items-center gap-3.5 mb-4">
          <div className="bg-[#FF6B35] text-white rounded-2xl px-5 py-4 font-[var(--font-display)] text-2xl font-bold flex items-center gap-2">
            🔥 {streak}
          </div>
          <div className="text-sm font-bold text-[#8a7a64]">
            days deciding
            <br />
            without overthinking it
          </div>
        </div>
        <div className="flex gap-2.5">
          <div className="flex-1 bg-[#FFF3E4] border-2 border-[#2B1B0E] rounded-2xl p-3 text-center">
            <div className="font-[var(--font-display)] text-xl font-bold">{totalCount}</div>
            <div className="text-[11px] font-bold text-[#8a7a64]">TOTAL PICKS</div>
          </div>
          <div className="flex-1 bg-[#FFF3E4] border-2 border-[#2B1B0E] rounded-2xl p-3 text-center">
            <div className="font-[var(--font-display)] text-xl font-bold">{todayCount}</div>
            <div className="text-[11px] font-bold text-[#8a7a64]">TODAY</div>
          </div>
        </div>
      </Card>

      <Card>
        <CardTitle>Recent history</CardTitle>
        {loading ? (
          <p className="text-center text-[#b3a690] font-bold text-sm py-5">Loading...</p>
        ) : history.length === 0 ? (
          <p className="text-center text-[#b3a690] font-bold text-sm py-5">No decisions yet — go make one!</p>
        ) : (
          <div>
            {history.slice(0, 15).map((h) => (
              <div
                key={h.id}
                className="flex justify-between items-center py-2.5 border-b-2 border-dashed border-[#e8ddd0] last:border-0 text-sm font-semibold"
              >
                <span>{h.text}</span>
                <span className="text-[#b5563c] font-extrabold text-[10px]">
                  {SOURCE_LABELS[h.source]}{' '}
                  <span className="text-[#2B1B0E] font-semibold">
                    {new Date(h.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
