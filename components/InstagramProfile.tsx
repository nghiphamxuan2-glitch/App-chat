import React, { useState, useRef } from 'react';
import { CharacterProfile, UserProfile } from '../types';
import { ArrowLeft, LogOut, User as UserIcon, Mail } from 'lucide-react';
import { Mascot } from './Mascot';
import { useAuth } from './AuthContext';

interface InstagramProfileProps {
  userProfile: UserProfile;
  characters: CharacterProfile[];
  theme: any;
  onBack: () => void;
  onUpdateUserProfile?: (updates: Partial<UserProfile>) => void;
}

const InstagramProfile: React.FC<InstagramProfileProps> = ({ 
  userProfile, 
  characters, 
  theme, 
  onBack,
  onUpdateUserProfile 
}) => {
  const { logout, user } = useAuth();
  
  // State for editing mode
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<UserProfile | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editForm) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("Kích thước ảnh quá lớn (tối đa 5MB)");
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400;
        const MAX_HEIGHT = 400;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          setEditForm({ ...editForm, avatar: dataUrl });
          setIsUploading(false);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Filter created/liked characters safely
  const safeCharacters = characters || [];
  const createdCharacters = safeCharacters.slice(0, 3);
  const likedCharacters = safeCharacters.slice(3, 6);

  // Edit Mode UI
  if (isEditing && editForm) {
    return (
      <div className="w-full h-full overflow-y-auto p-4 md:p-6 custom-scrollbar pb-24 animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
        <button onClick={() => setIsEditing(false)} className="mb-4 p-2 rounded-full flex items-center gap-2 font-bold transition-all hover:opacity-80" style={{ color: theme.TEXT }}>
          <ArrowLeft size={20} />
          <span>Hủy bỏ</span>
        </button>

        <div className="p-6 md:p-10 rounded-[3rem] border shadow-xl space-y-6" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
          <div className="border-b pb-4 mb-2" style={{ borderColor: theme.BORDER }}>
            <h3 className="text-lg font-black uppercase tracking-wider" style={{ color: theme.PRIMARY }}>Thiết lập lý lịch nhân vật</h3>
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Nhập các thuộc tính, đặc điểm tính cách của bạn</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Tên nhân vật *</label>
              <input 
                type="text"
                value={editForm.display_name} 
                onChange={e => setEditForm({...editForm, display_name: e.target.value})} 
                placeholder="Ví dụ: Kẻ Lữ Hành hoặc Tên thật..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Ngoại hình</label>
              <input 
                type="text"
                value={editForm.appearance || ''} 
                onChange={e => setEditForm({...editForm, appearance: e.target.value})} 
                placeholder="Ví dụ: Tóc ngắn, năng động, phong cách đơn giản..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Tính cách</label>
              <input 
                type="text"
                value={editForm.personality || ''} 
                onChange={e => setEditForm({...editForm, personality: e.target.value})} 
                placeholder="Ví dụ: Vui vẻ, bí ẩn, quyết đoán..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Tuổi</label>
              <input 
                type="text"
                value={editForm.age || ''} 
                onChange={e => setEditForm({...editForm, age: e.target.value})} 
                placeholder="Ví dụ: 18, 22..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Sở thích</label>
              <input 
                type="text"
                value={editForm.hobbies || ''} 
                onChange={e => setEditForm({...editForm, hobbies: e.target.value})} 
                placeholder="Ví dụ: Du lịch, đọc truyện, chơi game..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Sở ghét</label>
              <input 
                type="text"
                value={editForm.dislikes || ''} 
                onChange={e => setEditForm({...editForm, dislikes: e.target.value})} 
                placeholder="Ví dụ: Sự giả dối, tiếng ồn lớn, dưa hấu..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="col-span-full space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Tiểu sử ngắn</label>
              <textarea 
                value={editForm.bio || ''} 
                onChange={e => setEditForm({...editForm, bio: e.target.value})} 
                placeholder="Vài dòng khái quát về bản thân..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all h-24 resize-none" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="col-span-full space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Bí mật của user</label>
              <textarea 
                value={editForm.secrets || ''} 
                onChange={e => setEditForm({...editForm, secrets: e.target.value})} 
                placeholder="Tiết lộ những bí mật thầm kín..."
                className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-sm outline-none transition-all h-24 resize-none" 
                style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                onBlur={(e) => e.target.style.borderColor = 'transparent'}
              />
            </div>

            <div className="col-span-full flex flex-col items-center gap-3 py-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-center" style={{ color: theme.TEXT_MUTED }}>Ảnh đại diện</label>
              <div className="relative group/avatar">
                <div 
                  onClick={() => fileInputRef.current?.click()} 
                  className="w-24 h-24 rounded-full overflow-hidden border-2 cursor-pointer relative shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center bg-gray-100 dark:bg-gray-800" 
                  style={{ borderColor: theme.PRIMARY }}
                >
                  {editForm.avatar ? (
                    <img src={editForm.avatar} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: theme.SURFACE }}>
                      <UserIcon size={36} style={{ color: theme.TEXT_MUTED }} />
                    </div>
                  )}
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                    <span className="text-[10px] font-black text-white uppercase tracking-wider text-center px-1">Chọn ảnh</span>
                  </div>
                </div>
                {/* Small Camera Button */}
                <button 
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white dark:bg-gray-800 text-gray-750 dark:text-gray-250 shadow-md border flex items-center justify-center hover:scale-110 active:scale-95 transition-all" 
                  style={{ borderColor: theme.BORDER }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </button>
              </div>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider text-center">Tap hoặc Nhấp vào ảnh để chọn từ Thư viện của bạn</p>
              
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleImageSelect}
              />
            </div>

            {/* Advanced Section */}
            <div className="col-span-full border-t pt-4 mt-2" style={{ borderColor: theme.BORDER }}>
              <button 
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors mx-auto"
                style={{ color: theme.TEXT_MUTED }}
                onMouseEnter={(e) => e.currentTarget.style.color = theme.PRIMARY}
                onMouseLeave={(e) => e.currentTarget.style.color = theme.TEXT_MUTED}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={`transition-transform ${showAdvanced ? 'rotate-90' : ''}`}>
                  <path d="M9 18l6-6-6-6" />
                </svg>
                Thiết lập nâng cao (URL ảnh)
              </button>
              
              {showAdvanced && (
                <div className="mt-4 animate-fadeIn space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-widest ml-1" style={{ color: theme.TEXT_MUTED }}>Link ảnh trực tiếp (URL)</label>
                  <input 
                    type="text"
                    value={editForm.avatar || ''} 
                    onChange={e => setEditForm({...editForm, avatar: e.target.value})} 
                    placeholder="https://..."
                    className="w-full px-4 py-3 border border-transparent rounded-xl font-bold text-xs outline-none transition-all" 
                    style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                    onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                    onBlur={(e) => e.target.style.borderColor = 'transparent'}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => {
                if (!editForm.display_name.trim()) {
                  alert("Vui lòng nhập tên nhân vật!");
                  return;
                }
                if (onUpdateUserProfile) {
                  onUpdateUserProfile(editForm);
                }
                setIsEditing(false);
              }}
              className="flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-white transition-all shadow-lg active:scale-95"
              style={{ 
                backgroundColor: theme.PRIMARY,
                boxShadow: `0 10px 15px -3px ${theme.PRIMARY}4D`
              }}
            >
              Lưu thay đổi
            </button>
            <button 
              onClick={() => setIsEditing(false)}
              className="px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:opacity-80"
              style={{ backgroundColor: theme.SURFACE, color: theme.TEXT_MUTED }}
            >
              Hủy bỏ
            </button>
          </div>
        </div>
      </div>
    );
  }

  // View Mode UI
  return (
    <div className="w-full h-full overflow-y-auto p-4 md:p-6 custom-scrollbar pb-24" style={{ backgroundColor: theme.BACKGROUND }}>
      <button onClick={onBack} className="mb-4 p-2 rounded-full transition-all hover:scale-105" style={{ color: theme.TEXT }}>
        <ArrowLeft size={24} />
      </button>

      {/* Account & Data Section */}
      <div className="card-custom border-2 mb-8 transition-all p-6 rounded-[2.5rem]" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
        <label className="text-xs font-black uppercase tracking-[0.2em] block mb-6" style={{ color: theme.TEXT_MUTED }}>
          Tài khoản & Dữ liệu
        </label>
        
        <div className="flex items-center gap-5 mb-8">
          <div className="relative">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 shadow-inner" style={{ borderColor: theme.PRIMARY }}>
              {user?.photoURL ? (
                <img src={user.photoURL || undefined} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                  <UserIcon size={40} className="className: opacity-20" />
                </div>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 border-4 rounded-full" style={{ borderColor: theme.CARD_BG }}></div>
          </div>
          
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-black truncate" style={{ color: theme.TEXT }}>
              {user?.displayName || 'Người dùng'}
            </h2>
            <div className="flex items-center gap-1.5 opacity-60">
              <Mail size={12} />
              <span className="text-xs font-bold truncate">{user?.email || 'Chưa cập nhật email'}</span>
            </div>
          </div>
        </div>
        
        <button 
          onClick={logout}
          className="w-full py-4 rounded-2xl font-black uppercase tracking-widest transition-all border-2 flex items-center justify-center gap-3 active:scale-95 hover:bg-red-50 dark:hover:bg-red-950/20"
          style={{ 
            borderColor: '#ef4444', 
            color: '#ef4444',
            backgroundColor: 'transparent'
          }}
        >
          <LogOut size={20} />
          Đăng xuất
        </button>
      </div>
      
      {/* Profile Header */}
      <div className="flex items-center gap-6 mb-8 px-2">
        <div className="w-24 h-24 rounded-full overflow-hidden border-2 shrink-0" style={{ borderColor: theme.PRIMARY }}>
          {userProfile.avatar ? <img src={userProfile.avatar || undefined} className="w-full h-full object-cover" /> : <Mascot size={96} theme={theme} />}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-black truncate" style={{ color: theme.TEXT }}>{userProfile.display_name}</h2>
          <p className="text-sm mt-1 leading-relaxed line-clamp-3" style={{ color: theme.TEXT_MUTED }}>{userProfile.bio || 'Chưa thiết lập tiểu sử ngắn...'}</p>
        </div>
      </div>

      {/* Action Buttons */}
      {onUpdateUserProfile && (
        <button 
          onClick={() => {
            setEditForm({ ...userProfile });
            setIsEditing(true);
          }}
          className="w-full py-3.5 mb-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-dashed flex items-center justify-center gap-2 active:scale-95"
          style={{ 
            borderColor: theme.PRIMARY, 
            color: theme.PRIMARY,
            backgroundColor: `${theme.PRIMARY}0A`
          }}
        >
          ✨ Chỉnh sửa Tính cách & Các thuộc tính
        </button>
      )}

      {/* Stats */}
      <div className="flex justify-around mb-8 border-y py-4" style={{ borderColor: theme.BORDER }}>
        <div className="text-center">
          <div className="font-black text-lg" style={{ color: theme.TEXT }}>{createdCharacters.length}</div>
          <div className="text-[10px] uppercase font-bold" style={{ color: theme.TEXT_MUTED }}>Đã đăng</div>
        </div>
        <div className="text-center">
          <div className="font-black text-lg" style={{ color: theme.TEXT }}>{likedCharacters.length}</div>
          <div className="text-[10px] uppercase font-bold" style={{ color: theme.TEXT_MUTED }}>Đã thích</div>
        </div>
      </div>

      {/* Section: Tính cách cho nhân vật của bạn */}
      <div id="user-character-personality-section" className="mb-8 p-6 md:p-8 rounded-[2.5rem] border shadow-md space-y-6 animate-fadeIn" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-3 border-b pb-4 mb-2" style={{ borderColor: theme.BORDER }}>
          <span className="text-xl">✨</span>
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider" style={{ color: theme.PRIMARY }}>Tính cách cho nhân vật của bạn</h3>
            <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Character Personality & Attributes</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1 p-3.5 rounded-xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Tên nhân vật / Biệt danh:</span>
            <p className="text-sm font-black" style={{ color: theme.TEXT }}>{userProfile.display_name || 'Người dùng'}</p>
          </div>
          <div className="space-y-1 p-3.5 rounded-xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Ngoại hình:</span>
            <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{userProfile.appearance || 'Chưa thiết lập ngoại hình'}</p>
          </div>
          <div className="space-y-1 p-3.5 rounded-xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Tính cách:</span>
            <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{userProfile.personality || 'Chưa thiết lập tính cách'}</p>
          </div>
          <div className="space-y-1 p-3.5 rounded-xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Tuổi:</span>
            <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{userProfile.age || 'Chưa thiết lập tuổi'}</p>
          </div>
          <div className="space-y-1 p-3.5 rounded-xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Sở thích:</span>
            <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{userProfile.hobbies || 'Chưa thiết lập sở thích'}</p>
          </div>
          <div className="space-y-1 p-3.5 rounded-xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Sở ghét:</span>
            <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{userProfile.dislikes || 'Chưa thiết lập sở ghét'}</p>
          </div>
          <div className="col-span-full space-y-1 p-3.5 rounded-xl transition-all border border-dashed relative overflow-hidden" style={{ backgroundColor: `${theme.PRIMARY}0A`, borderColor: `${theme.PRIMARY}33` }}>
            <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.PRIMARY }}>Bí mật của user:</span>
            <p className="text-sm font-bold blur-[5px] hover:blur-0 transition-all duration-300 cursor-pointer select-none py-1" style={{ color: theme.TEXT }} title="Rê chuột hoặc chạm vào để xem bí mật">
              {userProfile.secrets || 'Không có bí mật'}
            </p>
            <span className="text-[8px] font-black block mt-1 uppercase" style={{ color: theme.PRIMARY }}>💡 Rê chuột hoặc chạm giữ để hiển thị bí mật</span>
          </div>
        </div>
      </div>

      {/* Tabs for Created/Liked */}
      <div className="space-y-6">
        <h3 className="font-black text-lg" style={{ color: theme.TEXT }}>Nhân vật đã đăng</h3>
        {createdCharacters.length > 0 ? (
          <div className="grid grid-cols-3 gap-3">
            {createdCharacters.map(char => (
              <div key={char.id} className="aspect-square rounded-2xl overflow-hidden border-2 relative group" style={{ borderColor: theme.BORDER }}>
                <img src={char.avatar || undefined} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 inset-x-0 p-1 bg-black/60 text-white text-[8px] font-bold text-center truncate">
                  {char.name}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs italic pl-2" style={{ color: theme.TEXT_MUTED }}>Chưa đăng nhân vật nào.</p>
        )}

        <h3 className="font-black text-lg" style={{ color: theme.TEXT }}>Nhân vật đã thích</h3>
        {likedCharacters.length > 0 ? (
          <div className="grid grid-cols-3 gap-3">
            {likedCharacters.map(char => (
              <div key={char.id} className="aspect-square rounded-2xl overflow-hidden border-2 relative group" style={{ borderColor: theme.BORDER }}>
                <img src={char.avatar || undefined} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 inset-x-0 p-1 bg-black/60 text-white text-[8px] font-bold text-center truncate">
                  {char.name}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs italic pl-2" style={{ color: theme.TEXT_MUTED }}>Chưa có nhân vật yêu thích.</p>
        )}
      </div>
    </div>
  );
};

export default InstagramProfile;
