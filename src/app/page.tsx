'use client';

import { useState } from 'react';
import { RandomTab } from '@/components/RandomTab';
import { MoodTab } from '@/components/MoodTab';
import { StreaksTab } from '@/components/StreaksTab';
import { VoiceTab } from '@/components/VoiceTab';
import { useDecisions } from '@/hooks/useDecisions';
import { useToast } from '@/components/Toast';

type TabKey = 'random' | 'mood' | 'streaks' | 'voice';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'random', label: '🎲 Random' },
  { key: 'mood', label: '😌 Mood' },
  { key: 'streaks', label: '🔥 Streaks' },
  { key: 'voice', label: '🎤 Voice' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabKey>('random');
  const { history, loading, streak, todayCount, totalCount, logDecision } = useDecisions();
  const { showToast, ToastUI } = useToast();

  const handleDecision = async (text: string, source: 'random' | 'mood' | 'voice') => {
    const res = await logDecision(text, source);
    if (res.ok) {
      showToast(`Decided: ${text}`);
    } else {
      showToast('Saved locally — could not sync to history');
    }
  };

  return (
    <div className="max-w-[460px] mx-auto min-h-screen pb-10">
      <div className="bg-[#FF6B35] px-6 pt-7 pb-6 rounded-b-[32px] text-[#FFF3E4] relative">
        <h1 className="font-[var(--font-display)] text-[26px] font-bold">Decide!</h1>
        <p className="text-sm font-semibold opacity-90 mt-1">Stop thinking. Start picking.</p>
        <div className="absolute top-6 right-5.5 bg-[#2B1B0E] text-[#FFC857] font-[var(--font-display)] font-bold text-sm px-3.5 py-1.5 rounded-full flex items-center gap-1">
          🔥 {streak}
        </div>
      </div>

      <div className="flex gap-2 px-5 pt-4 pb-1 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`font-[var(--font-display)] font-semibold text-sm px-4 py-2.5 rounded-full border-2 border-[#2B1B0E] whitespace-nowrap shrink-0 ${
              activeTab === tab.key ? 'bg-[#FFC857]' : 'bg-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="px-5 pt-1">
        {activeTab === 'random' && (
          <RandomTab onDecision={(text) => handleDecision(text, 'random')} />
        )}
        {activeTab === 'mood' && (
          <MoodTab onDecision={(text) => handleDecision(text, 'mood')} />
        )}
        {activeTab === 'streaks' && (
          <StreaksTab
            streak={streak}
            totalCount={totalCount}
            todayCount={todayCount}
            history={history}
            loading={loading}
          />
        )}
        {activeTab === 'voice' && (
          <VoiceTab onDecision={(text) => handleDecision(text, 'voice')} />
        )}
      </div>

      {ToastUI}
    </div>
  );
}
