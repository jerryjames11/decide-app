'use client';

import { useState, useCallback } from 'react';
import { Card, CardTitle, CardSubtitle, Chip, BigButton, ResultBanner } from './ui';
import { Wheel } from './Wheel';
import { useGeolocation } from '@/hooks/useGeolocation';

type WheelOption = { id: string; label: string };

const RADIUS_OPTIONS = [1, 3, 5, 10] as const;

type RandomTabProps = {
  onDecision: (text: string) => void;
};

export function RandomTab({ onDecision }: RandomTabProps) {
  const [category, setCategory] = useState('');
  const [radius, setRadius] = useState<typeof RADIUS_OPTIONS[number]>(5);
  const [options, setOptions] = useState<WheelOption[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [resultText, setResultText] = useState('');
  const [showResult, setShowResult] = useState(false);

  const geo = useGeolocation();

  const runSearch = useCallback(async () => {
    if (!category.trim()) {
      setSearchError('Type a category first — like "breakfast" or "tacos."');
      return;
    }
    if (!geo.coords) {
      setSearchError('Share your location first so we can find nearby spots.');
      return;
    }
    setSearching(true);
    setSearchError(null);
    setShowResult(false);

    try {
      const res = await fetch('/api/places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: category.trim(),
          latitude: geo.coords.latitude,
          longitude: geo.coords.longitude,
          radiusMiles: radius,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSearchError(data.error || 'Search failed.');
        setSearching(false);
        return;
      }
      const places: { id: string; name: string }[] = data.places || [];
      if (places.length === 0) {
        setSearchError(`No "${category}" spots found within ${radius} mi. Try a bigger radius or different category.`);
        setOptions([]);
      } else {
        setOptions(places.slice(0, 8).map((p) => ({ id: p.id, label: p.name })));
      }
    } catch {
      setSearchError('Could not reach the search — check your connection and try again.');
    } finally {
      setSearching(false);
    }
  }, [category, geo.coords, radius]);

  const removeOption = (id: string) => {
    setOptions((prev) => prev.filter((o) => o.id !== id));
  };

  const handleSpinResult = (option: WheelOption) => {
    setResultText(option.label);
    setShowResult(true);
    onDecision(option.label);
  };

  return (
    <Card>
      <CardTitle>Spin for it</CardTitle>
      <CardSubtitle>Search nearby spots by category, then spin</CardSubtitle>

      <div className="flex flex-col gap-3 mb-4">
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder='Category — "breakfast", "tacos", "coffee"...'
          className="border-2 border-[#2B1B0E] rounded-full px-4 py-2.5 text-sm font-semibold outline-none"
          onKeyDown={(e) => e.key === 'Enter' && runSearch()}
        />

        <div className="flex items-center gap-2">
          <label className="text-sm font-bold text-[#8a7a64]">Radius:</label>
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value) as typeof RADIUS_OPTIONS[number])}
            className="border-2 border-[#2B1B0E] rounded-full px-3 py-1.5 text-sm font-bold bg-white"
          >
            {RADIUS_OPTIONS.map((r) => (
              <option key={r} value={r}>
                {r} mi
              </option>
            ))}
          </select>
        </div>

        {!geo.coords && (
          <BigButton ghost onClick={geo.requestLocation}>
            {geo.status === 'locating' ? '📍 Finding you...' : '📍 Use my location'}
          </BigButton>
        )}
        {geo.status === 'denied' && (
          <p className="text-xs text-[#b5563c] font-semibold">
            Location was denied — you can enable it in your browser&apos;s site settings, or this feature needs it to find nearby places.
          </p>
        )}
        {geo.coords && (
          <BigButton onClick={runSearch} disabled={searching} full>
            {searching ? '🔍 Searching...' : '🔍 Find places'}
          </BigButton>
        )}

        {searchError && <p className="text-sm text-[#b5563c] font-semibold">{searchError}</p>}
      </div>

      {options.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {options.map((opt) => (
            <Chip key={opt.id} label={opt.label} onRemove={() => removeOption(opt.id)} />
          ))}
        </div>
      )}

      <div className="flex flex-col items-center pt-1">
        <Wheel options={options} onResult={handleSpinResult} />
        <ResultBanner text={`🎉 ${resultText}!`} show={showResult} />
      </div>
    </Card>
  );
}
