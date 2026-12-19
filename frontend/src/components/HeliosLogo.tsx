import React from 'react';

interface HeliosLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
  themeInvert?: boolean;
}

export const HeliosLogo: React.FC<HeliosLogoProps> = ({
  size = 28,
  showWordmark = true,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="heliosSunGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4388F5" />
            <stop offset="100%" stopColor="#F3B34B" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="5" fill="url(#heliosSunGrad)" />
        <line x1="16" y1="3" x2="16" y2="7.5" stroke="#4388F5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="16" y1="24.5" x2="16" y2="29" stroke="#4388F5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="3" y1="16" x2="7.5" y2="16" stroke="#4388F5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="24.5" y1="16" x2="29" y2="16" stroke="#4388F5" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="6.8" y1="6.8" x2="10" y2="10" stroke="#F3B34B" strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="22" x2="25.2" y2="25.2" stroke="#F3B34B" strokeWidth="2" strokeLinecap="round" />
        <line x1="6.8" y1="25.2" x2="10" y2="22" stroke="#F3B34B" strokeWidth="2" strokeLinecap="round" />
        <line x1="22" y1="10" x2="25.2" y2="6.8" stroke="#F3B34B" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {showWordmark && (
        <span className="text-[16px] font-semibold tracking-tight text-foreground">
          Helios
        </span>
      )}
    </div>
  );
};
