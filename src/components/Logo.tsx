import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
}

export const Logo: React.FC<LogoProps> = ({ className = "", variant = 'dark' }) => {
  const colorPrimary = variant === 'light' ? '#22d3ee' : '#0891b2';
  const colorSecondary = variant === 'light' ? '#ffffff' : '#155e75';

  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 240 60" 
      className={className}
      aria-label="eX Analytics"
    >
      <text x="5" y="48" fontFamily="Arial, Helvetica, sans-serif" fontSize="52" fontWeight="bold" fill={colorSecondary} letterSpacing="-3">e</text>
      <text x="32" y="48" fontFamily="Arial, Helvetica, sans-serif" fontSize="52" fontWeight="bold" fill={colorPrimary} letterSpacing="-1">X</text>
      <text x="72" y="44" fontFamily="Arial, Helvetica, sans-serif" fontSize="30" fontWeight="400" fill={colorSecondary} letterSpacing="-0.5">Analytics</text>
      <text x="202" y="25" fontFamily="Arial, Helvetica, sans-serif" fontSize="10" fill={colorSecondary}>®</text>
    </svg>
  );
};