
import React from 'react';
import { RomanceStats } from '../types';

interface RadarChartProps {
  stats: RomanceStats;
  color: string;
  size?: number;
  theme: any;
}

const RadarChart: React.FC<RadarChartProps> = ({ stats, color, size = 300, theme }) => {
  const center = size / 2;
  // Increased radius from 0.6 to 0.74 to occupy more space
  // This is the optimal balance for visibility vs label space
  const radius = (size / 2) * 0.74;
  
  const axes = [
    { label: 'TỰ DO', key: 'passion' as const },
    { label: 'CAM KẾT', key: 'loyalty' as const },
    { label: 'KINH TẾ', key: 'communication' as const },
    { label: 'CẢM XÚC', key: 'jealousy' as const },
    { label: 'THỰC TẾ', key: 'patience' as const },
  ];

  const getPoint = (value: number, index: number, total: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
    };
  };

  const points = axes.map((axis, i) => getPoint(stats[axis.key], i, axes.length));
  const polygonPoints = points.map(p => `${p.x},${p.y}`).join(' ');

  const gridLevels = [20, 40, 60, 80, 100].map((level, levelIdx) => {
    const p = axes.map((_, i) => getPoint(level, i, axes.length));
    return p.map(pt => `${pt.x},${pt.y}`).join(' ');
  });

  return (
    <div className="flex flex-col items-center w-full">
      <svg 
        viewBox={`0 0 ${size} ${size}`} 
        className="w-full h-auto"
        style={{ overflow: 'visible' }} // Critical for labels close to edge
      >
        {/* Grid Circles/Pentagons */}
        {gridLevels.map((lvl, i) => (
          <polygon key={i} points={lvl} fill="none" stroke={theme.BORDER} strokeWidth="1" />
        ))}
        
        {/* Axes lines */}
        {axes.map((_, i) => {
          const pt = getPoint(100, i, axes.length);
          return <line key={i} x1={center} y1={center} x2={pt.x} y2={pt.y} stroke={theme.BORDER} strokeWidth="1" />;
        })}

        {/* The Stats Polygon */}
        <polygon 
          points={polygonPoints} 
          fill={color} 
          fillOpacity="0.2" 
          stroke={color} 
          strokeWidth="3" 
          strokeLinejoin="round"
        />

        {/* Labels positioned at a smaller multiplier (1.25 instead of 1.3) */}
        {axes.map((axis, i) => {
          const pt = getPoint(125, i, axes.length);
          // Vertical tuning for labels based on quadrant
          const dy = i === 0 ? "-6" : (i === 2 || i === 3) ? "14" : "4";
          
          return (
            <text 
              key={i} 
              x={pt.x} 
              y={pt.y} 
              dy={dy}
              textAnchor="middle" 
              fontSize="12" 
              fontWeight="900" 
              fill={theme.ACCENT}
              style={{ 
                fontFamily: "'Quicksand', sans-serif",
                letterSpacing: '0.02em'
              }}
              className="uppercase select-none"
            >
              {axis.label}
            </text>
          );
        })}
      </svg>
    </div>
  );
};

export default RadarChart;
