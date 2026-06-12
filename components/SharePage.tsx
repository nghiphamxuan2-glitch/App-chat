
import React, { useState } from 'react';
import { CharacterProfile } from '../types';
import { ChevronLeft, Copy, Edit, Trash2, ExternalLink, Share2, Check } from 'lucide-react';
import { Mascot } from './Mascot';
import { toast } from 'sonner';

interface SharePageProps {
  character: CharacterProfile;
  onBack: () => void;
  onEdit: (character: CharacterProfile) => void;
  onDelete: (id: string) => void;
  theme: any;
}

const SharePage: React.FC<SharePageProps> = ({ character, onBack, onEdit, onDelete, theme }) => {
  const [isCopied, setIsCopied] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setIsCopied(true);
    toast.success('Đã sao chép liên kết!');
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleViewPage = () => {
    window.open(window.location.href, '_blank');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Gặp gỡ ${character.name} trên Aetheria AI`,
        text: character.description,
        url: window.location.href,
      }).catch(console.error);
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="flex flex-col h-full animate-fadeIn overflow-y-auto custom-scrollbar" style={{ backgroundColor: theme.BACKGROUND, color: theme.TEXT }}>
      {/* Header */}
      <div className="px-6 py-4 border-b flex items-center justify-between sticky top-0 z-20 backdrop-blur-md" style={{ borderColor: theme.BORDER, backgroundColor: `${theme.SURFACE}CC` }}>
        <button onClick={onBack} className="p-2 rounded-full transition-all active:scale-90" style={{ backgroundColor: `${theme.PRIMARY}15`, color: theme.PRIMARY }}>
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-black tracking-tight uppercase">Chia sẻ nhân vật</h2>
        <div className="w-10"></div>
      </div>

      <div className="p-6 space-y-8 max-w-md mx-auto w-full pb-24">
        {/* Character Info Card */}
        <div className="card-custom border-2 flex flex-col items-center text-center p-8" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <div className="relative mb-6">
            <img 
              src={character.avatar} 
              alt={character.name} 
              className="w-32 h-32 rounded-full object-cover border-4 shadow-xl"
              style={{ borderColor: theme.PRIMARY }}
            />
            <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg" style={{ backgroundColor: theme.PRIMARY, color: theme.SURFACE }}>
              <Share2 size={18} />
            </div>
          </div>
          
          <h3 className="text-3xl font-black tracking-tighter mb-1 uppercase" style={{ color: theme.TEXT }}>{character.name}</h3>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 mb-6">ID: {character.id}</p>
          
          <div className="w-full h-px mb-6" style={{ backgroundColor: theme.BORDER }}></div>
          
          <div className="grid grid-cols-2 gap-3 w-full">
            <button 
              onClick={handleCopyLink}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border-2 transition-all active:scale-95"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
            >
              {isCopied ? <Check size={20} className="text-green-500" /> : <Copy size={20} style={{ color: theme.PRIMARY }} />}
              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Sao chép link</span>
            </button>
            
            <button 
              onClick={() => onEdit(character)}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border-2 transition-all active:scale-95"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
            >
              <Edit size={20} style={{ color: theme.PRIMARY }} />
              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Sửa thông tin</span>
            </button>
            
            <button 
              onClick={handleViewPage}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border-2 transition-all active:scale-95"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
            >
              <ExternalLink size={20} style={{ color: theme.PRIMARY }} />
              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Xem trang</span>
            </button>
            
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border-2 transition-all active:scale-95"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
            >
              <Trash2 size={20} className="text-red-500" />
              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Xóa nhân vật</span>
            </button>
          </div>
        </div>

        {/* Big Share Button */}
        <div className="flex justify-center">
          <button 
            onClick={handleShare}
            className="w-20 h-20 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-90 hover:scale-110"
            style={{ backgroundColor: '#22c55e', color: 'white' }}
          >
            <Share2 size={32} />
          </button>
        </div>

        <div className="text-center space-y-2 opacity-40">
          <p className="text-[10px] font-black uppercase tracking-widest">Chia sẻ nhân vật của bạn với thế giới</p>
          <Mascot size={40} mood="happy" theme={theme} />
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-xs p-8 rounded-[2.5rem] shadow-2xl space-y-6" style={{ backgroundColor: theme.CARD_BG }}>
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 text-red-500">
                <Trash2 size={32} />
              </div>
              <h3 className="text-xl font-black tracking-tight" style={{ color: theme.TEXT }}>Xóa nhân vật?</h3>
              <p className="text-xs font-medium mt-2 opacity-60 leading-relaxed" style={{ color: theme.TEXT_MUTED }}>
                Hành động này không thể hoàn tác. Tất cả lịch sử trò chuyện sẽ bị mất.
              </p>
            </div>
            
            <div className="flex flex-col gap-2">
              <button 
                onClick={() => {
                  onDelete(character.id);
                  onBack();
                }}
                className="w-full py-4 rounded-2xl bg-red-500 text-white font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all"
              >
                Xác nhận xóa
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                className="w-full py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] active:scale-95 transition-all border-2"
                style={{ borderColor: theme.BORDER, color: theme.TEXT_MUTED }}
              >
                Hủy bỏ
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default SharePage;
