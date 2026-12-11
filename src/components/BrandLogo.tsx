import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'inline';
  showText?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const iconBoxClasses =
    size === 'inline'
      ? 'w-7 h-7 rounded-lg inline-flex align-middle -mt-1'
      : size === 'sm'
        ? 'w-7 h-7 rounded-lg inline-flex'
        : 'w-8 h-8 rounded-xl inline-flex';

  const svgSize = size === 'inline' || size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <span
        className={`${iconBoxClasses} items-center justify-center bg-[#D4FF33] text-[#111315] shadow-xs shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className={svgSize}>
          <path
            d="M5 7.5C5 6.12 6.12 5 7.5 5H17.5C18.33 5 19 5.67 19 6.5C19 7.33 18.33 8 17.5 8H9.5C8.67 8 8 8.67 8 9.5V10.5H14.5C15.33 10.5 16 11.17 16 12C16 12.83 15.33 13.5 14.5 13.5H8V17.5C8 18.33 7.33 19 6.5 19C5.67 19 5 18.33 5 17.5V7.5Z"
            fill="currentColor"
          />
          <circle cx="17.5" cy="17.5" r="2.2" fill="currentColor" />
        </svg>
      </span>
      {showText && (
        <span className="font-bold tracking-tight text-[#111315] whitespace-nowrap">
          FlowDeck
        </span>
      )}
    </span>
  );
};
