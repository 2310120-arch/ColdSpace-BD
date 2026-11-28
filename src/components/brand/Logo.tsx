import React from 'react';

interface LogoProps {
  variant?: 'full' | 'icon';
  theme?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  theme = 'light',
  size = 'md',
  className = '',
}) => {
  const strokePrimary = theme === 'dark' ? '#FFFFFF' : '#142B45';
  const accentIce = '#38BDF8';
  const dimSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 32;
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={dimSize}
        height={dimSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Upper snowflake arms */}
        <path
          d="M18 4V16M18 4L14.5 7.5M18 4L21.5 7.5"
          stroke={strokePrimary}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M8.5 11.5L18 17M8.5 11.5L12.8 10.6M8.5 11.5L9.4 15.8"
          stroke={strokePrimary}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27.5 11.5L18 17M27.5 11.5L23.2 10.6M27.5 11.5L26.6 15.8"
          stroke={strokePrimary}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Lower snowflake arms merging into warehouse roofline */}
        <path
          d="M6.5 23.5L18 17L29.5 23.5"
          stroke={strokePrimary}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9 22.2V30.5H27V22.2"
          stroke={strokePrimary}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Warehouse bay centerline */}
        <path
          d="M18 22V30.5"
          stroke={strokePrimary}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.45"
        />
        {/* Digital telemetry node pixel accent */}
        <rect x="15.5" y="14.5" width="5" height="5" rx="1" fill={accentIce} />
      </svg>

      {variant === 'full' && (
        <span className={`font-display tracking-tight leading-none ${textSize}`}>
          <span className={`font-extrabold ${theme === 'dark' ? 'text-white' : 'text-[#142B45]'}`}>
            ColdSpace
          </span>
          <span className={`font-medium ml-1 ${theme === 'dark' ? 'text-[#38BDF8]' : 'text-[#0284C7]'}`}>
            BD
          </span>
        </span>
      )}
    </span>
  );
};
