
import React, { useState, useRef, useEffect } from 'react';
import { CharacterProfile } from '../types';
import { COLORS, getRelationshipStage } from '../constants';
import { MoreVertical, X } from 'lucide-react';

interface CharacterCarouselProps {
  characters: CharacterProfile[];
  activeId: string | null;
  onSelect: (char: CharacterProfile) => void;
  onAdd: () => void;
  onEdit: (char: CharacterProfile) => void;
  onDelete: (id: string) => void;
  onRestore: (char: CharacterProfile) => void;
  onNavigate: (page: string) => void;
  theme: any;
  uiScale: number;
}

const CharacterCarousel: React.FC<CharacterCarouselProps> = ({ characters, activeId, onSelect, onAdd, onEdit, onDelete, onRestore, onNavigate, theme, uiScale }) => {
  // Fix: Initialize scrollRef with null to avoid self-reference error during declaration
  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);
  const [deletedCharacter, setDeletedCharacter] = useState<CharacterProfile | null>(null);
  const [undoTimeout, setUndoTimeout] = useState<NodeJS.Timeout | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const safeCharacters = characters || [];
  const totalItems = safeCharacters.length + 1;

  // Click outside to close expanded menu
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    
    const handleClickOutside = () => {
      setExpandedId(null);
      setShowConfirmation(null);
    };
    
    if (expandedId || showConfirmation) {
      document.addEventListener('click', handleClickOutside);
    }
    
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [expandedId, showConfirmation]);

  const scrollTo = (index: number) => {
    if (!scrollRef.current) return;
    const width = scrollRef.current.offsetWidth;
    const cardWidth = windowWidth >= 768 ? width * 0.4 : width * 0.8;
    const scrollAmount = index * (cardWidth + 24);
    scrollRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const scrollLeft = scrollRef.current.scrollLeft;
    const width = scrollRef.current.offsetWidth;
    const cardWidth = windowWidth >= 768 ? width * 0.4 : width * 0.8;
    const newIndex = Math.round(scrollLeft / (cardWidth + 24));
    
    if (newIndex !== currentIndex && newIndex < totalItems) {
      setCurrentIndex(newIndex);
      if (newIndex < safeCharacters.length) {
        onSelect(characters[newIndex]);
      }
    }
  };

  const handleDelete = (char: CharacterProfile) => {
    setDeletedCharacter(char);
    onDelete(char.id);
    setExpandedId(null);
    setNotification('Đã xoá nhân vật');
    setShowConfirmation(null);
    
    const timeout = setTimeout(() => {
      setNotification(null);
      setDeletedCharacter(null);
    }, 5000);
    setUndoTimeout(timeout);
  };

  const handleUndo = () => {
    if (deletedCharacter) {
      onRestore(deletedCharacter);
      if (undoTimeout) clearTimeout(undoTimeout);
      setNotification(null);
      setDeletedCharacter(null);
    }
  };

  const nextCard = () => {
    const nextIdx = (currentIndex + 1) % totalItems;
    scrollTo(nextIdx);
  };

  const prevCard = () => {
    const prevIdx = (currentIndex - 1 + totalItems) % totalItems;
    scrollTo(prevIdx);
  };

  const handleCardClick = (char: CharacterProfile) => {
    if (char.id === activeId) {
      onNavigate('profile');
    } else {
      onSelect(char);
    }
  };

  return (
    <div className="relative w-full group">
      {/* Carousel Container */}
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar gap-6 px-[10vw] md:px-[30vw] py-8 items-center"
        style={{ scrollBehavior: 'smooth' }}
      >
        {safeCharacters.map((char, index) => (
          <div 
            key={char.id}
            className="snap-center shrink-0 flex items-center justify-center transition-all duration-300"
            style={{ width: `calc(${windowWidth >= 768 ? '40vw' : '80vw'} * ${Math.min(uiScale, 1.2)})` }}
          >
            {/* ID CARD LAYOUT - Refactored for Premium Look */}
            <div 
              onClick={() => handleCardClick(char)}
              className={`relative w-full rounded-[2.5rem] transition-all duration-500 flex flex-col p-6 cursor-pointer overflow-hidden border-2 shadow-2xl ${
                char.id === activeId 
                  ? 'scale-105 ring-8' 
                  : 'opacity-60 scale-95 hover:opacity-100'
              }`}
              style={{ 
                height: `${Math.min(340 * uiScale, 500)}px`,
                backgroundColor: theme.CARD_BG, 
                borderColor: char.id === activeId ? theme.PRIMARY : theme.BORDER,
                boxShadow: char.id === activeId ? `0 20px 40px ${theme.PRIMARY}30` : 'none'
              }}
            >
              {/* Subtle Background Pattern */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `radial-gradient(${theme.TEXT} 1px, transparent 1px)`, backgroundSize: '20px 20px' }}></div>

              {/* Header: Avatar, Name & Title */}
              <div className="flex flex-col items-center justify-center gap-4 mb-6 relative z-10">
                <div 
                  onClick={(e) => { e.stopPropagation(); setLightboxImage(char.avatar); setExpandedId(null); }}
                  className={`rounded-full border-4 shadow-2xl overflow-hidden transition-all duration-500 cursor-pointer group-hover:scale-105 relative`} 
                  style={{ 
                    width: `${160 * uiScale}px`,
                    height: `${160 * uiScale}px`,
                    backgroundColor: theme.SURFACE, 
                    borderColor: theme.SURFACE 
                  }}>
                  <img src={char.avatar} alt={char.name} className="w-full h-full object-cover" />
                  {char.visibility && char.visibility !== 'public' && (
                    <div className="absolute bottom-2 right-2 bg-black/70 rounded-full p-1.5 backdrop-blur-sm" title={char.visibility === 'private' ? 'Riêng tư' : 'Không công khai'}>
                      {char.visibility === 'private' ? (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                      )}
                    </div>
                  )}
                </div>
                {showConfirmation === char.id && (
                  <div 
                    onClick={(e) => e.stopPropagation()}
                    className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 rounded-[2.5rem] p-4 text-center"
                  >
                    <p className="text-white text-sm mb-4">xác nhận xoá? toàn bộ dữ liệu của nhân vật sẽ bị xoá</p>
                    <div className="flex gap-2">
                      <button onClick={(e) => { e.stopPropagation(); setShowConfirmation(null); }} className="px-4 py-1 rounded-full text-xs font-bold bg-white text-black">Huỷ</button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(char); }} className="px-4 py-1 rounded-full text-xs font-bold bg-red-600 text-white">Xoá</button>
                    </div>
                  </div>
                )}
                <div className="text-center relative">
                  <h3 className="font-black tracking-tighter" style={{ color: theme.TEXT, fontSize: `${1.875 * uiScale}rem` }}>{char.name}</h3>
                  {char.title && (
                    <p className="text-sm font-bold uppercase tracking-widest mt-1" style={{ color: theme.PRIMARY }}>
                      {char.title}
                    </p>
                  )}
                </div>
              </div>

              {/* Tags Section */}
              <div className="flex flex-wrap justify-center gap-2 mt-auto relative z-10">
                {(char.tags || []).slice(0, 5).map((tag, i) => (
                  <span key={i} className="px-3 py-1 text-[10px] font-bold rounded-full border" style={{ borderColor: theme.PRIMARY, color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}15` }}>
                    {tag}
                  </span>
                ))}
              </div>

              {/* Decorative Brand: Premium Watermark */}
              <div className="absolute -bottom-4 -right-4 opacity-[0.07] font-black text-6xl italic tracking-tighter select-none pointer-events-none uppercase transform -rotate-12" style={{ color: theme.TEXT }}>
                AETHERIA
              </div>
              <div className="absolute top-4 right-6 opacity-10 font-black text-xs italic tracking-widest select-none pointer-events-none uppercase" style={{ color: theme.TEXT }}>
                Est. 2024
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setExpandedId(char.id === expandedId ? null : char.id); }}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 transition-colors z-20"
              >
                <MoreVertical size={18} style={{ color: theme.TEXT, opacity: 0.5 }} />
              </button>
              
              {char.id === expandedId && (
                <div 
                  className="absolute top-12 right-6 z-30 flex flex-col rounded-xl shadow-xl overflow-hidden border animate-fadeIn"
                  style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
                >
                  <button 
                    onClick={(e) => { e.stopPropagation(); onEdit(char); setExpandedId(null); }}
                    className="px-4 py-3 text-xs font-bold text-left hover:bg-black/5 transition-colors"
                    style={{ color: theme.TEXT }}
                  >
                    Chỉnh sửa
                  </button>
                  <div className="h-px w-full bg-black/5" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); setShowConfirmation(char.id); setExpandedId(null); }}
                    className="px-4 py-3 text-xs font-bold text-left hover:bg-red-50 transition-colors text-red-500"
                  >
                    Xoá nhân vật
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* ADD SLOT */}
        <div 
          className="snap-center shrink-0 flex items-center justify-center transition-all duration-300" 
          style={{ width: `calc(${windowWidth >= 768 ? '40vw' : '80vw'} * ${Math.min(uiScale, 1.2)})` }}
        >
          <div 
            onClick={onAdd}
            className="w-full rounded-[2.5rem] border-4 border-dashed flex flex-col items-center justify-center cursor-pointer transition-all opacity-60 hover:opacity-100 group"
            style={{ 
              height: `${Math.min(340 * uiScale, 500)}px`,
              backgroundColor: theme.CARD_BG, 
              borderColor: theme.BORDER 
            }}
          >
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-3xl mb-2 group-hover:scale-110 transition-all" style={{ backgroundColor: `${theme.PRIMARY}10`, color: theme.PRIMARY }}>
              +
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>Tạo nhân vật mới</span>
          </div>
        </div>
      </div>

      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={() => setLightboxImage(null)}
        >
          <img 
            src={lightboxImage} 
            alt="Enlarged avatar" 
            className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl scale-100 transition-transform"
          />
          <button 
            className="absolute top-6 right-6 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-colors"
            onClick={() => setLightboxImage(null)}
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Navigation Arrow Left */}
      <button 
        onClick={prevCard}
        className="absolute left-6 md:left-16 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full shadow-2xl border flex items-center justify-center hover:scale-110 active:scale-90 transition-all z-20 opacity-0 group-hover:opacity-100"
        style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Navigation Arrow Right */}
      <button 
        onClick={nextCard}
        className="absolute right-6 md:right-16 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full shadow-2xl border flex items-center justify-center hover:scale-110 active:scale-90 transition-all z-20 opacity-0 group-hover:opacity-100"
        style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Pagination dots */}
      <div className="flex justify-center gap-2 mb-4">
        {Array.from({ length: totalItems }).map((_, i) => (
          <button
            key={i}
            onClick={() => scrollTo(i)}
            className={`transition-all duration-300 rounded-full ${
              i === currentIndex ? 'w-8 h-2' : 'w-2 h-2'
            }`}
            style={{ backgroundColor: i === currentIndex ? theme.PRIMARY : theme.BORDER }}
          />
        ))}
      </div>

      {/* Notification */}
      {notification && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 px-6 py-3 rounded-full bg-black text-white text-sm font-bold shadow-2xl z-50 flex items-center gap-4">
          <span>{notification}</span>
          {deletedCharacter && (
            <button onClick={handleUndo} className="text-blue-400 underline">Hoàn tác</button>
          )}
        </div>
      )}

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default CharacterCarousel;
