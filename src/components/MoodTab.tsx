'use client';

import { useState } from 'react';
import { Card, CardTitle, CardSubtitle, BigButton, ResultBanner } from './ui';

const MOODS = [
  { id: 'low', emoji: '😴', label: 'Low energy' },
  { id: 'pumped', emoji: '⚡', label: 'Pumped up' },
  { id: 'comfort', emoji: '😢', label: 'Need comfort' },
  { id: 'celebrate', emoji: '🎉', label: 'Celebrating' },
] as const;

const MOOD_SUGGESTIONS: Record<string, string[]> = {
  low: ['Order in something easy', 'Leftovers + a rerun', 'Cereal for dinner, no shame', 'Frozen pizza night'],
  pumped: ['Try that new restaurant', 'Cook something ambitious', 'Spicy ramen challenge', 'Build a big charcuterie board'],
  comfort: ['Mac and cheese', 'Soup and grilled cheese', 'Mashed potatoes, all the butter', 'Hot chocolate and a blanket'],
  celebrate: ['Steak night', 'Order the good sushi', 'Dessert first, dinner later', 'Pop something bubbly'],
};

type MoodTabProps = {
  onDecision: (text: string) => void;
};

export function MoodTab({ onDecision }: MoodTabProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState('');
  const [showResult, setShowResult] = useState(false);

  const handleGo = () => {
    if (!selected) return;
    const list = MOOD_SUGGESTIONS[selected];
    const pick = list[Math.floor(Math.random() * list.length)];
    setResult(pick);
    setShowResult(true);
    onDecision(pick);
  };

  return (
    <Card>
      <CardTitle>How are you feeling?</CardTitle>
      <CardSubtitle>Pick a mood, get a matching suggestion</CardSubtitle>

      <div className="grid grid-cols-2 gap-2.5 mb-4">
        {MOODS.map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setSelected(m.id);
              setShowResult(false);
            }}
            className={`border-2 border-[#2B1B0E] rounded-2xl py-4 px-2.5 text-center font-bold text-sm transition-colors ${
              selected === m.id ? 'bg-[#7AB8A8] text-white' : 'bg-white'
            }`}
          >
            <span className="text-2xl block mb-1.5">{m.emoji}</span>
            {m.label}
          </button>
        ))}
      </div>

      <BigButton onClick={handleGo} disabled={!selected} full>
        Show me a pick →
      </BigButton>

      <ResultBanner text={`🎉 ${result}`} show={showResult} />
    </Card>
  );
}
