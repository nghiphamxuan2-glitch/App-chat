
import React from 'react';
import { COLORS, THEMES } from '../constants';
import { SlidersHorizontal } from 'lucide-react';

interface ActionGridProps {
  onNavigate: (page: string) => void;
  activePage: string;
  theme: any;
  uiScale: number;
}

const FeatureIcon = ({ id, color, theme, uiScale }: { id: string; color: string; theme: any, uiScale: number }) => {
  const iconColor = color || theme.PRIMARY;
  const size = 40 * uiScale;
  switch (id) {
    case 'phone':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="5" y="2" width="14" height="20" rx="3" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2"/>
          <path d="M11 19H13" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
          <path d="M12 5V5.01" stroke={iconColor} strokeWidth="3" strokeLinecap="round"/>
        </svg>
      );
    case 'date':
      const wineRed = "#9B1B30"; 
      return (
        <div className="relative flex items-center justify-center" style={{ width: `${42 * uiScale}px`, height: `${42 * uiScale}px` }}>
          <svg width={42 * uiScale} height={42 * uiScale} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="group-hover:drop-shadow-[0_0_10px_rgba(155,27,48,0.2)] overflow-visible">
            {/* Splash Sparkle Effect */}
            <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-200">
              <path d="M12 2V4M10.5 3H13.5" stroke={wineRed} strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="12" cy="3.5" r="0.5" fill={wineRed} />
            </g>

            {/* Left Wine Glass */}
            <g className="glass-l transition-transform" style={{ transformOrigin: '7.5px 20px' }}>
              {/* Bowl */}
              <path d="M4 4.5H11L10 11.5C9.8 12.8 8.8 13.8 7.5 13.8C6.2 13.8 5.2 12.8 5 11.5L4 4.5Z" stroke={iconColor} strokeWidth="1.6" strokeLinejoin="round"/>
              {/* Wine Liquid fill */}
              <path d="M4.5 7.5H10.5L10 11.5C9.8 12.5 9 13.3 7.5 13.3C6 13.3 5.2 12.5 5 11.5L4.5 7.5Z" fill={wineRed} fillOpacity="0.5" />
              {/* Stem & Base */}
              <path d="M7.5 13.8V19.5M5.5 19.5H9.5" stroke={iconColor} strokeWidth="1.6" strokeLinecap="round"/>
            </g>

            {/* Right Wine Glass */}
            <g className="glass-r transition-transform" style={{ transformOrigin: '16.5px 20px' }}>
              {/* Bowl */}
              <path d="M13 4.5H20L19 11.5C18.8 12.8 17.8 13.8 16.5 13.8C15.2 13.8 14.2 12.8 14 11.5L13 4.5Z" stroke={iconColor} strokeWidth="1.6" strokeLinejoin="round"/>
              {/* Wine Liquid fill */}
              <path d="M13.5 7.5H19.5L19 11.5C18.8 12.5 18 13.3 16.5 13.3C15 13.3 14.2 12.5 14 11.5L13.5 7.5Z" fill={wineRed} fillOpacity="0.5" />
              {/* Stem & Base */}
              <path d="M16.5 13.8V19.5M14.5 19.5H18.5" stroke={iconColor} strokeWidth="1.6" strokeLinecap="round"/>
            </g>
          </svg>
        </div>
      );
    case 'shop':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 6H21L19 20H5L3 6Z" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2"/>
          <path d="M9 10V6C9 4.34315 10.3431 3 12 3C13.6569 3 15 4.34315 15 6V10" stroke={iconColor} strokeWidth="2"/>
        </svg>
      );
    case 'rumor':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M11 5L6 9H2V15H6L11 19V5Z" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2" strokeLinejoin="round"/>
          <path d="M15.5 8.5C16.8333 9.66667 17.5 11.1667 17.5 13C17.5 14.8333 16.8333 16.3333 15.5 17.5" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
          <path d="M19 6C21 8 22 10.5 22 13C22 15.5 21 18 19 20" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case 'journal':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 2H8C5.79086 2 4 3.79086 4 6V18C4 20.2091 5.79086 22 8 22H16C18.2091 22 20 20.2091 20 18V6C20 3.79086 18.2091 2 16 2Z" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2"/>
          <path d="M8 7H12" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
          <path d="M8 11H16" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
          <path d="M8 15H14" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case 'loki':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="11" cy="11" r="7" stroke={iconColor} strokeWidth="2" fill={iconColor} fillOpacity="0.1"/>
          <path d="M20 20L16 16" stroke={iconColor} strokeWidth="2" strokeLinecap="round"/>
        </svg>
      );
    case 'cozyhome':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 3L4 9V21H20V9L12 3Z" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M9 21V12H15V21" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <circle cx="12" cy="16" r="1" fill={iconColor}/>
        </svg>
      );
    case 'dreamscape':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M16 2V6M14 4H18" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M9 16V18M8 17H10" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
        </svg>
      );
    case 'systemquests':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7L12 12L22 7L12 2Z" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M2 17L12 22L22 17" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M2 12L12 17L22 12" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case 'social':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" fill={iconColor} fillOpacity="0.2" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></rect>
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" stroke={iconColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></line>
        </svg>
      );
    case 'settings':
      return (
        <SlidersHorizontal size={size} color={iconColor} strokeWidth={2} />
      );
    default:
      return null;
  }
};

