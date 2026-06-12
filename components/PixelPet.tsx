import React from 'react';
import { Wind, Sparkles, Droplets, Heart } from 'lucide-react';

export const PixelPet: React.FC<{ 
  type: string; 
  size?: number; 
  isMoving?: boolean; 
  isStinky?: boolean; 
  isSparkly?: boolean;
  isBathing?: boolean;
  isHappy?: boolean;
}> = ({ type, size = 6, isMoving = false, isStinky = false, isSparkly = false, isBathing = false, isHappy = false }) => {
  // 1 = primary, 2 = secondary/dark, 3 = white, 4 = black, 5 = pink (nose/ears), 6 = highlight
  const dogGrid = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,2,2,2,0,0,0,0,0,0,2,2,2,0,0],
    [0,2,1,1,1,2,0,0,0,0,2,1,1,1,2,0],
    [0,2,1,1,1,1,2,0,0,2,1,1,1,1,2,0],
    [0,0,2,1,1,1,1,1,1,1,1,1,1,2,0,0],
    [0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0],
    [0,0,1,1,3,3,1,1,1,1,3,3,1,1,0,0],
    [0,0,1,3,4,4,3,1,1,3,4,4,3,1,0,0],
    [0,0,1,3,4,4,3,1,1,3,4,4,3,1,0,0],
    [0,0,1,1,3,3,1,1,1,1,3,3,1,1,0,0],
    [0,0,1,1,1,1,1,5,5,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,5,4,4,5,1,1,1,1,0,0],
    [0,0,0,1,1,1,1,5,5,1,1,1,1,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
  ];

  const catGrid = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,0,0,0,0,0,0,0,0,1,1,0,0],
    [0,1,1,1,1,0,0,0,0,0,0,1,1,1,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
    [0,1,1,3,3,1,1,1,1,1,1,3,3,1,1,0],
    [0,1,3,4,4,3,1,1,1,1,3,4,4,3,1,0],
    [0,1,3,4,4,3,1,1,1,1,3,4,4,3,1,0],
    [0,1,1,3,3,1,1,5,5,1,1,3,3,1,1,0],
    [0,1,1,1,1,1,5,4,4,5,1,1,1,1,1,0],
    [0,2,1,1,1,1,1,5,5,1,1,1,1,1,2,0],
    [0,0,2,2,1,1,1,1,1,1,1,1,2,2,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
  ];

  const rabbitGrid = [
    [0,0,1,1,5,5,0,0,0,0,1,1,5,5,0,0],
    [0,0,1,1,5,5,0,0,0,0,1,1,5,5,0,0],
    [0,0,1,1,5,5,0,0,0,0,1,1,5,5,0,0],
    [0,0,1,1,1,1,0,0,0,0,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,0,1,1,3,3,1,1,1,1,3,3,1,1,0,0],
    [0,0,1,3,4,4,3,1,1,3,4,4,3,1,0,0],
    [0,0,1,3,4,4,3,1,1,3,4,4,3,1,0,0],
    [0,0,1,1,3,3,1,1,1,1,3,3,1,1,0,0],
    [0,0,1,1,1,1,1,5,5,1,1,1,1,1,0,0],
    [0,0,1,1,1,1,5,4,4,5,1,1,1,1,0,0],
    [0,0,1,1,1,1,1,5,5,1,1,1,1,1,0,0],
    [0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
    [0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0],
  ];

  const grids: Record<string, number[][]> = {
    'pixel-dog': dogGrid,
    'pixel-cat': catGrid,
    'pixel-rabbit': rabbitGrid
  };

  const grid = grids[type] || dogGrid;
  
  const palette: Record<string, string[]> = {
    'pixel-dog': ['', '#D2691E', '#8B4513', '#FFFFFF', '#000000', '#FFB6C1', '#F4A460'],
    'pixel-cat': ['', '#BDBDBD', '#757575', '#FFFFFF', '#000000', '#FFB6C1', '#EEEEEE'],
    'pixel-rabbit': ['', '#F5F5F5', '#E0E0E0', '#FFFFFF', '#000000', '#FFB6C1', '#FFFFFF']
  };

  const colors = palette[type] || palette['pixel-dog'];

  return (
    <div 
      className={`relative ${isMoving ? 'animate-bounce' : ''}`}
      style={{ 
        width: size * 16, 
        height: size * 16, 
      }}
    >
      <svg viewBox="0 0 16 16" className="absolute inset-0 w-full h-full drop-shadow-md">
        {grid.map((row, y) => 
          row.map((pixel, x) => 
            pixel !== 0 ? (
              <rect key={`${x}-${y}`} x={x} y={y} width="1.05" height="1.05" fill={colors[pixel]} />
            ) : null
          )
        )}
      </svg>
      
      {isStinky && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-20 h-16 pointer-events-none z-10 flex items-center justify-center">
          <Wind size={32} className="text-green-500 animate-bounce opacity-70" />
        </div>
      )}
      {isSparkly && (
        <div className="absolute -top-10 left-0 w-full flex justify-around pointer-events-none z-10">
          <Sparkles size={16} className="text-yellow-400 animate-pulse" style={{ animationDelay: '0s' }} />
          <Sparkles size={12} className="text-yellow-300 animate-pulse mt-2" style={{ animationDelay: '0.3s' }} />
          <Sparkles size={16} className="text-yellow-400 animate-pulse" style={{ animationDelay: '0.6s' }} />
        </div>
      )}
      {isBathing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <Droplets size={24} className="text-blue-400 animate-bounce opacity-70 absolute -top-8" />
        </div>
      )}
      {isHappy && (
        <div className="absolute -top-16 left-1/2 -translate-x-1/2 pointer-events-none z-30 flex flex-col items-center">
          <Heart size={24} className="text-red-500 animate-ping" fill="currentColor" />
        </div>
      )}
    </div>
  );
};
