import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'md', showWordmark = true }) => {
  const iconDim = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <svg
        width={iconDim}
        height={iconDim}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
        style={{ filter: 'drop-shadow(0 0 8px rgba(184, 47, 170, 0.55))' }}
      >
        <defs>
          <linearGradient id="blendyNeonGrad" x1="6" y1="6" x2="36" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2FB1BE" />
            <stop offset="52%" stopColor="#B82FAA" />
            <stop offset="100%" stopColor="#E0243A" />
          </linearGradient>
        </defs>
        <rect x="1.5" y="1.5" width="37" height="37" rx="10" fill="#000000" stroke="#24242E" strokeWidth="1.5" />
        <path
          d="M14.5 11.2C14.5 9.95 15.88 9.18 16.95 9.83L30.15 17.83C31.19 18.46 31.19 19.97 30.15 20.6L16.95 28.6C15.88 29.25 14.5 28.48 14.5 27.23V11.2Z"
          fill="#000000"
          stroke="url(#blendyNeonGrad)"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <path
          d="M17.5 14.2L26.2 19.22L17.5 24.25V14.2Z"
          fill="url(#blendyNeonGrad)"
          fillOpacity="0.92"
        />
      </svg>
      {showWordmark && (
        <span className={`font-display font-bold tracking-tight text-[#F2F2F5] ${textSize}`}>
          Blendy <span className="text-[#3AE6F5]">Sports</span>
        </span>
      )}
    </span>
  );
};
