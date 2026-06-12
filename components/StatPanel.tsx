
import React from 'react';
import { CharacterProfile, Theme } from '../types';
import { COLORS, getAffectionProgress } from '../constants';

import { MessageCircle, Package, Pencil } from 'lucide-react';

interface StatPanelProps {
  character: CharacterProfile;
  onContinueChat: () => void;
  theme: Theme;
}

const StatPanel: React.FC<StatPanelProps> = ({ character, onContinueChat, theme }) => {
  return (
    <div 
      className="flex flex-col gap-5 p-6 rounded-[30px] shadow-lg border-2 animate-fadeIn" 
      style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}
    >
      <div className="flex flex-col items-center text-center">
        <div 
          className="w-32 h-32 rounded-full overflow-hidden border-[3px] shadow-md mb-4 group transition-transform hover:scale-105" 
          style={{ borderColor: theme.PRIMARY }}
        >
          <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" style={{ backgroundColor: theme.SURFACE }} />
        </div>
        <h2 className="text-2xl font-black flex items-center gap-1" style={{ color: theme.TEXT }}>
          {character.name} <Pencil className="w-4 h-4 opacity-50 ml-1" />
        </h2>
        <p className="text-sm font-medium mt-1" style={{ color: theme.TEXT_MUTED }}>"{character.status_message}"</p>
      </div>

      <div className="w-full space-y-2">
        <div className="h-2.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: theme.SURFACE }}>
          <div 
            className="h-full transition-all duration-1000 ease-out rounded-full" 
            style={{ 
                width: `${getAffectionProgress(character.affection)}%`, 
                backgroundColor: theme.PRIMARY 
            }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>
          <span>Tình cảm</span>
          <span>{character.affection}</span>
        </div>
      </div>

      <button 
        onClick={onContinueChat}
        className="w-full py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg transition-all hover:-translate-y-1 active:scale-95 text-white flex items-center justify-center gap-2"
        style={{ backgroundColor: theme.PRIMARY, boxShadow: `0 10px 15px -3px ${theme.PRIMARY}33` }}
      >
        <MessageCircle className="w-5 h-5" /> TIẾP TỤC TRÒ CHUYỆN
      </button>

      <div className="pt-2 border-t flex justify-end items-center text-[10px] font-bold uppercase tracking-tighter opacity-50" style={{ borderColor: theme.BORDER, color: theme.TEXT_MUTED }}>
          <span className="flex items-center gap-1">Túi đồ: <Package className="w-3 h-3" /> {(character.inventory || []).length} món</span>
      </div>
    </div>
  );
};

export default StatPanel;
