import React from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardScale: number;
  setCardScale: (scale: number) => void;
  theme: any;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose, cardScale, setCardScale, theme }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div 
        className="p-8 rounded-3xl border shadow-2xl w-full max-w-sm"
        style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-black uppercase tracking-widest" style={{ color: theme.TEXT }}>Cài đặt hiển thị</h2>
          <button onClick={onClose} style={{ color: theme.TEXT_MUTED }}>✕</button>
        </div>
        
        <div className="space-y-6">
          <div>
            <label className="text-xs font-bold uppercase tracking-widest mb-2 block" style={{ color: theme.ACCENT }}>
              Kích cỡ thẻ: {Math.round(cardScale * 100)}%
            </label>
            <input 
              type="range" 
              min="0.5" 
              max="1.5" 
              step="0.1" 
              value={cardScale} 
              onChange={(e) => setCardScale(parseFloat(e.target.value) || 1)}
              className="w-full h-2 rounded-lg appearance-none cursor-pointer"
              style={{ backgroundColor: theme.BORDER }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
