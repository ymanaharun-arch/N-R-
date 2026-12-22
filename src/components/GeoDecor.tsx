import React, { useState } from 'react';

export const GeoDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex items-center gap-3 ${className}`} aria-hidden="true">
    <span className="flex-1 h-px bg-[var(--border-hairline)]" />
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="text-[var(--accent-gold)] opacity-75 shrink-0">
      <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth="1.4" />
      <rect x="6" y="6" width="12" height="12" stroke="currentColor" strokeWidth="1.4" transform="rotate(45 12 12)" />
    </svg>
    <span className="flex-1 h-px bg-[var(--border-hairline)]" />
  </div>
);

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  aspectClass?: string;
}

export const EditorialImage: React.FC<EditorialImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle = 'NÛRÂ',
  aspectClass = 'aspect-[16/9]',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${aspectClass} w-full rounded-2xl bg-gradient-to-br from-[#0f5c4a] via-[#134237] to-[#2e281a] flex flex-col items-center justify-center p-6 text-center text-[#efece4] ${className}`}
      >
        <svg width="40" height="40" viewBox="0 0 48 48" fill="none" className="text-[#d4ae60] mb-2 opacity-80">
          <rect x="12" y="12" width="24" height="24" stroke="currentColor" strokeWidth="1.5" />
          <rect x="12" y="12" width="24" height="24" stroke="currentColor" strokeWidth="1.5" transform="rotate(45 24 24)" />
        </svg>
        <span className="font-display text-lg font-medium">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden rounded-2xl bg-[var(--bg-subtle)] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};
