'use client';

import { useState, useRef, useCallback } from 'react';

type WheelOption = { id: string; label: string };

const SLICE_COLORS = ['#FF6B35', '#FFC857', '#7AB8A8'];

type WheelProps = {
  options: WheelOption[];
  onResult: (option: WheelOption) => void;
  disabled?: boolean;
};

export function Wheel({ options, onResult, disabled }: WheelProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const rotationRef = useRef(0);

  const n = options.length;
  const sliceAngle = n > 0 ? 360 / n : 360;

  const gradient =
    n > 0
      ? options
          .map((_, i) => {
            const start = sliceAngle * i;
            const end = sliceAngle * (i + 1);
            return `${SLICE_COLORS[i % SLICE_COLORS.length]} ${start}deg ${end}deg`;
          })
          .join(', ')
      : '#e8ddd0';

  const spin = useCallback(() => {
    if (n === 0 || spinning) return;
    setSpinning(true);

    const winnerIdx = Math.floor(Math.random() * n);
    // Winner's slice center, measured clockwise from 12 o'clock (where the indicator starts).
    const winnerCenterAngle = sliceAngle * winnerIdx + sliceAngle / 2;
    const extraSpins = 4 + Math.floor(Math.random() * 3); // 4-6 full loops for a satisfying spin
    const current = rotationRef.current;
    // Land the indicator exactly on the winner's center, always spinning forward.
    const targetWithinCircle = winnerCenterAngle;
    const currentMod = current % 360;
    let delta = targetWithinCircle - currentMod;
    if (delta <= 0) delta += 360;
    const finalRotation = current + extraSpins * 360 + delta;

    rotationRef.current = finalRotation;
    setRotation(finalRotation);

    const SPIN_DURATION_MS = 3200;
    setTimeout(() => {
      setSpinning(false);
      onResult(options[winnerIdx]);
    }, SPIN_DURATION_MS);
  }, [n, sliceAngle, spinning, options, onResult]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: 220, height: 220 }}>
        {/* Fixed wheel face */}
        <div
          className="absolute inset-0 rounded-full border-[5px] border-[#2B1B0E] overflow-hidden"
          style={{ background: n > 0 ? `conic-gradient(${gradient})` : '#e8ddd0' }}
        >
          {options.map((opt, i) => {
            const midAngle = sliceAngle * i + sliceAngle / 2;
            return (
              <div
                key={opt.id}
                className="absolute top-1/2 left-1/2 font-[var(--font-display)] font-bold text-[11px] text-center whitespace-nowrap"
                style={{
                  maxWidth: 70,
                  transform: `rotate(${midAngle}deg) translate(0, -80px) rotate(${-midAngle}deg) translate(-50%, -50%)`,
                }}
              >
                {opt.label}
              </div>
            );
          })}
          {n === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-sm font-bold text-[#b3a690] text-center px-6">
              Add some options to spin
            </div>
          )}
        </div>

        {/* Spinning indicator (clock hand) pivoting from the center */}
        <div
          className="absolute top-1/2 left-1/2 origin-bottom"
          style={{
            width: 6,
            height: 104,
            marginLeft: -3,
            marginTop: -104,
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? 'transform 3.2s cubic-bezier(0.17, 0.85, 0.2, 1)' : 'none',
          }}
        >
          <div
            className="w-full rounded-t-full"
            style={{ height: '85%', background: '#2B1B0E' }}
          />
        </div>

        {/* Center hub */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[44px] h-[44px] rounded-full bg-white border-[3px] border-[#2B1B0E] flex items-center justify-center text-lg z-10">
          🎯
        </div>
      </div>

      <button
        onClick={spin}
        disabled={disabled || n === 0 || spinning}
        className="mt-5 font-[var(--font-display)] font-bold text-[15px] bg-[#2B1B0E] text-[#FFF3E4] rounded-full px-8 py-3 disabled:opacity-50 active:translate-x-[2px] active:translate-y-[2px] transition-transform"
        style={{ boxShadow: '3px 3px 0 #FF6B35' }}
      >
        {spinning ? '🎰 Spinning...' : '🎰 SPIN IT'}
      </button>
    </div>
  );
}
