
import React from 'react';
import { CharacterProfile, Secret } from '../types';
import { COLORS, RELATIONSHIP_STAGES, getRelationshipStage } from '../constants';
import { generateCharacterProfile } from '../geminiService';
import RadarChart from './RadarChart';
import { Mascot } from './Mascot';

interface FullProfileProps {
  character: CharacterProfile;
  onBack: () => void;
  onEdit: (character: CharacterProfile) => void;
  onUpdateCharacter: (id: string, updates: Partial<CharacterProfile>) => void;
  theme: any;
}

const FullProfile: React.FC<FullProfileProps> = ({ character, onBack, onEdit, onUpdateCharacter, theme }) => {
  const currentStage = getRelationshipStage(character.affection);
  const currentStageIndex = Math.min(Math.floor(character.affection / 100), RELATIONSHIP_STAGES.length - 1);
  const [showExtended, setShowExtended] = React.useState(false);

  const ProfileCard: React.FC<{ label: string; value: string | number; color?: string }> = ({ label, value, color }) => (
    <div 
      className="p-3 rounded-xl border shadow-sm flex flex-col gap-1 hover:shadow-md transition-all duration-300 group"
      style={{ backgroundColor: `${theme.SURFACE}99`, borderColor: theme.BORDER, minHeight: '75px', width: '100%' }}
    >
      <span className="text-[8px] font-black uppercase tracking-widest truncate" style={{ color: color || theme.ACCENT }}>
        {label}
      </span>
      <span className="text-xs font-black tracking-tight leading-tight break-words" style={{ color: color || theme.TEXT }}>
        {value || "---"}
      </span>
    </div>
  );

  const Tag: React.FC<{ text: string }> = ({ text }) => (
    <span 
      className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm"
      style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.ACCENT, borderColor: `${theme.PRIMARY}40` }}
    >
      {text || "---"}
    </span>
  );

  const SecretItem: React.FC<{ secret: Secret; index: number }> = ({ secret, index }) => {
    const requiredStageIndex = secret.level - 1;
    const isLocked = currentStageIndex < requiredStageIndex;

    return (
      <div 
        className={`relative p-6 rounded-[2rem] border-2 transition-all duration-500 overflow-hidden flex items-center gap-4 ${
          isLocked ? 'opacity-60' : 'shadow-md'
        }`}
        style={{ 
          backgroundColor: isLocked ? theme.SURFACE : theme.CARD_BG, 
          borderColor: isLocked ? theme.BORDER : theme.PRIMARY,
          backgroundImage: isLocked ? 'none' : `linear-gradient(to bottom right, ${theme.PRIMARY}10, ${theme.SURFACE})`
        }}
      >
        <div 
          className="w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center text-xl shadow-sm"
          style={{ backgroundColor: theme.SURFACE, color: isLocked ? theme.TEXT_MUTED : theme.ACCENT }}
        >
          {isLocked ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
          ) : (
            '🗝️'
          )}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[8px] font-black uppercase tracking-[0.2em]" style={{ color: isLocked ? theme.TEXT_MUTED : theme.ACCENT }}>Bí mật #{index + 1}</span>
          </div>
          <div 
            className={`text-sm font-bold leading-relaxed transition-all ${isLocked ? 'blur-md select-none' : ''}`}
            style={{ color: isLocked ? theme.TEXT_MUTED : theme.TEXT }}
          >
            {isLocked ? "Bí mật chưa được hé lộ..." : secret.content}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full h-full flex flex-col overflow-y-auto custom-scrollbar animate-fadeIn relative" style={{ backgroundColor: theme.BACKGROUND }}>
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="absolute left-8 w-14 h-14 backdrop-blur-xl rounded-full flex items-center justify-center shadow-xl border hover:scale-110 active:scale-90 transition-all z-50"
        style={{ top: 'calc(env(safe-area-inset-top) + 1.5rem)', backgroundColor: `${theme.SURFACE}CC`, borderColor: theme.BORDER, color: theme.ACCENT }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M15 19l-7-7 7-7"/></svg>
      </button>

      <div className="p-8 md:p-14 space-y-16 max-w-7xl mx-auto w-full">
        {/* Basic Info Section with Avatar and Tags */}
        <section className="flex flex-col gap-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {/* Avatar Section */}
            <div className="row-span-2 flex flex-col gap-2 items-center justify-center">
              <div className="w-24 h-24 md:w-32 md:h-32 rounded-[1.5rem] border-4 shadow-xl overflow-hidden" style={{ backgroundColor: theme.SURFACE, borderColor: theme.SURFACE }}>
                <img src={character.avatar} alt={character.name} className="w-full h-full object-cover" />
              </div>
              <p className="text-xs font-black" style={{ color: theme.TEXT }}>{character.age} tuổi</p>
            </div>
            
            {/* Info Grid */}
            <ProfileCard label="Họ và tên" value={character.full_name} />
            <ProfileCard label="Ngày sinh" value={character.birthday} />
            <ProfileCard label="Đại từ" value={character.pronouns} />
            <ProfileCard label="Chiều cao" value={character.height} />
            <ProfileCard label="Cân nặng" value={character.weight} />
            <ProfileCard label="Quốc tịch" value={character.nationality} />
            <ProfileCard label="Giới tính" value={character.gender} />
            <ProfileCard label="Nghề nghiệp" value={character.occupation} />
          </div>
          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {(character.personality_traits?.split(',') || []).map((trait, i) => (
              <Tag key={i} text={trait.trim()} />
            ))}
            {character.tags?.map((tag, i) => (
              <Tag key={`tag-${i}`} text={tag} />
            ))}
          </div>
        </section>

        {/* Extended Info Toggle */}
        <section>
          <div className="flex items-center gap-6 mb-8">
            <button 
              onClick={() => setShowExtended(!showExtended)}
              className="flex items-center gap-3 text-[12px] font-black uppercase tracking-[0.5em] transition-all hover:opacity-80"
              style={{ color: theme.PRIMARY }}
            >
              <svg 
                width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" 
                className={`transition-transform duration-300 ${showExtended ? 'rotate-180' : ''}`}
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
              Thông tin mở rộng
            </button>
            <div className="h-px flex-1" style={{ backgroundColor: `${theme.PRIMARY}40` }}></div>
          </div>
          
          {showExtended && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 animate-fadeIn">
              <ProfileCard label="Cung hoàng đạo" value={character.zodiac} />
              <ProfileCard label="MBTI" value={character.mbti} />
              <ProfileCard label="Xu hướng" value={character.orientation} />
              <ProfileCard label="Mối quan hệ" value={character.relationship_status} />
              <ProfileCard label="Học vấn" value={character.education?.school || character.education?.major ? `${character.education.school} - ${character.education.major}` : ''} />
              <ProfileCard label="Thân thiết" value={currentStage} color={character.affection < 0 ? '#FF4444' : undefined} />
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
           <div className="space-y-16">
              {/* Biography Section */}
              <section>
                <div className="flex items-center gap-6 mb-8">
                   <div className="flex flex-col">
                    <h3 className="text-[12px] font-black uppercase tracking-[0.5em]" style={{ color: theme.PRIMARY }}>Tiểu sử</h3>
                    <div className="h-1 w-12 mt-1 rounded-full" style={{ backgroundColor: theme.PRIMARY }}></div>
                  </div>
                  <div className="h-px flex-1" style={{ backgroundColor: `${theme.PRIMARY}40` }}></div>
                </div>
                <div className="p-10 rounded-[3rem] border shadow-sm relative overflow-hidden" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
                   <div className="absolute top-0 right-0 w-32 h-32 rounded-full -mr-16 -mt-16 opacity-40" style={{ backgroundColor: `${theme.PRIMARY}20` }}></div>
                   <p className="font-medium leading-relaxed text-[15px] relative z-10" style={{ color: theme.TEXT }}>
                      {character.background}
                   </p>
                </div>
              </section>

              {/* Fun Facts Section */}
              <section>
                <div className="flex items-center gap-6 mb-8">
                  <div className="flex flex-col">
                    <h3 className="text-[12px] font-black uppercase tracking-[0.5em]" style={{ color: theme.PRIMARY }}>Sự thật thú vị</h3>
                    <div className="h-1 w-12 mt-1 rounded-full" style={{ backgroundColor: theme.PRIMARY }}></div>
                  </div>
                  <div className="h-px flex-1" style={{ backgroundColor: `${theme.PRIMARY}40` }}></div>
                </div>
                <div className="grid grid-cols-1 gap-4">
                  {(character.fun_facts || []).map((fact, i) => (
                    <div key={i} className="flex gap-4 items-start p-5 rounded-3xl border hover:shadow-md transition-all group" style={{ backgroundColor: `${theme.PRIMARY}10`, borderColor: theme.SURFACE }}>
                      <span className="text-xl shrink-0 group-hover:scale-125 transition-transform"></span>
                      <p className="text-sm font-bold leading-relaxed italic" style={{ color: theme.TEXT }}>"{fact}"</p>
                    </div>
                  ))}
                </div>
              </section>
           </div>

           <div className="space-y-16">
              {/* Romance Stats */}
              <section>
                <div className="flex items-center gap-6 mb-8">
                   <div className="flex flex-col">
                    <h3 className="text-[12px] font-black uppercase tracking-[0.5em]" style={{ color: theme.PRIMARY }}>Biểu đồ Tính cách</h3>
                    <div className="h-1 w-12 mt-1 rounded-full" style={{ backgroundColor: theme.PRIMARY }}></div>
                  </div>
                  <div className="h-px flex-1" style={{ backgroundColor: `${theme.PRIMARY}40` }}></div>
                </div>
                <div className="p-4 md:p-8 lg:p-10 rounded-[3.5rem] border shadow-xl flex flex-col items-center ring-1" style={{ backgroundColor: theme.SURFACE, borderColor: theme.SURFACE, ringColor: `${theme.PRIMARY}20` }}>
                  <RadarChart stats={character.romance_stats} color={theme.PRIMARY} size={400} theme={theme} />
                  <div className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-center" style={{ color: theme.PRIMARY }}>
                    Cấu trúc tâm lý nhân vật
                  </div>
                </div>
              </section>

              {/* Secrets Section */}
              <section>
                <div className="flex items-center gap-6 mb-8">
                   <div className="flex flex-col">
                    <h3 className="text-[12px] font-black uppercase tracking-[0.5em]" style={{ color: theme.PRIMARY }}>Bí mật tối thượng</h3>
                    <div className="h-1 w-12 mt-1 rounded-full" style={{ backgroundColor: theme.PRIMARY }}></div>
                  </div>
                  <div className="h-px flex-1" style={{ backgroundColor: `${theme.PRIMARY}40` }}></div>
                </div>
                <div className="grid grid-cols-1 gap-5">
                  {(character.secrets || []).map((secret, i) => (
                    <SecretItem key={i} secret={secret} index={i} />
                  ))}
                </div>
              </section>
           </div>
        </div>

        <div className="pt-16 pb-32 flex flex-col items-center gap-4">
          <button 
            onClick={onBack} 
            className="px-20 py-7 rounded-full font-black text-xs uppercase tracking-[0.4em] hover:-translate-y-1 active:scale-95 transition-all"
            style={{ backgroundColor: theme.PRIMARY, color: theme.SURFACE, boxShadow: `0 20px 50px ${theme.PRIMARY}40` }}
          >
            Quay lại trang chủ
          </button>
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>ID Nhân vật: {character.id}</p>
        </div>
      </div>
    </div>
  );
};

export default FullProfile;
