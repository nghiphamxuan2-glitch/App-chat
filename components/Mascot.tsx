
import React from 'react';

interface MascotProps {
  className?: string;
  size?: number;
  mood?: 'happy' | 'thinking' | 'wave';
  theme?: any;
}

export const Mascot: React.FC<MascotProps> = ({ className = '', size = 100, mood = 'happy', theme }) => {
  const primaryColor = theme?.PRIMARY || "#E6A6B6";
  const accentColor = theme?.ACCENT || "#E98CA3";
  const textColor = theme?.TEXT || "#6B4C4C";
  const surfaceColor = theme?.SURFACE || "white";
  const borderColor = theme?.BORDER || "#FCE4EC";

  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-sm">
        {/* Duck Body */}
        <circle cx="100" cy="120" r="60" fill={primaryColor} />
        <circle cx="100" cy="120" r="55" fill={surfaceColor} fillOpacity="0.2" />
        
        {/* Duck Head */}
        <circle cx="100" cy="65" r="40" fill={primaryColor} />
        
        {/* Duck Beak */}
        <path d="M90 75C90 85 110 85 110 75L120 80C120 90 80 90 80 80L90 75Z" fill="#F39C12" stroke="#D35400" strokeWidth="2" />
        
        {/* Duck Eyes */}
        <circle cx="85" cy="55" r="5" fill={textColor} />
        <circle cx="115" cy="55" r="5" fill={textColor} />
        
        {/* Duck Wings */}
        <path d="M40 120C30 110 30 130 45 140" fill={primaryColor} stroke={borderColor} strokeWidth="2" />
        <path d="M160 120C170 110 170 130 155 140" fill={primaryColor} stroke={borderColor} strokeWidth="2" />

        {/* Blushes */}
        <circle cx="75" cy="75" r="6" fill={accentColor} fillOpacity="0.3" />
        <circle cx="125" cy="75" r="6" fill={accentColor} fillOpacity="0.3" />

        {/* Expressions */}
        {mood === 'thinking' && (
          <path d="M95 45C95 40 105 40 105 45" stroke={textColor} strokeWidth="3" strokeLinecap="round" />
        )}
        
        {mood === 'wave' && (
          <path d="M40 120C30 100 20 120 40 130" stroke={primaryColor} strokeWidth="6" strokeLinecap="round" className="animate-bounce" />
        )}

        {/* Accessory: Star */}
        <path d="M160 50L164 58H172L166 64L168 72L160 67L152 72L154 64L148 58H156L160 50Z" fill="#FFF176" className="animate-pulse" />
      </svg>
    </div>
  );
};
