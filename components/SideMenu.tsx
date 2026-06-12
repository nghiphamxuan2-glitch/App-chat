
import React, { useState, useMemo } from 'react';
import { Mascot } from './Mascot';
import { ChatSession, Theme, CharacterProfile } from '../types';
import { FileText, Book, Brain } from 'lucide-react';

interface SideMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onResetChat: () => void;
  characterName: string;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onTogglePin: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onRenameCharacter: () => void;
  onSearchMessages: () => void;
  aiModel: string;
  onAiModelChange: (val: string) => void;
  responseLength: number;
  onResponseLengthChange: (val: number) => void;
  characterRules: string;
  onCharacterRulesChange: (val: string) => void;
  worldbook: string;
  onWorldbookChange: (val: string) => void;
  activeCharacter: CharacterProfile;
  onSummon: () => void;
  mode: 'chat' | 'story';
  theme: Theme;
}

const getDayString = (timestamp: any): string => {
  try {
    const ts = Number(timestamp);
    if (isNaN(ts) || ts === 0) return "Mới đây";
    const date = new Date(ts);
    return `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
  } catch (e) {
    return "Mới đây";
  }
};

export const SideMenu: React.FC<SideMenuProps> = ({ 
  isOpen, onClose, onResetChat, sessions, activeSessionId, onSelectSession, onTogglePin, onDeleteSession, onRenameCharacter, onSearchMessages, aiModel, onAiModelChange, responseLength, onResponseLengthChange, characterRules, onCharacterRulesChange, worldbook, onWorldbookChange, activeCharacter, onSummon, mode, theme
}) => {
  const [view, setView] = useState<'menu' | 'history' | 'pinned' | 'personality'>('menu');

  const filteredSessions = useMemo(() => {
    const safeSessions = sessions || [];
    const base = view === 'pinned' ? safeSessions.filter(s => s && s.pinned) : safeSessions;
    return [...base].sort((a, b) => (b.lastUpdatedAt || 0) - (a.lastUpdatedAt || 0));
  }, [sessions, view]);

  const modeLabel = mode === 'story' ? 'Cốt truyện' : 'Trò chuyện';
  
  // Custom styles for Story Management
  const isStory = mode === 'story';
  const menuBg = isStory ? '#FFF9C4' : theme.SURFACE;
  const bronzeColor = '#8B4513'; // Dark Bronze
  const milkWhite = '#FDFDFD';

  return (
    <>
      <div className={`fixed inset-0 bg-black/20 backdrop-blur-sm z-[100] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => { onClose(); setView('menu'); }} />
      
      <div className={`fixed top-0 right-0 h-full w-[320px] shadow-2xl z-[101] transition-transform duration-500 ease-in-out transform flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-[320px]'}`} style={{ backgroundColor: menuBg }}>
        <div className="flex-1 flex flex-col p-8 pt-[calc(env(safe-area-inset-top)+2rem)] overflow-hidden">
          <div className="flex justify-between items-start mb-10">
            <div className="flex flex-col">
              <h3 className="text-xl font-black tracking-tighter uppercase" style={{ color: isStory ? bronzeColor : theme.TEXT }}>
                {view === 'menu' ? `Quản lý ${modeLabel}` : (view === 'history' ? `Lịch sử ${modeLabel}` : (view === 'personality' ? `Tính cách` : `Đã ghim`))}
              </h3>
              <div className="w-8 h-1 rounded-full mt-1" style={{ backgroundColor: isStory ? bronzeColor : theme.PRIMARY }}></div>
            </div>
            <button onClick={() => { onClose(); setView('menu'); }} className="p-2 -mr-2 transition-colors opacity-40 hover:opacity-100" style={{ color: isStory ? bronzeColor : theme.TEXT }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>

          {view === 'menu' ? (
            <div className="space-y-6 flex-1 overflow-y-auto custom-scrollbar pr-2">
              {isStory && (
                <div className="space-y-6 animate-fadeIn">
                  {/* Model AI Input */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-60" style={{ color: bronzeColor }}>Model AI</label>
                    <input 
                      type="text" 
                      value={aiModel}
                      onChange={(e) => onAiModelChange(e.target.value)}
                      placeholder="Nhập mã model..."
                      className="w-full px-5 py-3 rounded-full text-xs font-bold border-none shadow-sm focus:ring-2 focus:ring-opacity-50 outline-none transition-all"
                      style={{ backgroundColor: milkWhite, color: bronzeColor, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                    />
                  </div>

                  {/* Response Length Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-60" style={{ color: bronzeColor }}>Độ dài phản hồi</label>
                      <span className="text-[9px] font-black" style={{ color: bronzeColor }}>
                        {responseLength < 20 ? '1 Câu' : responseLength < 40 ? 'Đoạn văn' : responseLength < 70 ? 'Chương' : 'Tiểu thuyết'}
                      </span>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="100" 
                      value={responseLength}
                      onChange={(e) => onResponseLengthChange(parseInt(e.target.value) || 50)}
                      className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                      style={{ background: `linear-gradient(to right, ${bronzeColor} ${responseLength}%, #FFFFFF 0%)` }}
                    />
                  </div>

                  {/* Character Card Section */}
                  <div className="relative group overflow-hidden rounded-[30px] shadow-lg aspect-[3/4] border-4 border-white">
                    <img 
                      src={activeCharacter.avatar} 
                      alt={activeCharacter.name} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Glassmorphism Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-4">
                      <div className="backdrop-blur-md bg-white/20 p-3 rounded-2xl border border-white/30 space-y-1">
                        <h4 className="text-white font-black text-sm truncate">{activeCharacter.full_name || activeCharacter.name}</h4>
                        <p className="text-white/80 text-[9px] font-bold uppercase tracking-wider truncate italic">
                          {activeCharacter.status_message || "Đang chờ bạn..."}
                        </p>
                        <div className="flex gap-2 text-[8px] font-black text-white/90 uppercase tracking-tighter">
                          <span className="bg-black/20 px-2 py-0.5 rounded-full">{activeCharacter.age} tuổi</span>
                          <span className="bg-black/20 px-2 py-0.5 rounded-full truncate">{activeCharacter.occupation}</span>
                        </div>
                      </div>
                    </div>

                    {/* Summon Button Overlay */}
                    <button 
                      onClick={onSummon}
                      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center text-yellow-600 active:scale-90 transition-transform hover:rotate-12"
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/></svg>
                    </button>
                    <div className="absolute top-11 right-4 text-[7px] font-black text-white uppercase tracking-widest drop-shadow-md">Triệu hồi</div>
                  </div>

                  {/* Character Rules Textarea */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 opacity-60">
                      <FileText size={12} style={{ color: bronzeColor }} />
                      <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: bronzeColor }}>Quy tắc nhân vật</label>
                    </div>
                    <textarea 
                      value={characterRules}
                      onChange={(e) => onCharacterRulesChange(e.target.value)}
                      placeholder="Dán Prompt chiếm hữu vào đây..."
                      className="w-full px-5 py-4 rounded-[30px] text-xs font-bold border-none shadow-sm focus:ring-2 focus:ring-opacity-50 outline-none transition-all min-h-[100px] resize-none"
                      style={{ backgroundColor: milkWhite, color: bronzeColor, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                    />
                  </div>

                  {/* Worldbook Textarea */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 opacity-60">
                      <Book size={12} style={{ color: bronzeColor }} />
                      <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: bronzeColor }}>Worldbook / Lorebook</label>
                    </div>
                    <textarea 
                      value={worldbook}
                      onChange={(e) => onWorldbookChange(e.target.value)}
                      placeholder="Nhập bối cảnh thế giới, sự kiện quan trọng..."
                      className="w-full px-5 py-4 rounded-[30px] text-xs font-bold border-none shadow-sm focus:ring-2 focus:ring-opacity-50 outline-none transition-all min-h-[100px] resize-none"
                      style={{ backgroundColor: milkWhite, color: bronzeColor, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                    />
                  </div>
                </div>
              )}

              {mode === 'chat' && (
                <>
                  <button onClick={onRenameCharacter} className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: `${theme.PRIMARY}05` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5l13.732-13.732z"/></svg>
                    </div>
                    <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: theme.TEXT_MUTED }}>Đổi biệt danh</span>
                  </button>

                  <button onClick={() => setView('personality')} className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: `${theme.PRIMARY}05` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                      <Brain size={20} />
                    </div>
                    <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: theme.TEXT_MUTED }}>Tính cách</span>
                  </button>

                  <button onClick={onSearchMessages} className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: `${theme.PRIMARY}05` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
                    </div>
                    <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: theme.TEXT_MUTED }}>Tìm kiếm</span>
                  </button>

                  <button className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: `${theme.PRIMARY}05` }}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                    </div>
                    <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: theme.TEXT_MUTED }}>Tài liệu cũ</span>
                  </button>
                </>
              )}

              <button onClick={() => setView('history')} className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: isStory ? 'rgba(255,255,255,0.4)' : `${theme.PRIMARY}05` }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: isStory ? 'rgba(255,255,255,0.6)' : `${theme.PRIMARY}1A`, color: isStory ? bronzeColor : theme.PRIMARY }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: isStory ? bronzeColor : theme.TEXT_MUTED }}>Lịch sử {modeLabel}</span>
              </button>

              <button onClick={() => setView('pinned')} className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: isStory ? 'rgba(255,255,255,0.4)' : `${theme.PRIMARY}05` }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: isStory ? 'rgba(255,255,255,0.6)' : `${theme.PRIMARY}1A`, color: isStory ? bronzeColor : theme.PRIMARY }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
                </div>
                <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: isStory ? bronzeColor : theme.TEXT_MUTED }}>Kỷ niệm đã ghim</span>
              </button>

              <button onClick={onResetChat} className="w-full flex items-center gap-4 p-4 rounded-2xl transition-all group hover:bg-opacity-10" style={{ backgroundColor: isStory ? 'rgba(255,255,255,0.4)' : `${theme.PRIMARY}05` }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-colors" style={{ backgroundColor: isStory ? 'rgba(255,255,255,0.6)' : `${theme.PRIMARY}1A`, color: isStory ? bronzeColor : theme.PRIMARY }}>
                  {mode === 'chat' ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 20h9M5 12.8V20h7.2l9-9L14 3.8l-9 9z"/></svg>
                  )}
                </div>
                <span className="font-black text-[11px] uppercase tracking-widest transition-colors" style={{ color: isStory ? bronzeColor : theme.TEXT_MUTED }}>
                  Tạo {modeLabel} mới
                </span>
              </button>
            </div>
          ) : (
            view === 'personality' ? (
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10 space-y-6">
                <button onClick={() => setView('menu')} className="mb-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors opacity-60 hover:opacity-100" style={{ color: theme.PRIMARY }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M15 19l-7-7 7-7"/></svg> Quay lại
                </button>

                {/* Character Rules Textarea */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 opacity-60">
                    <FileText size={14} style={{ color: theme.PRIMARY }} />
                    <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.TEXT }}>Quy tắc nhân vật</label>
                  </div>
                  <p className="text-[9px] opacity-60 leading-relaxed" style={{ color: theme.TEXT_MUTED }}>
                    Các quy định về tính cách, cách xưng xô, hoặc quy tắc trò chuyện mà bạn muốn nhân vật này tuyệt đối tuân thủ khi chat.
                  </p>
                  <textarea 
                    value={characterRules}
                    onChange={(e) => onCharacterRulesChange(e.target.value)}
                    placeholder="Ví dụ: Chỉ xưng hô 'anh - em', luôn tỏ ra lạnh lùng nhưng quan tâm âm thầm..."
                    className="w-full px-5 py-4 rounded-[20px] text-xs font-bold border-none shadow-sm outline-none transition-all min-h-[140px] resize-none focus:ring-2 focus:ring-opacity-50"
                    style={{ 
                      backgroundColor: isStory ? milkWhite : theme.SURFACE, 
                      color: isStory ? bronzeColor : theme.TEXT,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                    }}
                  />
                </div>

                {/* Worldbook Textarea */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 opacity-60">
                    <Book size={14} style={{ color: theme.PRIMARY }} />
                    <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.TEXT }}>Bối cảnh / Worldbook</label>
                  </div>
                  <p className="text-[9px] opacity-60 leading-relaxed" style={{ color: theme.TEXT_MUTED }}>
                    Lore thế giới, bối cảnh xung quanh hoặc các hồi ức quan trọng liên quan mà nhân vật cần nằm lòng trong hội thoại này.
                  </p>
                  <textarea 
                    value={worldbook}
                    onChange={(e) => onWorldbookChange(e.target.value)}
                    placeholder="Ví dụ: Thế giới ma thuật giả tưởng, bạn và nhân vật là bạn thanh mai trúc mã từ nhỏ..."
                    className="w-full px-5 py-4 rounded-[20px] text-xs font-bold border-none shadow-sm outline-none transition-all min-h-[140px] resize-none focus:ring-2 focus:ring-opacity-50"
                    style={{ 
                      backgroundColor: isStory ? milkWhite : theme.SURFACE, 
                      color: isStory ? bronzeColor : theme.TEXT,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10">
                <button onClick={() => setView('menu')} className="mb-6 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors opacity-60 hover:opacity-100" style={{ color: theme.PRIMARY }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4"><path d="M15 19l-7-7 7-7"/></svg> Quay lại
                </button>
                {filteredSessions.length === 0 ? (
                  <div className="text-center py-20 opacity-20">
                     <Mascot size={80} mood="thinking" theme={theme} />
                     <p className="mt-4 font-black text-[9px] uppercase tracking-widest" style={{ color: theme.TEXT }}>Không có dữ liệu</p>
                  </div>
                ) : filteredSessions.map((s) => (
                  <div key={s.id} onClick={() => onSelectSession(s.id)} className={`p-5 rounded-[2rem] border-2 mb-3 cursor-pointer transition-all ${s.id === activeSessionId ? 'shadow-lg' : ''}`} style={{ 
                    backgroundColor: s.id === activeSessionId ? theme.PRIMARY : theme.SURFACE, 
                    borderColor: s.id === activeSessionId ? theme.PRIMARY : theme.BORDER,
                    color: s.id === activeSessionId ? 'white' : theme.TEXT
                  }}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[8px] font-black uppercase opacity-60">{getDayString(s.lastUpdatedAt)}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id); }} className="p-1 opacity-40 hover:opacity-100" style={{ color: s.id === activeSessionId ? 'white' : theme.TEXT }}>
                           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); onTogglePin(s.id); }} className="p-1" style={{ color: s.id === activeSessionId ? 'white' : (s.pinned ? theme.PRIMARY : theme.TEXT_MUTED) }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill={s.pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5"><path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
                        </button>
                      </div>
                    </div>
                    <div className="font-black text-sm truncate">{s.title}</div>
                  </div>
                ))}
              </div>
            )
          )}

          <div className="mt-auto pt-8 flex flex-col items-center gap-3 opacity-100">
            <Mascot size={80} mood="happy" theme={isStory ? { PRIMARY: '#FFEB3B', ACCENT: '#FDD835', TEXT: bronzeColor, SURFACE: '#FFF9C4' } : theme} />
            <p className="text-[9px] font-black uppercase tracking-[0.3em]" style={{ color: isStory ? bronzeColor : theme.PRIMARY }}>Aetheria Core v2.0</p>
          </div>
        </div>
      </div>
    </>
  );
};
