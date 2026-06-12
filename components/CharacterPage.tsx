
import React, { useState } from 'react';
import { CharacterProfile, Theme } from '../types';
import { Book, MessageCircle, Trash2, Zap, Cloud, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CharacterPageProps {
  characters: CharacterProfile[];
  activeCharacterId: string;
  onSetActiveCharacter: (id: string) => void;
  onDeleteCharacter: (id: string) => void;
  onSummon: (character: CharacterProfile) => void;
  onOpenLorebook: (character: CharacterProfile) => void;
  onSync: (character: CharacterProfile) => void;
  onCreateCharacter: () => void;
  theme: Theme;
}

export const CharacterPage: React.FC<CharacterPageProps> = ({
  characters,
  activeCharacterId,
  onSetActiveCharacter,
  onDeleteCharacter,
  onSummon,
  onOpenLorebook,
  onSync,
  onCreateCharacter,
  theme
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar pb-24" style={{ backgroundColor: theme.BACKGROUND }}>
      <div className="max-w-md mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>Nhân vật</h2>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.PRIMARY }}>Quản lý thẻ bài nhân vật</p>
          </div>
          <button 
            onClick={onCreateCharacter}
            className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-90"
            style={{ backgroundColor: theme.PRIMARY, color: '#FFFFFF' }}
          >
            <Plus size={24} strokeWidth={3} />
          </button>
        </div>

        {/* Character Cards Grid */}
        <div className="grid grid-cols-1 gap-8">
          {characters.map((char) => (
            <motion.div 
              key={char.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative group aspect-[3/4] rounded-[30px] overflow-hidden shadow-2xl border-4"
              style={{ 
                borderColor: char.id === activeCharacterId ? theme.PRIMARY : theme.BORDER,
                boxShadow: char.id === activeCharacterId ? `0 20px 40px -10px ${theme.PRIMARY}66` : 'none'
              }}
            >
              {/* Background Image */}
              <img 
                src={char.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=800"} 
                alt={char.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />

              {/* Glassmorphism Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                <div className="backdrop-blur-md bg-white/10 border border-white/20 rounded-[25px] p-5 space-y-3">
                  <div className="text-center">
                    <h3 className="text-2xl font-black text-white tracking-tight">
                      {char.full_name || char.name}
                    </h3>
                    <p className="text-[10px] font-bold text-white/60 uppercase tracking-widest">
                      {char.occupation} — {char.age} tuổi
                    </p>
                  </div>

                  {/* Status Tag */}
                  <div className="flex justify-center">
                    <div className="px-4 py-1.5 rounded-full bg-white/20 border border-white/30 backdrop-blur-lg">
                      <span className="text-[10px] font-black text-white uppercase tracking-wider">
                        {char.status_message || "Đang chờ đợi..."}
                      </span>
                    </div>
                  </div>

                  {/* Dynamic Tags */}
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <span className="px-2 py-1 rounded-lg bg-black/30 text-[8px] font-bold text-white/80 uppercase">
                      📍 {char.phone_data?.travel_history?.[0]?.location || "Aetheria"}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-black/30 text-[8px] font-bold text-white/80 uppercase">
                      🕒 {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-black/30 text-[8px] font-bold text-white/80 uppercase">
                      👕 Casual
                    </span>
                  </div>
                </div>
              </div>

              {/* Interaction Icons (Corners) */}
              <div className="absolute top-4 right-4 flex flex-col gap-3">
                <button 
                  onClick={() => onOpenLorebook(char)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md bg-white/20 border border-white/30 text-white transition-all hover:bg-white/40 active:scale-90"
                  title="Lorebook"
                >
                  <Book size={18} />
                </button>
                <button 
                  onClick={() => onSummon(char)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md bg-white/20 border border-white/30 text-white transition-all hover:bg-white/40 active:scale-90"
                  title="Triệu hồi"
                >
                  <MessageCircle size={18} />
                </button>
                <button 
                  onClick={() => onSync(char)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md bg-white/20 border border-white/30 text-white transition-all hover:bg-white/40 active:scale-90"
                  title="Đồng bộ Server"
                >
                  <Cloud size={18} />
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(char.id)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center backdrop-blur-md bg-red-500/20 border border-red-500/30 text-red-200 transition-all hover:bg-red-500/40 active:scale-90"
                  title="Xóa"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              {/* Summon Button (Bottom Action) */}
              <div className="absolute top-4 left-4">
                <button 
                  onClick={() => onSummon(char)}
                  className="px-4 py-2 rounded-xl flex items-center gap-2 backdrop-blur-md bg-[#FFD54F]/80 border border-[#FFD54F] text-black transition-all hover:bg-[#FFD54F] active:scale-95 shadow-lg"
                >
                  <Zap size={14} fill="currentColor" />
                  <span className="text-[10px] font-black uppercase tracking-widest">Triệu hồi</span>
                </button>
              </div>

              {/* Active Indicator */}
              {char.id === activeCharacterId && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
                  <div className="w-32 h-32 rounded-full border-8 border-[#FFD54F]/20 animate-ping"></div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-xs p-8 rounded-[30px] text-center space-y-6"
              style={{ backgroundColor: theme.CARD_BG, border: `2px solid ${theme.BORDER}` }}
            >
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
                <Trash2 className="text-red-500" size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black tracking-tight" style={{ color: theme.TEXT }}>Xóa nhân vật?</h3>
                <p className="text-xs font-medium mt-2 opacity-60" style={{ color: theme.TEXT }}>Hành động này không thể hoàn tác.</p>
              </div>
              <div className="flex flex-col gap-3">
                <button 
                  onClick={() => {
                    onDeleteCharacter(showDeleteConfirm);
                    setShowDeleteConfirm(null);
                  }}
                  className="w-full py-4 rounded-2xl bg-red-500 text-white font-black text-xs uppercase tracking-widest shadow-lg active:scale-95"
                >
                  Xác nhận xóa
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(null)}
                  className="w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest opacity-60 active:scale-95"
                  style={{ color: theme.TEXT }}
                >
                  Hủy bỏ
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
