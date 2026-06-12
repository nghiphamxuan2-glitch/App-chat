
import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { COLORS } from '../constants';
import { Mascot } from './Mascot';
import { ConfirmModal } from './ConfirmModal';

interface UserProfileModuleProps {
  profiles: UserProfile[];
  activeProfileId: string;
  onUpdateProfiles: (profiles: UserProfile[]) => void;
  onSetActive: (id: string) => void;
  onBack: () => void;
  onImport: (data: string) => void;
  onExport: () => void;
  theme: any;
}

const UserProfileModule: React.FC<UserProfileModuleProps> = ({ 
  profiles, 
  activeProfileId, 
  onUpdateProfiles, 
  onSetActive, 
  onBack,
  onImport,
  onExport,
  theme
}) => {
  const [viewState, setViewState] = useState<'list' | 'detail' | 'edit'>('list');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [formData, setFormData] = useState<UserProfile | null>(null);
  const [isDraft, setIsDraft] = useState(false);
  
  // Modals state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    type: 'delete' | 'discard';
  }>({ isOpen: false, type: 'discard' });

  const [isUploading, setIsUploading] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fallbackProfile: UserProfile = {
    id: 'default-user',
    display_name: 'Người dùng',
    avatar: '',
    pronouns: 'they/them',
    bio: '',
    personality: 'Thân thiện',
    background: 'Người vô danh',
    goals: 'Tìm kiếm nhân cách mới',
    hobbies: 'Khám phá',
    role: 'Kẻ lang thang',
    strengths: 'Vô định',
    weaknesses: 'Không tên',
    secrets: '',
    relationships_note: '',
    balance: 10000,
    appearance: 'Dễ nhìn, phong cách đơn giản',
    age: 18,
    dislikes: 'Sự dối trá, ồn ào'
  };

  const activeProfile = profiles.find(p => p.id === activeProfileId) || profiles[0] || fallbackProfile;
  const viewingProfile = profiles.find(p => p.id === (selectedId || activeProfileId)) || activeProfile || fallbackProfile;

  const handleCreate = () => {
    const newDraft: UserProfile = {
      id: `user-${Date.now()}`,
      display_name: "",
      avatar: "",
      pronouns: "",
      bio: "",
      personality: "",
      background: "",
      goals: "",
      hobbies: "",
      role: "",
      strengths: "",
      weaknesses: "",
      secrets: "",
      relationships_note: "",
      balance: 10000,
      appearance: "",
      age: "",
      dislikes: ""
    };
    setFormData(newDraft);
    setIsDraft(true);
    setViewState('edit');
  };

  const handleSave = () => {
    if (!formData) return;
    
    // Validate basic info
    if (!formData.display_name.trim()) {
      alert("Vui lòng nhập tên nhân cách!");
      return;
    }

    if (isDraft) {
      onUpdateProfiles([...profiles, formData]);
      setSelectedId(formData.id);
    } else {
      const updated = profiles.map(p => p.id === formData.id ? formData : p);
      onUpdateProfiles(updated);
    }
    
    setIsDraft(false);
    setViewState('detail');
  };

  const startEditing = () => {
    setFormData({ ...viewingProfile });
    setIsDraft(false);
    setViewState('edit');
  };

  const handleProfileClick = (id: string) => {
    setSelectedId(id);
    setViewState('detail');
  };

  const handleBack = () => {
    if (viewState === 'edit') {
      // Check for unsaved changes or draft
      setConfirmModal({ isOpen: true, type: 'discard' });
    } else if (viewState === 'detail') {
      setViewState('list');
    } else {
      onBack();
    }
  };

  const selectAsActive = () => {
    if (selectedId) {
      onSetActive(selectedId);
    }
    setViewState('list');
  };

  const confirmDiscard = () => {
    setConfirmModal({ ...confirmModal, isOpen: false });
    setIsDraft(false);
    if (isDraft) {
      setViewState('list');
    } else {
      setViewState('detail');
    }
  };

  const handleDelete = () => {
    if (!selectedId) return;
    
    const remainingProfiles = profiles.filter(p => p.id !== selectedId);
    onUpdateProfiles(remainingProfiles);
    
    if (selectedId === activeProfileId) {
      if (remainingProfiles.length > 0) {
        onSetActive(remainingProfiles[0].id);
      } else {
        const fallback: UserProfile = {
          id: 'default-user',
          display_name: 'Người dùng',
          avatar: '',
          pronouns: 'they/them',
          bio: '',
          personality: 'Thân thiện',
          background: 'Người vô danh',
          goals: 'Tìm kiếm nhân cách mới',
          hobbies: 'Khám phá',
          role: 'Kẻ lang thang',
          strengths: 'Vô định',
          weaknesses: 'Không tên',
          secrets: '',
          relationships_note: '',
          balance: 10000
        };
        onUpdateProfiles([fallback]);
        onSetActive(fallback.id);
      }
    }
    
    setConfirmModal({ ...confirmModal, isOpen: false });
    setViewState('list');
    setSelectedId(null);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !formData) return;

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
          setTimeout(() => {
            setFormData({ ...formData, avatar: dataUrl });
            setIsUploading(false);
          }, 1200);
        }
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      {/* Dynamic Header */}
      <div className="px-8 border-b flex items-center justify-between backdrop-blur-md z-30" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem', backgroundColor: `${theme.SURFACE}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={handleBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-all hover:opacity-70" style={{ color: theme.PRIMARY }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>
              {viewState === 'list' ? 'Hồ sơ của Tôi' : (viewState === 'edit' ? (isDraft ? 'Tạo mới' : 'Chỉnh sửa') : 'Chi tiết')}
            </h2>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.PRIMARY }}>
              {viewState === 'list' ? 'Đa nhân cách Aetheria' : (isDraft ? 'Nhân cách đang soạn thảo' : viewingProfile.display_name)}
            </p>
          </div>
        </div>
        
        {viewState === 'list' && (
          <div className="flex items-center gap-3">
            <div className="flex gap-2">
              <button 
                onClick={onExport}
                className="px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all hover:opacity-80"
                style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY, borderColor: `${theme.PRIMARY}33` }}
              >
                Xuất
              </button>
              <label className="px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all hover:opacity-80 cursor-pointer" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY, borderColor: `${theme.PRIMARY}33` }}>
                Nhập
                <input 
                  type="file" 
                  accept=".json" 
                  className="hidden" 
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (ev) => onImport(ev.target?.result as string);
                      reader.readAsText(file);
                    }
                  }}
                />
              </label>
            </div>
            <button 
              onClick={handleCreate}
              className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-inner transition-all hover:opacity-80"
              style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        )}

        {viewState === 'detail' && (
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setConfirmModal({ isOpen: true, type: 'delete' })}
              className="w-10 h-10 rounded-xl flex items-center justify-center border transition-all hover:bg-red-500/10"
              style={{ backgroundColor: `${theme.SURFACE}`, borderColor: theme.BORDER, color: '#EF4444' }}
              title="Xóa hồ sơ"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
            <button 
              onClick={startEditing}
              className="px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest border transition-all hover:opacity-80"
              style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY, borderColor: `${theme.PRIMARY}33` }}
            >
              Sửa
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar" style={{ backgroundColor: theme.BACKGROUND }}>
        <div className="max-w-4xl mx-auto p-6 md:p-10">
          
          {/* VIEW 1: PROFILE LIST */}
          {viewState === 'list' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-fadeIn">
              {profiles.map(p => (
                <div 
                  key={p.id}
                  onClick={() => handleProfileClick(p.id)}
                  className="group relative p-8 rounded-[2.5rem] border-2 transition-all cursor-pointer overflow-hidden"
                  style={{ 
                    backgroundColor: theme.CARD_BG, 
                    borderColor: p.id === activeProfileId ? theme.PRIMARY : theme.BORDER,
                    transform: p.id === activeProfileId ? 'scale(1.05)' : 'none',
                    boxShadow: p.id === activeProfileId ? `0 20px 25px -5px ${theme.PRIMARY}33` : 'none'
                  }}
                >
                  {p.id === activeProfileId && (
                    <div className="absolute top-4 right-6 px-3 py-1 text-white text-[8px] font-black uppercase tracking-widest rounded-full shadow-sm z-10" style={{ backgroundColor: theme.PRIMARY }}>
                      Đang sử dụng
                    </div>
                  )}
                  
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center font-black text-xl border overflow-hidden shrink-0" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY, borderColor: `${theme.PRIMARY}33` }}>
                      {p.avatar ? <img src={p.avatar || undefined} className="w-full h-full object-cover" /> : <Mascot size={40} theme={theme} />}
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <h4 className="text-lg font-black tracking-tight truncate" style={{ color: theme.TEXT }}>{p.display_name}</h4>
                      <p className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: theme.PRIMARY }}>{p.role}</p>
                    </div>
                  </div>
                  
                  <p className="mt-6 text-xs font-medium italic line-clamp-2 leading-relaxed" style={{ color: theme.TEXT_MUTED }}>
                    "{p.bio || 'Nhân cách chưa được định nghĩa...'}"
                  </p>

                  <div className="mt-6 pt-6 border-t flex justify-between items-center" style={{ borderColor: theme.BORDER }}>
                    <div className="flex gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: `${theme.PRIMARY}33` }}></span>
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: `${theme.PRIMARY}33` }}></span>
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: `${theme.PRIMARY}33` }}></span>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] transition-colors" style={{ color: `${theme.PRIMARY}66` }}>Xem chi tiết →</span>
                  </div>
                </div>
              ))}
              
              <button 
                onClick={handleCreate}
                className="h-48 rounded-[2.5rem] border-4 border-dashed flex flex-col items-center justify-center gap-3 transition-all opacity-60 hover:opacity-100 group"
                style={{ borderColor: `${theme.PRIMARY}33`, color: theme.PRIMARY }}
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-3xl mb-2 group-hover:scale-110 transition-all" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                  +
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>Tạo Nhân Cách Mới</span>
              </button>
            </div>
          )}

          {/* VIEW 2: PROFILE DETAIL */}
          {viewState === 'detail' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="p-10 rounded-[3rem] border shadow-xl relative overflow-hidden text-center md:text-left" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                <div className="absolute top-0 right-0 w-64 h-64 rounded-full -mr-32 -mt-32 opacity-30" style={{ backgroundColor: `${theme.PRIMARY}1A` }}></div>
                
                <div className="flex flex-col md:flex-row gap-10 items-center md:items-start relative z-10">
                  <div className="w-40 h-40 rounded-[2.5rem] border-4 shadow-2xl overflow-hidden flex items-center justify-center shrink-0" style={{ backgroundColor: theme.SURFACE, borderColor: theme.SURFACE }}>
                     {viewingProfile.avatar ? <img src={viewingProfile.avatar || undefined} className="w-full h-full object-cover" /> : <Mascot size={100} mood="wave" theme={theme} />}
                  </div>
                  
                  <div className="flex-1 space-y-6 pt-2">
                    <div className="flex flex-col items-center md:items-start">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-4xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>{viewingProfile.display_name}</h3>
                        {viewingProfile.id === activeProfileId && (
                           <span className="px-3 py-1 text-green-500 text-[8px] font-black uppercase tracking-widest rounded-full border" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', borderColor: 'rgba(34, 197, 94, 0.2)' }}>Đang chọn</span>
                        )}
                      </div>
                      <p className="text-sm font-black uppercase tracking-[0.3em]" style={{ color: theme.PRIMARY }}>{viewingProfile.role}</p>
                    </div>
                    
                    <p className="text-lg italic leading-[2] font-medium border-l-4 pl-6 py-2" style={{ color: theme.TEXT, borderColor: `${theme.PRIMARY}33` }}>
                       "{viewingProfile.bio || 'Một người bí ẩn chưa có câu chuyện riêng...'}"
                    </p>
                    
                    <div className="flex flex-wrap gap-4 pt-4 justify-center md:justify-start">
                       <div className="px-6 py-3 rounded-2xl border shadow-sm" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
                          <span className="block text-[8px] font-black uppercase mb-1" style={{ color: theme.TEXT_MUTED }}>Đại từ</span>
                          <span className="font-bold" style={{ color: theme.TEXT }}>{viewingProfile.pronouns}</span>
                       </div>
                       <div className="px-6 py-3 rounded-2xl border shadow-sm" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
                          <span className="block text-[8px] font-black uppercase mb-1" style={{ color: theme.TEXT_MUTED }}>Mục tiêu</span>
                          <span className="font-bold" style={{ color: theme.TEXT }}>{viewingProfile.goals || 'N/A'}</span>
                       </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section: Tính cách cho nhân vật của bạn */}
              <div id="user-character-personality-section" className="p-8 md:p-10 rounded-[3rem] border shadow-md space-y-6 animate-fadeIn" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                <div className="flex items-center gap-3 border-b pb-4 mb-4" style={{ borderColor: theme.BORDER }}>
                  <span className="text-xl">✨</span>
                  <div>
                    <h5 className="text-sm font-black uppercase tracking-wider" style={{ color: theme.PRIMARY }}>Tính cách cho nhân vật của bạn</h5>
                    <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Character Personality & Attributes</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-1 p-4 rounded-2xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Tên nhân vật / Biệt danh:</span>
                    <p className="text-base font-black" style={{ color: theme.TEXT }}>{viewingProfile.display_name || 'Người dùng'}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-2xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Ngoại hình:</span>
                    <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.appearance || 'Chưa thiết lập ngoại hình'}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-2xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Tính cách:</span>
                    <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.personality || 'Chưa thiết lập tính cách'}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-2xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Tuổi:</span>
                    <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.age || 'Chưa thiết lập tuổi'}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-2xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Sở thích:</span>
                    <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.hobbies || 'Chưa thiết lập sở thích'}</p>
                  </div>
                  <div className="space-y-1 p-4 rounded-2xl transition-all" style={{ backgroundColor: theme.SURFACE }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.TEXT_MUTED }}>Sở ghét:</span>
                    <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.dislikes || 'Chưa thiết lập sở ghét'}</p>
                  </div>
                  <div className="col-span-full space-y-1 p-4 rounded-2xl transition-all border border-dashed relative overflow-hidden" style={{ backgroundColor: `${theme.PRIMARY}0A`, borderColor: `${theme.PRIMARY}33` }}>
                    <span className="text-[9px] font-black uppercase tracking-wider block" style={{ color: theme.PRIMARY }}>Bí mật của user:</span>
                    <p className="text-sm font-bold blur-[5px] hover:blur-0 transition-all duration-300 cursor-pointer select-none py-1" style={{ color: theme.TEXT }} title="Rê chuột hoặc chạm vào để xem bí mật">
                      {viewingProfile.secrets || 'Không có bí mật'}
                    </p>
                    <span className="text-[8px] font-black block mt-1 uppercase" style={{ color: theme.PRIMARY }}>💡 Rê chuột hoặc chạm giữ để hiển thị bí mật</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="p-8 rounded-[2.5rem] border shadow-sm space-y-4" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                    <h5 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>Tính cách & Sở thích</h5>
                    <div className="space-y-4">
                       <div>
                          <span className="text-[9px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>Personality:</span>
                          <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.personality || 'Chưa định nghĩa'}</p>
                       </div>
                       <div>
                          <span className="text-[9px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>Hobbies:</span>
                          <p className="text-sm font-bold" style={{ color: theme.TEXT }}>{viewingProfile.hobbies || 'N/A'}</p>
                       </div>
                    </div>
                 </div>
                 
                 <div className="p-8 rounded-[2.5rem] border shadow-sm space-y-4" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                    <h5 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>Bối cảnh & Bí mật</h5>
                    <div className="space-y-4">
                       <div>
                          <span className="text-[9px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>Background:</span>
                          <p className="text-sm font-medium line-clamp-3" style={{ color: theme.TEXT }}>{viewingProfile.background || 'Không rõ bối cảnh'}</p>
                       </div>
                       <div>
                          <span className="text-[9px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>Secrets:</span>
                          <p className="text-sm font-medium blur-[4px] hover:blur-0 transition-all cursor-help" style={{ color: theme.TEXT }}>{viewingProfile.secrets || 'Không có bí mật'}</p>
                       </div>
                    </div>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-8 pb-12">
                 <button 
                  onClick={selectAsActive}
                  disabled={viewingProfile.id === activeProfileId}
                  className="flex-1 py-5 rounded-3xl font-black text-xs uppercase tracking-widest transition-all shadow-xl active:scale-95 disabled:scale-100 disabled:opacity-50"
                  style={{ 
                    backgroundColor: viewingProfile.id === activeProfileId ? theme.SURFACE : theme.PRIMARY,
                    color: viewingProfile.id === activeProfileId ? theme.TEXT_MUTED : '#FFFFFF',
                    boxShadow: viewingProfile.id === activeProfileId ? 'none' : `0 10px 20px -5px ${theme.PRIMARY}4D`
                  }}
                 >
                    {viewingProfile.id === activeProfileId ? 'Nhân cách đang hoạt động' : 'Chọn nhân cách này'}
                 </button>
                 <button 
                  onClick={() => setViewState('list')}
                  className="px-10 py-5 border rounded-3xl font-black text-xs uppercase tracking-widest transition-all"
                  style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}
                 >
                    Danh sách
                 </button>
              </div>
            </div>
          )}

          {/* VIEW 3: EDIT PROFILE */}
          {viewState === 'edit' && formData && (
            <div className="space-y-10 animate-fadeIn pb-20">
               <div className="p-10 rounded-[3rem] border shadow-xl space-y-8" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                  {/* Avatar Picker Section */}
                  <div className="flex flex-col items-center gap-4 mb-8">
                    <div className="relative group">
                      <div className={`w-36 h-36 rounded-full border-4 shadow-lg overflow-hidden flex items-center justify-center ${isUploading ? 'opacity-50' : ''}`} style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.SURFACE }}>
                        {formData.avatar ? (
                          <img src={formData.avatar || undefined} className="w-full h-full object-cover" />
                        ) : (
                          <Mascot size={80} theme={theme} />
                        )}
                      </div>
                      
                      {isUploading && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: theme.PRIMARY, borderTopColor: 'transparent' }}></div>
                        </div>
                      )}

                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="absolute bottom-0 right-0 w-10 h-10 rounded-full flex items-center justify-center border-4 shadow-lg active:scale-90 transition-all"
                        style={{ backgroundColor: theme.PRIMARY, color: '#FFFFFF', borderColor: theme.CARD_BG }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                          <circle cx="12" cy="13" r="4" />
                        </svg>
                      </button>
                    </div>
                    <div className="text-center">
                      <p className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>Ảnh đại diện</p>
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[10px] font-black uppercase tracking-widest mt-1 hover:underline"
                        style={{ color: theme.PRIMARY }}
                      >
                        Tap để thay đổi ảnh
                      </button>
                    </div>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleImageSelect}
                    />
                  </div>

                  {/* Section Title inside form */}
                  <div className="border-b pb-4 mb-4 col-span-full" style={{ borderColor: theme.BORDER }}>
                     <h4 className="text-base font-black uppercase tracking-wider" style={{ color: theme.PRIMARY }}>Tính cách cho nhân vật của bạn</h4>
                     <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mt-0.5">Nhập các thuộc tính, đặc điểm tính cách của bạn</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Tên nhân vật *</label>
                        <input 
                          value={formData.display_name} 
                          onChange={e => setFormData({...formData, display_name: e.target.value})} 
                          placeholder="Ví dụ: Kẻ Lữ Hành hoặc Tên thật của bạn"
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Đại từ</label>
                        <input 
                          value={formData.pronouns} 
                          onChange={e => setFormData({...formData, pronouns: e.target.value})} 
                          placeholder="he/him, she/her..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Ngoại hình</label>
                        <input 
                          value={formData.appearance || ''} 
                          onChange={e => setFormData({...formData, appearance: e.target.value})} 
                          placeholder="Ví dụ: Tóc ngắn, mắt đen, phong cách thời trang năng động"
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Tính cách</label>
                        <input 
                          value={formData.personality} 
                          onChange={e => setFormData({...formData, personality: e.target.value})} 
                          placeholder="Ví dụ: Vui vẻ, bí ẩn, quyết đoán"
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Tuổi</label>
                        <input 
                          value={formData.age || ''} 
                          onChange={e => setFormData({...formData, age: e.target.value})} 
                          placeholder="Ví dụ: 18, 22..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Vai trò</label>
                        <input 
                          value={formData.role} 
                          onChange={e => setFormData({...formData, role: e.target.value})} 
                          placeholder="Ví dụ: Sinh viên, Nghệ sĩ..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Sở thích</label>
                        <input 
                          value={formData.hobbies} 
                          onChange={e => setFormData({...formData, hobbies: e.target.value})} 
                          placeholder="Ví dụ: Du lịch, nghe nhạc, đọc sách..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Sở ghét</label>
                        <input 
                          value={formData.dislikes || ''} 
                          onChange={e => setFormData({...formData, dislikes: e.target.value})} 
                          placeholder="Ví dụ: Sự giả dối, tiếng ồn lớn, dưa hấu..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="col-span-full space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Tiểu sử ngắn</label>
                        <textarea 
                          value={formData.bio} 
                          onChange={e => setFormData({...formData, bio: e.target.value})} 
                          placeholder="Vài dòng về bản thân..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all h-24 resize-none" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                     <div className="col-span-full space-y-2">
                        <label className="text-[10px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Bí mật của user</label>
                        <textarea 
                          value={formData.secrets} 
                          onChange={e => setFormData({...formData, secrets: e.target.value})} 
                          placeholder="Tiết lộ những bí mật thầm kín của bạn..."
                          className="w-full px-6 py-4 border border-transparent rounded-2xl font-bold outline-none transition-all h-24 resize-none" 
                          style={{ backgroundColor: theme.SURFACE, color: theme.TEXT }}
                          onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                          onBlur={(e) => e.target.style.borderColor = 'transparent'}
                        />
                     </div>
                  </div>

                  {/* Advanced Section */}
                  <div className="mt-8 border-t pt-6" style={{ borderColor: theme.BORDER }}>
                    <button 
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-colors"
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
                      <div className="mt-4 animate-fadeIn">
                        <div className="space-y-2">
                          <label className="text-[9px] font-black uppercase tracking-widest ml-4" style={{ color: theme.TEXT_MUTED }}>Link ảnh trực tiếp (URL)</label>
                          <input 
                            value={formData.avatar} 
                            onChange={e => setFormData({...formData, avatar: e.target.value})} 
                            placeholder="https://..."
                            className="w-full px-6 py-3 border border-transparent rounded-xl font-bold text-[11px] outline-none transition-all" 
                            style={{ backgroundColor: theme.SURFACE, color: theme.TEXT_MUTED }}
                            onFocus={(e) => e.target.style.borderColor = theme.PRIMARY}
                            onBlur={(e) => e.target.style.borderColor = 'transparent'}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-8 flex flex-col sm:flex-row gap-4">
                     <button 
                      onClick={handleSave} 
                      disabled={isUploading}
                      className="flex-1 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl transition-all disabled:opacity-50 active:scale-95"
                      style={{ 
                        backgroundColor: theme.PRIMARY, 
                        color: '#FFFFFF',
                        boxShadow: `0 10px 15px -3px ${theme.PRIMARY}4D`
                      }}
                     >
                        {isDraft ? 'Tạo Nhân Cách' : 'Lưu Thay Đổi'}
                     </button>
                     <button 
                      onClick={handleBack} 
                      className="px-10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest transition-all hover:opacity-80"
                      style={{ backgroundColor: theme.SURFACE, color: theme.TEXT_MUTED }}
                     >
                        Hủy bỏ
                     </button>
                  </div>
               </div>
            </div>
          )}

        </div>
      </div>
      
      {/* Universal Confirm Modal */}
      <ConfirmModal 
        isOpen={confirmModal.isOpen} 
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })} 
        onConfirm={confirmModal.type === 'delete' ? handleDelete : confirmDiscard}
        title={confirmModal.type === 'delete' ? "Xóa nhân cách?" : "Hủy bỏ thay đổi?"}
        message={
          confirmModal.type === 'delete' 
          ? `Hành động này sẽ xóa vĩnh viễn hồ sơ "${viewingProfile.display_name}". Mọi dữ liệu liên quan sẽ biến mất.`
          : isDraft 
            ? "Bạn đang tạo một nhân cách mới. Nếu hủy bỏ, mọi thông tin đã soạn thảo sẽ bị mất."
            : "Mọi thay đổi chưa lưu sẽ bị hủy bỏ. Bạn có chắc chắn muốn thoát?"
        }
        confirmLabel={confirmModal.type === 'delete' ? "Xác nhận xóa" : "Xác nhận hủy"}
        type={confirmModal.type === 'delete' ? 'danger' : 'info'}
        theme={theme}
      />
    </div>
  );
};

export default UserProfileModule;
