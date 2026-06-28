'use client';

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`bg-white border-2 border-[#2B1B0E] rounded-3xl p-6 mb-4 ${className}`}
      style={{ boxShadow: '5px 5px 0 #2B1B0E' }}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="font-[var(--font-display)] font-bold text-lg mb-3">{children}</h2>;
}

export function CardSubtitle({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-[#8a7a64] font-semibold -mt-2 mb-3">{children}</p>;
}

export function Chip({ label, onRemove }: { label: string; onRemove?: () => void }) {
  return (
    <span className="bg-[#FFF3E4] border-2 border-[#2B1B0E] rounded-full px-3.5 py-1.5 text-sm font-bold inline-flex items-center gap-1.5">
      {label}
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={`Remove ${label}`}
          className="text-[#b5563c] font-extrabold text-sm leading-none"
        >
          ✕
        </button>
      )}
    </span>
  );
}

export function ResultBanner({ text, show }: { text: string; show: boolean }) {
  if (!show) return null;
  return (
    <div
      className="mt-4 text-center font-[var(--font-display)] text-[17px] bg-[#FFC857] border-2 border-[#2B1B0E] rounded-2xl px-4 py-2.5 animate-pop"
    >
      {text}
    </div>
  );
}

export function BigButton({
  children,
  onClick,
  disabled,
  full,
  ghost,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  full?: boolean;
  ghost?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`font-[var(--font-display)] font-bold text-[15px] rounded-full px-7 py-3 disabled:opacity-50 active:translate-x-[2px] active:translate-y-[2px] transition-transform ${
        full ? 'w-full text-center' : ''
      } ${ghost ? 'bg-white text-[#2B1B0E]' : 'bg-[#2B1B0E] text-[#FFF3E4]'}`}
      style={{ boxShadow: `3px 3px 0 ${ghost ? '#2B1B0E' : '#FF6B35'}` }}
    >
      {children}
    </button>
  );
}
