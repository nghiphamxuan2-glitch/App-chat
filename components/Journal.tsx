
import React from 'react';
import { CharacterProfile, Theme } from '../types';
import { COLORS } from '../constants';
import { Mascot } from './Mascot';

interface JournalProps {
  character: CharacterProfile;
  onBack: () => void;
  theme: Theme;
}

const Journal: React.FC<JournalProps> = ({ character, onBack, theme }) => {
  const milestones = [
    { title: "Gặp gỡ lần đầu", desc: "Cuộc gặp gỡ tình cờ đã thay đổi tất cả.", date: "Đã mở khóa", icon: "✨" },
    { title: "Hẹn hò đầu tiên", desc: "Những rung động khó quên tại Aetheria.", date: character.affection > 100 ? "Đã mở khóa" : "???", icon: "💝", locked: character.affection <= 100 },
    { title: "Bí mật được hé lộ", desc: "Lớp vỏ bọc bắt đầu tan vỡ.", date: character.affection > 200 ? "Đã mở khóa" : "???", icon: "🗝️", locked: character.affection <= 200 },
  ];

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 w-full px-6 flex items-center justify-between border-b backdrop-blur-md z-20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem', backgroundColor: `${theme.BACKGROUND}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>Nhật ký</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 overflow-hidden" style={{ borderColor: theme.BORDER }}>
            <img src={character.avatar} alt="" className="w-full h-full object-cover" />
          </div>
          <span className="font-black text-xs uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>{character.name}</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-2xl mx-auto space-y-12">
          <section>
            <div className="flex items-center gap-4 mb-8">
              <h3 className="text-lg font-black uppercase tracking-tighter" style={{ color: theme.TEXT }}>Hành trình kỷ niệm</h3>
              <div className="h-px flex-1" style={{ backgroundColor: theme.BORDER }}></div>
            </div>
            <div className="space-y-6">
              {milestones.map((m, i) => (
                <div key={i} className={`relative flex gap-6 p-6 rounded-[2.5rem] border transition-all ${m.locked ? 'opacity-50' : 'shadow-sm'}`} style={{ backgroundColor: m.locked ? theme.SURFACE : theme.CARD_BG, borderColor: theme.BORDER }}>
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner ${m.locked ? 'grayscale' : ''}`} style={{ backgroundColor: m.locked ? theme.BACKGROUND : `${theme.PRIMARY}1A` }}>
                    {m.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-black" style={{ color: theme.TEXT }}>{m.title}</h4>
                      <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>{m.date}</span>
                    </div>
                    <p className="text-xs font-bold" style={{ color: theme.TEXT_MUTED }}>{m.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-4 mb-8">
              <h3 className="text-lg font-black uppercase tracking-tighter" style={{ color: theme.TEXT }}>Túi đồ hiện tại</h3>
              <div className="h-px flex-1" style={{ backgroundColor: theme.BORDER }}></div>
            </div>
            {(character.inventory || []).length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                {(character.inventory || []).map((item, i) => (
                  <div key={i} className="aspect-square rounded-[1.5rem] border flex flex-col items-center justify-center p-3 text-center group" style={{ backgroundColor: `${theme.PRIMARY}0D`, borderColor: `${theme.PRIMARY}33` }}>
                    <span className="text-2xl mb-1 group-hover:scale-125 transition-transform">🎁</span>
                    <span className="text-[8px] font-black uppercase tracking-tighter truncate w-full" style={{ color: theme.TEXT_MUTED }}>{item}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-12 rounded-[2.5rem] border border-dashed flex flex-col items-center justify-center" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
                <Mascot size={60} mood="thinking" />
                <p className="mt-4 font-black text-[10px] uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>Túi đồ trống không</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default Journal;
