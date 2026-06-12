import React, { useState, useRef } from 'react';
import { Theme } from '../types';
import { EMOJIS, Sticker } from '../stickers';

interface StickerPickerProps {
  theme: Theme;
  onSelect: (sticker: Sticker) => void;
  isOpen: boolean;
}

export const StickerPicker: React.FC<StickerPickerProps> = ({ theme, onSelect, isOpen }) => {
  const [activeTab, setActiveTab] = useState<'emoji' | 'custom'>('emoji');
  const [customStickers, setCustomStickers] = useState<Sticker[]>(() => {
    const saved = localStorage.getItem('aetheria_custom_stickers');
    return saved ? JSON.parse(saved) : [];
  });
  const [isCreating, setIsCreating] = useState(false);
  const [newStickerUrl, setNewStickerUrl] = useState<string | null>(null);
  const [newStickerMeaning, setNewStickerMeaning] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        setNewStickerUrl(ev.target?.result as string);
        setIsCreating(true);
        // Simulate AI background removal
        setIsProcessing(true);
        setTimeout(() => setIsProcessing(false), 1500);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCustomSticker = () => {
    if (!newStickerUrl || !newStickerMeaning.trim()) return;
    const sticker: Sticker = {
      id: `custom-${Date.now()}`,
      url: newStickerUrl,
      name: 'Custom Sticker',
      meaning: newStickerMeaning.trim()
    };
    const updated = [...customStickers, sticker];
    setCustomStickers(updated);
    localStorage.setItem('aetheria_custom_stickers', JSON.stringify(updated));
    setIsCreating(false);
    setNewStickerUrl(null);
    setNewStickerMeaning('');
  };

  return (
    <div 
      className="w-full h-80 overflow-y-auto p-4 custom-scrollbar animate-slideUp flex flex-col" 
      style={{ 
        backgroundColor: theme.SURFACE, 
        borderTop: `1px solid ${theme.BORDER}` 
      }}
    >
      <div className="flex gap-6 mb-4 shrink-0 border-b" style={{ borderColor: theme.BORDER }}>
        <button 
          onClick={() => setActiveTab('emoji')} 
          className={`pb-2 text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'emoji' ? 'border-b-2' : 'opacity-40'}`}
          style={{ color: theme.TEXT, borderColor: theme.PRIMARY }}
        >
          Emoji
        </button>
        <button 
          onClick={() => setActiveTab('custom')} 
          className={`pb-2 text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'custom' ? 'border-b-2' : 'opacity-40'}`}
          style={{ color: theme.TEXT, borderColor: theme.PRIMARY }}
        >
          Sticker của bạn
        </button>
      </div>

      {activeTab === 'emoji' ? (
        <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
          {EMOJIS.map((emoji, index) => (
            <button 
              key={index} 
              onClick={() => onSelect({ id: `emoji-${index}`, url: emoji, name: 'Emoji' })} 
              className="text-2xl p-2 rounded-xl hover:bg-black/5 transition-colors active:scale-90"
            >
              {emoji}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex-1 flex flex-col gap-4">
          {!isCreating ? (
            <>
              <div className="grid grid-cols-4 gap-3">
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-2 transition-all hover:bg-black/5 active:scale-95"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT_MUTED }}
                >
                  <span className="text-2xl">+</span>
                  <span className="text-[8px] font-bold uppercase">Tạo mới</span>
                </button>
                {customStickers.map(sticker => (
                  <button 
                    key={sticker.id} 
                    onClick={() => onSelect(sticker)}
                    className="aspect-square rounded-2xl border overflow-hidden relative group"
                    style={{ borderColor: theme.BORDER }}
                  >
                    <img src={sticker.url} className="w-full h-full object-contain p-1" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                       <span className="text-[8px] text-white font-bold text-center px-1">{sticker.meaning}</span>
                    </div>
                  </button>
                ))}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
            </>
          ) : (
            <div className="flex flex-col gap-4 animate-fadeIn p-2">
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-2xl border overflow-hidden relative" style={{ borderColor: theme.BORDER }}>
                  <img src={newStickerUrl!} className={`w-full h-full object-contain p-1 ${isProcessing ? 'blur-sm grayscale' : ''}`} />
                  {isProcessing && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/40">
                      <div className="w-6 h-6 border-2 border-t-transparent animate-spin rounded-full" style={{ borderColor: theme.PRIMARY }}></div>
                    </div>
                  )}
                </div>
                <div className="flex-1 flex flex-col gap-2">
                  <label className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>Công dụng / Ý nghĩa</label>
                  <input 
                    type="text" 
                    value={newStickerMeaning} 
                    onChange={(e) => setNewStickerMeaning(e.target.value)}
                    placeholder="Ví dụ: Tức giận, Vui vẻ..."
                    className="w-full px-3 py-2 rounded-xl border outline-none text-sm font-bold"
                    style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.TEXT }}
                  />
                </div>
              </div>
              {isProcessing ? (
                <p className="text-[10px] font-bold italic text-center" style={{ color: theme.TEXT_MUTED }}>AI đang hỗ trợ tách nền cho bạn...</p>
              ) : (
                <div className="flex gap-2">
                  <button 
                    onClick={() => setIsCreating(false)}
                    className="flex-1 py-2 rounded-xl font-bold text-xs border"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                  >
                    Hủy
                  </button>
                  <button 
                    onClick={handleSaveCustomSticker}
                    disabled={!newStickerMeaning.trim()}
                    className="flex-1 py-2 rounded-xl font-bold text-xs text-white disabled:opacity-50"
                    style={{ backgroundColor: theme.PRIMARY }}
                  >
                    Lưu Sticker
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