const ACTIONS = [
  { id: 'phone', label: 'Điện thoại', color: COLORS.SECONDARY_BLUE },
  { id: 'loki', label: 'Lokipedia', color: COLORS.ACCENT_DARK },
  { id: 'date', label: 'Hẹn hò', color: COLORS.PRIMARY },
  { id: 'shop', label: 'Cửa hàng', color: COLORS.WARNING },
  { id: 'rumor', label: 'Góc Tin Đồn', color: COLORS.PRIMARY },
  { id: 'cozyhome', label: 'Tổ ấm', color: '#4CAF50' },
  { id: 'dreamscape', label: 'Mộng cảnh', color: '#9C27B0' },
  { id: 'systemquests', label: 'Hệ thống', color: '#FF5722' },
  { id: 'social', label: 'Bản tin', color: '#E91E63' },
  { id: 'settings', label: 'Cài đặt', color: '#607D8B' },
];

const ActionGrid: React.FC<ActionGridProps> = ({ onNavigate, activePage, theme, uiScale }) => {
  const getActionColor = (action: any) => {
    if (theme.BACKGROUND === THEMES.DARK.BACKGROUND) {
      // In dark mode, we might want to use theme.PRIMARY (Gold) or a muted version of the original color
      switch (action.id) {
        case 'phone': return '#4A90E2';
        case 'loki': return '#E98CA3';
        case 'date': return theme.PRIMARY;
        case 'shop': return '#F6C34D';
        case 'rumor': return theme.PRIMARY;
        case 'journal': return '#B08BBB';
        case 'cozyhome': return '#4CAF50';
        case 'dreamscape': return '#9C27B0';
        case 'systemquests': return '#FF5722';
        default: return theme.PRIMARY;
      }
    }
    return action.color;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 animate-fadeIn px-4 md:px-0 mb-12">
      {ACTIONS.map((action) => {
        const actionColor = getActionColor(action);
        return (
          <button
            key={action.id}
            onClick={() => onNavigate(action.id)}
            className={`group relative h-36 rounded-[2.5rem] flex flex-col items-center justify-center gap-3 transition-all duration-500 border-2 shadow-xl active:scale-95 ${
              activePage === action.id 
                ? 'scale-105' 
                : ''
            }`}
            style={{ 
              backgroundColor: theme.CARD_BG, 
              borderColor: activePage === action.id ? theme.PRIMARY : theme.BORDER 
            }}
          >
            {/* Sparkles Decoration */}
            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M12 0L14.5 9.5L24 12L14.5 14.5L12 24L9.5 14.5L0 12L9.5 9.5L12 0Z" fill={actionColor} fillOpacity="0.4"/></svg>
            </div>

            <div className="transform transition-transform duration-500 group-hover:scale-110 group-hover:-translate-y-1">
              <FeatureIcon id={action.id} color={actionColor} theme={theme} uiScale={uiScale} />
            </div>

            <span className="text-[11px] font-black uppercase tracking-[0.2em] transition-colors" style={{ color: activePage === action.id ? theme.PRIMARY : theme.TEXT_MUTED }}>
              {action.label}
            </span>

            {activePage === action.id && (
              <div className="absolute top-4 right-4">
                <div className="w-2.5 h-2.5 rounded-full animate-ping" style={{ backgroundColor: theme.PRIMARY }}></div>
                <div className="absolute inset-0 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.PRIMARY }}></div>
              </div>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ActionGrid;
