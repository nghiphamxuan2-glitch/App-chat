
import React, { useState, useEffect } from 'react';
import { CharacterProfile, Theme, Relationship, CardTier } from '../types';
import { resolveCardTier } from '../constants';
import { generateCharacterProfile } from '../geminiService';
import AvatarEditorModal from './AvatarEditorModal';

interface CharacterEditorProps {
  character?: CharacterProfile;
  onSave: (char: CharacterProfile) => void;
  onCancel: () => void;
  theme: Theme;
}

const GALLERY_AVATARS = [
  'https://picsum.photos/seed/avatar1/400/400',
  'https://picsum.photos/seed/avatar2/400/400',
  'https://picsum.photos/seed/avatar3/400/400',
  'https://picsum.photos/seed/avatar4/400/400',
  'https://picsum.photos/seed/avatar5/400/400',
  'https://picsum.photos/seed/avatar6/400/400',
  'https://picsum.photos/seed/avatar7/400/400',
  'https://picsum.photos/seed/avatar8/400/400',
];

const CharacterEditor: React.FC<CharacterEditorProps> = ({ character, onSave, onCancel, theme }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showExtended, setShowExtended] = useState(false);
  const [editingAvatar, setEditingAvatar] = useState<string | null>(null);
  const [tagsInput, setTagsInput] = useState(character?.tags?.join(', ') || '');
  const [funFactsInput, setFunFactsInput] = useState(character?.fun_facts?.join(', ') || '');
  const [formData, setFormData] = useState<Partial<CharacterProfile>>(
    character || {
      id: `char-${Date.now()}`,
      visibility: 'public',
      name: '',
      full_name: '',
      title: '',
      avatar: GALLERY_AVATARS[0],
      status_message: 'Đang trực tuyến',
      quote: '',
      short_description: '',
      personality_traits: '',
      behavioral_guidelines: '',
      scenario_prompt: '',
      example_dialogues: '',
      story_greeting: 'Chào bạn, mình là nhân vật mới.',
      story_plot: 'Nhân vật này đang chờ bạn khám phá.',
      first_story_message: 'Chào bạn, mình là nhân vật mới.',
      first_chat_message: 'Chào bạn!',
      birthday: '',
      age: 18,
      gender: 'Nữ',
      height: '165cm',
      weight: '45kg',
      zodiac: '',
      mbti: '',
      orientation: '',
      occupation: '',
      pronouns: 'Cô ấy/Em',
      nationality: 'Việt Nam',
      relationship_status: 'Độc thân',
      affection: 0,
      background: '',
      education: { school: '', major: '', achievements: [] },
      relationships: [],
      likes: { food: [], hobbies: [] },
      dislikes: { food: [], habits: [] },
      secrets: [],
      fun_facts: [],
      tags: [],
      romance_stats: { passion: 50, loyalty: 50, communication: 50, jealousy: 20, patience: 50, economy: 50 },
      reputation: 50,
      inventory: [],
      story_flags: {},
      chat_settings: { multi_message: false, min_burst: 1, max_burst: 3, emoji_freq: 0.5, typing_speed_ms: 50 },
      busy_messages: [],
      display_settings: { show_level: true, show_affection: true, show_balance: true, show_desc: true, show_reputation: true },
      chat_history: [],
      phone_data: {
        bank_balance: "1.000.000",
        search_history: [],
        private_messages: [],
        notes: [],
        transactions: [],
        travel_history: [],
        music_history: []
      }
    }
  );

  const handleChange = (field: keyof CharacterProfile | string, value: any) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Logic to update bank_balance based on economy
      if (field === 'romance_stats' && value.economy !== prev.romance_stats?.economy) {
        const economy = value.economy;
        
        const balance = economy * 10000000;
        const tier = resolveCardTier(balance);
        
        newData.phone_data = {
          ...prev.phone_data!,
          bank_balance: `${balance.toLocaleString('vi-VN')} VNĐ`,
          card_tier: tier
        };
      }
      
      return newData;
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setEditingAvatar(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const addRelationship = () => {
    const newRel: Relationship = { name: '', role: '' };
    setFormData(prev => ({
      ...prev,
      relationships: [...(prev.relationships || []), newRel]
    }));
  };

  const removeRelationship = (index: number) => {
    setFormData(prev => ({
      ...prev,
      relationships: (prev.relationships || []).filter((_, i) => i !== index)
    }));
  };

  const handleRelationshipChange = (index: number, field: keyof Relationship, value: any) => {
    const newRels = [...(formData.relationships || [])];
    newRels[index] = { ...newRels[index], [field]: value };
    handleChange('relationships', newRels);
  };

  const handleAutoFill = async () => {
    setIsGenerating(true);
    try {
      const aiGenerated = await generateCharacterProfile(formData as CharacterProfile);
      const finalData = { ...formData };
      Object.entries(aiGenerated).forEach(([key, value]) => {
        const currentVal = (finalData as any)[key];
        const isValEmpty = Array.isArray(currentVal) ? currentVal.length === 0 : !currentVal;
        if (isValEmpty) {
          (finalData as any)[key] = value;
        }
      });
      setFormData(finalData);
      if (finalData.tags) setTagsInput(finalData.tags.join(', '));
      if (finalData.fun_facts) setFunFactsInput(finalData.fun_facts.join(', '));
    } catch (err) {
      console.error("Auto-fill failed", err);
    }
    setIsGenerating(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalData = { ...formData };
    if (finalData.busy_messages) {
      finalData.busy_messages = finalData.busy_messages.filter(m => m.trim() !== '');
    }
    onSave(finalData as CharacterProfile);
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div 
        className="w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-[2.5rem] border shadow-2xl flex flex-col animate-scaleIn"
        style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}
      >
        <header className="p-6 border-b flex justify-between items-center shrink-0" style={{ borderColor: theme.BORDER }}>
          <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.PRIMARY }}>
            {character ? 'Chỉnh sửa nhân vật' : 'Tạo nhân vật mới'}
          </h2>
          <button onClick={onCancel} className="w-10 h-10 rounded-full flex items-center justify-center transition-all hover:bg-black/5 dark:hover:bg-white/5" style={{ color: theme.TEXT }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 overflow-hidden flex flex-col">
          {editingAvatar && (
            <AvatarEditorModal
              image={editingAvatar}
              onSave={(croppedImage) => {
                handleChange('avatar', croppedImage);
                setEditingAvatar(null);
              }}
              onCancel={() => setEditingAvatar(null)}
              theme={theme}
            />
          )}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-8">
            {/* Avatar & Name */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="shrink-0 w-full md:w-48 space-y-4">
                <div className="relative group mx-auto md:mx-0">
                  <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 shadow-xl overflow-hidden group-hover:scale-105 transition-transform" style={{ borderColor: theme.PRIMARY }}>
                    <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  </div>
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                      <circle cx="12" cy="13" r="4"></circle>
                    </svg>
                  </label>
                </div>

                <div className="flex justify-center md:justify-start">
                  <label className="w-full py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest cursor-pointer transition-all hover:shadow-lg active:scale-95 flex items-center justify-center gap-3 shadow-md" style={{ backgroundColor: theme.PRIMARY, color: '#fff' }}>
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                      <polyline points="17 8 12 3 7 8"></polyline>
                      <line x1="12" y1="3" x2="12" y2="15"></line>
                    </svg>
                    Tải ảnh lên từ máy
                  </label>
                </div>
                
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block" style={{ color: theme.TEXT }}>Kho ảnh có sẵn</label>
                  <div className="grid grid-cols-4 gap-2">
                    {GALLERY_AVATARS.map((url, i) => (
                      <button 
                        key={i}
                        type="button"
                        onClick={() => handleChange('avatar', url)}
                        className={`w-full aspect-square rounded-lg overflow-hidden border-2 transition-all hover:scale-110 ${formData.avatar === url ? 'border-primary' : 'border-transparent'}`}
                        style={{ borderColor: formData.avatar === url ? theme.PRIMARY : 'transparent' }}
                      >
                        <img src={url} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-1" style={{ color: theme.TEXT }}>Hoặc dán URL ảnh</label>
                  <input 
                    type="text" 
                    value={formData.avatar?.startsWith('data:') ? 'Ảnh đã tải lên' : formData.avatar} 
                    onChange={(e) => handleChange('avatar', e.target.value)}
                    className="w-full p-2 text-[10px] rounded-xl border bg-transparent outline-none focus:ring-2"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div className="flex-1 w-full space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Hiển thị</label>
                    <select
                      value={formData.visibility || 'public'}
                      onChange={(e) => handleChange('visibility', e.target.value)}
                      className="w-full p-3 rounded-2xl border bg-transparent font-bold outline-none focus:ring-2"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                    >
                      <option value="public">Công khai (Mọi người đều thấy)</option>
                      <option value="unlisted">Không công khai (Chỉ người có link)</option>
                      <option value="private">Riêng tư (Chỉ mình tôi)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Tên gọi (Max 20)</label>
                    <input 
                      type="text" 
                      maxLength={20}
                      value={formData.name} 
                      onChange={(e) => handleChange('name', e.target.value)}
                      className="w-full p-3 rounded-2xl border bg-transparent font-bold outline-none focus:ring-2"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                      placeholder="Ví dụ: Aetheria"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Họ và Tên đầy đủ</label>
                    <input 
                      type="text" 
                      value={formData.full_name} 
                      onChange={(e) => handleChange('full_name', e.target.value)}
                      className="w-full p-3 rounded-2xl border bg-transparent font-bold outline-none focus:ring-2"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                      placeholder="Ví dụ: Aetheria AI"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Tiêu đề (Danh xưng)</label>
                    <input 
                      type="text" 
                      value={formData.title || ''} 
                      onChange={(e) => handleChange('title', e.target.value)}
                      className="w-full p-3 rounded-2xl border bg-transparent font-bold outline-none focus:ring-2"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                      placeholder="Ví dụ: Nữ thần trí tuệ"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Hồ sơ nhân vật (Mô tả ngắn)</label>
                  <textarea 
                    value={formData.short_description} 
                    onChange={(e) => handleChange('short_description', e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') e.stopPropagation(); }}
                    className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[80px]"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                    placeholder="Mô tả ngắn gọn về nhân vật..."
                  />
                </div>
              </div>
            </div>

            {/* Prompt & Backstory */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Lời chào (Story Mode)</label>
                <textarea 
                  value={formData.story_greeting} 
                  onChange={(e) => handleChange('story_greeting', e.target.value)}
                  className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[80px]"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                  placeholder="Lời chào đầu tiên khi vào Story Mode..."
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Tóm tắt cốt truyện (Story Mode)</label>
                <textarea 
                  value={formData.story_plot} 
                  onChange={(e) => handleChange('story_plot', e.target.value)}
                  className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[80px]"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                  placeholder="Bối cảnh hoặc cốt truyện khởi đầu..."
                />
              </div>
              <div className="md:col-span-2">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Tin nhắn mở đầu (JSON StoryPart[])</label>
                <textarea 
                  value={formData.first_story_message} 
                  onChange={(e) => handleChange('first_story_message', e.target.value)}
                  className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[80px] font-mono text-xs"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                  placeholder='[{"type":"narration","content":"..."},{"type":"dialogue","content":"..."}]'
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Prompt (Hướng dẫn hành vi)</label>
                <textarea 
                  value={formData.scenario_prompt} 
                  onChange={(e) => handleChange('scenario_prompt', e.target.value)}
                  className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[150px]"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                  placeholder="Hướng dẫn AI cách nhập vai nhân vật này..."
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Tin nhắn báo bận (Khi hết lượt API)</label>
                <textarea 
                  value={formData.busy_messages?.join('\n') || ''} 
                  onChange={(e) => handleChange('busy_messages', e.target.value.split('\n'))}
                  className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[100px]"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                  placeholder="Mỗi dòng là một tin nhắn. Ví dụ:&#10;Tớ đang bận họp rồi, lát nữa nói chuyện nhé!&#10;Xin lỗi nha, tớ đang đi công tác rồi."
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block mb-2" style={{ color: theme.TEXT }}>Cốt truyện nhân vật</label>
                <textarea 
                  value={formData.background} 
                  onChange={(e) => handleChange('background', e.target.value)}
                  className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none focus:ring-2 min-h-[150px]"
                  style={{ borderColor: theme.BORDER, color: theme.TEXT, '--tw-ring-color': theme.PRIMARY } as any}
                  placeholder="Quá khứ, hoàn cảnh của nhân vật..."
                />
              </div>
            </div>

            {/* Biological Profile & Display Info */}
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block" style={{ color: theme.TEXT }}>Thông tin cơ bản</label>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Tuổi</label>
                  <input 
                    type="number" 
                    value={isNaN(formData.age as number) ? '' : formData.age} 
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      handleChange('age', isNaN(val) ? 0 : val);
                    }}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Ngày sinh</label>
                  <input 
                    type="text" 
                    value={formData.birthday} 
                    onChange={(e) => handleChange('birthday', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="01/01"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Giới tính</label>
                  <input 
                    type="text" 
                    value={formData.gender} 
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="Nữ / Nam"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Đại từ</label>
                  <input 
                    type="text" 
                    value={formData.pronouns} 
                    onChange={(e) => handleChange('pronouns', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="Cô ấy/Em"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Chiều cao</label>
                  <input 
                    type="text" 
                    value={formData.height} 
                    onChange={(e) => handleChange('height', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="165cm"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Cân nặng</label>
                  <input 
                    type="text" 
                    value={formData.weight} 
                    onChange={(e) => handleChange('weight', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="45kg"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Nghề nghiệp</label>
                  <input 
                    type="text" 
                    value={formData.occupation} 
                    onChange={(e) => handleChange('occupation', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="Sinh viên"
                  />
                </div>
                <div>
                  <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Quốc tịch</label>
                  <input 
                    type="text" 
                    value={formData.nationality} 
                    onChange={(e) => handleChange('nationality', e.target.value)}
                    className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                    style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    placeholder="Việt Nam"
                  />
                </div>
              </div>
            </div>

            {/* Extended Settings Toggle */}
            <div className="pt-6 border-t" style={{ borderColor: theme.BORDER }}>
              <button 
                type="button"
                onClick={() => setShowExtended(!showExtended)}
                className="flex items-center gap-2 text-[12px] font-black uppercase tracking-[0.2em]"
                style={{ color: theme.PRIMARY }}
              >
                <svg 
                  width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" 
                  className={`transition-transform duration-300 ${showExtended ? 'rotate-180' : ''}`}
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
                Cài đặt mở rộng (MBTI, Cung hoàng đạo, v.v.)
              </button>
            </div>

            {showExtended && (
              <div className="space-y-8 animate-fadeIn">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Cung hoàng đạo</label>
                    <input 
                      type="text" 
                      value={formData.zodiac} 
                      onChange={(e) => handleChange('zodiac', e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>MBTI</label>
                    <input 
                      type="text" 
                      value={formData.mbti} 
                      onChange={(e) => handleChange('mbti', e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Xu hướng</label>
                    <input 
                      type="text" 
                      value={formData.orientation} 
                      onChange={(e) => handleChange('orientation', e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Mối quan hệ</label>
                    <input 
                      type="text" 
                      value={formData.relationship_status} 
                      onChange={(e) => handleChange('relationship_status', e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Danh tiếng</label>
                    <input 
                      type="number" 
                      value={isNaN(formData.reputation as number) ? '' : formData.reputation} 
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        handleChange('reputation', isNaN(val) ? 0 : val);
                      }}
                      className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div className="col-span-3">
                    <label className="text-[9px] font-bold uppercase opacity-40 block mb-1" style={{ color: theme.TEXT }}>Tính cách (Cách nhau bằng dấu phẩy)</label>
                    <input 
                      type="text" 
                      value={formData.personality_traits} 
                      onChange={(e) => handleChange('personality_traits', e.target.value)}
                      className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                      placeholder="Vui vẻ, Hòa đồng, Thông minh"
                    />
                  </div>
                </div>

                {/* Romance Stats */}
                <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block" style={{ color: theme.TEXT }}>Biểu đồ tính cách (Romance Stats)</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {['passion', 'loyalty', 'communication', 'jealousy', 'patience', 'economy'].map((key) => {
                      const value = (formData.romance_stats as any)?.[key] || 0;
                      return (
                      <div key={key} className="flex flex-col gap-1">
                        <div className="flex justify-between">
                          <label className="text-[9px] font-bold uppercase opacity-40" style={{ color: theme.TEXT }}>{key}</label>
                          <span className="text-[9px] font-bold" style={{ color: theme.PRIMARY }}>
                            {value < 25 ? 'Thấp' : value < 50 ? 'Trung bình' : value < 75 ? 'Khá' : 'Cao'} ({value})
                          </span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={value}
                          onChange={(e) => handleChange('romance_stats', { ...formData.romance_stats, [key]: parseInt(e.target.value) || 0 })}
                          className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                          style={{ backgroundColor: theme.BORDER }}
                        />
                      </div>
                    )})}
                  </div>
                </div>

                {/* Education & Fun Facts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block" style={{ color: theme.TEXT }}>Học vấn</label>
                    <input 
                      value={formData.education?.school || ''}
                      onChange={e => handleChange('education', { ...formData.education, school: e.target.value })}
                      placeholder="Trường học"
                      className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                    <input 
                      value={formData.education?.major || ''}
                      onChange={e => handleChange('education', { ...formData.education, major: e.target.value })}
                      placeholder="Chuyên ngành"
                      className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block" style={{ color: theme.TEXT }}>Tags (Cách nhau bằng dấu phẩy)</label>
                    <input 
                      type="text"
                      value={tagsInput}
                      onChange={e => {
                        setTagsInput(e.target.value);
                        handleChange('tags', e.target.value.split(',').map(t => t.trim()).filter(Boolean));
                      }}
                      placeholder="Tsundere, Học sinh, Phép thuật..."
                      className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50 block" style={{ color: theme.TEXT }}>Sự thật thú vị (Cách nhau bằng dấu phẩy)</label>
                    <textarea 
                      value={funFactsInput}
                      onChange={e => {
                        setFunFactsInput(e.target.value);
                        handleChange('fun_facts', e.target.value.split(',').map(t => t.trim()).filter(Boolean));
                      }}
                      placeholder="Sự thật 1, Sự thật 2..."
                      className="w-full p-3 rounded-2xl border bg-transparent text-base outline-none min-h-[100px]"
                      style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Relationship Map */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black uppercase tracking-widest opacity-50" style={{ color: theme.TEXT }}>Sơ đồ quan hệ (NPC)</label>
                <button 
                  type="button"
                  onClick={addRelationship}
                  className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all"
                  style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}
                >
                  + Thêm quan hệ
                </button>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(formData.relationships || []).map((rel, idx) => (
                  <div key={idx} className="p-4 rounded-3xl border relative group" style={{ borderColor: theme.BORDER, backgroundColor: `${theme.TEXT}03` }}>
                    <button 
                      type="button"
                      onClick={() => removeRelationship(idx)}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                    >
                      ×
                    </button>
                    <div className="space-y-3">
                      <input 
                        type="text" 
                        placeholder="Tên NPC"
                        value={rel.name}
                        onChange={(e) => handleRelationshipChange(idx, 'name', e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none font-bold"
                        style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                      />
                      <input 
                        type="text" 
                        placeholder="Mối quan hệ (vd: Bạn thân)"
                        value={rel.role}
                        onChange={(e) => handleRelationshipChange(idx, 'role', e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                        style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                      />
                      <input 
                        type="text" 
                        placeholder="Mô tả"
                        value={rel.description || ''}
                        onChange={(e) => handleRelationshipChange(idx, 'description', e.target.value)}
                        className="w-full p-2 text-xs rounded-xl border bg-transparent outline-none"
                        style={{ borderColor: theme.BORDER, color: theme.TEXT }}
                      />
                    </div>
                  </div>
                ))}
                {(formData.relationships || []).length === 0 && (
                  <div className="col-span-full py-8 text-center opacity-30 text-xs italic" style={{ color: theme.TEXT }}>
                    Chưa có quan hệ nào được thiết lập.
                  </div>
                )}
              </div>
            </div>
          </div>

          <footer className="p-6 border-t shrink-0 flex gap-4" style={{ borderColor: theme.BORDER }}>
            <button 
              type="button"
              onClick={onCancel}
              className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all border-2"
              style={{ borderColor: theme.BORDER, color: theme.TEXT }}
            >
              Hủy
            </button>
            <button 
              type="button"
              onClick={handleAutoFill}
              disabled={isGenerating}
              className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all border-2 disabled:opacity-50"
              style={{ borderColor: theme.PRIMARY, color: theme.PRIMARY }}
            >
              {isGenerating ? 'Đang tạo...' : 'Điền bằng AI'}
            </button>
            <button 
              type="submit"
              disabled={isGenerating}
              className="flex-[2] py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all shadow-lg disabled:opacity-50"
              style={{ backgroundColor: theme.PRIMARY, color: '#fff' }}
            >
              Lưu nhân vật
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default CharacterEditor;
