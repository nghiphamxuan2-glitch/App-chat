
import React, { useState, useMemo } from 'react';
import { COLORS, RUMOR_HASHTAGS, RUMOR_POSTS, NPC_ARCHETYPES, ANONYMOUS_CONFESSIONS } from '../constants';
import { Mascot } from './Mascot';

interface RumorCornerProps {
  onBack: () => void;
  theme: any;
}

const BuzzBar = ({ buzz, theme }: { buzz: string; theme: any }) => {
  const getBuzzInfo = () => {
    switch (buzz) {
      case 'extreme': return { color: 'bg-purple-600', label: 'Cực xôn xao', width: 'w-full' };
      case 'rising': return { color: 'bg-pink-400', label: 'Rộ lên', width: 'w-2/3' };
      default: return { color: 'bg-blue-200', label: 'Chuyện nhỏ', width: 'w-1/3' };
    }
  };
  const info = getBuzzInfo();
  return (
    <div className="mt-3">
      <div className="flex justify-between items-center mb-1 text-[8px] font-black uppercase tracking-widest opacity-60" style={{ color: theme.TEXT }}>
        <span>Mức xôn xao</span>
        <span className={String(info.color || "").replace('bg-', 'text-')}>{info.label}</span>
      </div>
      <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: `${theme.TEXT}1A` }}>
        <div className={`h-full ${info.color} ${info.width} transition-all duration-1000`}></div>
      </div>
    </div>
  );
};

const RumorCorner: React.FC<RumorCornerProps> = ({ onBack, theme }) => {
  const [activeTab, setActiveTab] = useState<'buzz' | 'anon'>('buzz');
  const [selectedHashtag, setSelectedHashtag] = useState<string | null>(null);

  const sessionData = useMemo(() => {
    const today = new Date().toDateString();
    const lastUpdated = localStorage.getItem('rumorCornerLastUpdated');
    
    let hashtags = [];
    let confessions = [];
    try {
      const savedHashtags = localStorage.getItem('rumorCornerHashtags');
      hashtags = savedHashtags ? JSON.parse(savedHashtags) : [];
    } catch (e) {
      console.error("Failed to parse rumor hashtags", e);
    }
    try {
      const savedConfessions = localStorage.getItem('rumorCornerConfessions');
      confessions = savedConfessions ? JSON.parse(savedConfessions) : [];
    } catch (e) {
      console.error("Failed to parse rumor confessions", e);
    }

    if (!Array.isArray(hashtags)) hashtags = [];
    if (!Array.isArray(confessions)) confessions = [];

    if (lastUpdated !== today || hashtags.length === 0 || confessions.length === 0) {
      hashtags = [...RUMOR_HASHTAGS].sort(() => 0.5 - Math.random()).slice(0, 8);
      confessions = [...ANONYMOUS_CONFESSIONS].sort(() => 0.5 - Math.random());
      
      localStorage.setItem('rumorCornerLastUpdated', today);
      localStorage.setItem('rumorCornerHashtags', JSON.stringify(hashtags));
      localStorage.setItem('rumorCornerConfessions', JSON.stringify(confessions));
    }
    
    return { hashtags, confessions };
  }, []);

  const getRandomComments = (count: number) => {
    // Weighted selection logic as requested:
    // HYPE: 30%, TOXIC: 20%, MEME: 20%, ANALYST: 15%, NONSENSE: 15%
    const weights = [
      { key: 'HYPE', weight: 30 },
      { key: 'TOXIC', weight: 20 },
      { key: 'MEME', weight: 20 },
      { key: 'ANALYST', weight: 15 },
      { key: 'NONSENSE', weight: 15 }
    ];

    return Array.from({ length: count }).map(() => {
      const randomNum = Math.random() * 100;
      let cumulativeWeight = 0;
      let selectedKey = 'HYPE';

      for (const item of weights) {
        cumulativeWeight += item.weight;
        if (randomNum <= cumulativeWeight) {
          selectedKey = item.key;
          break;
        }
      }

      const arch = (NPC_ARCHETYPES as any)[selectedKey];
      return {
        name: arch.names[Math.floor(Math.random() * arch.names.length)],
        text: arch.quotes[Math.floor(Math.random() * arch.quotes.length)]
      };
    });
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      {/* Header */}
      <div className="px-8 border-b flex items-center justify-between" style={{ borderColor: theme.BORDER, backgroundColor: `${theme.SURFACE}B3`, paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem' }}>
        <div className="flex items-center gap-4">
          <button onClick={selectedHashtag ? () => setSelectedHashtag(null) : onBack} className="w-10 h-10 flex items-center justify-center transition-all rounded-full" style={{ color: theme.ACCENT, backgroundColor: `${theme.ACCENT}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>GÓC TIN ĐỒN</h2>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.PRIMARY }}>Nơi những lời thì thầm bắt đầu</p>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl hidden sm:flex items-center justify-center shadow-inner" style={{ backgroundColor: theme.SURFACE }}>
          <span className="text-2xl">🤫</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex px-8 pt-4 gap-4">
        <button 
          onClick={() => { setActiveTab('buzz'); setSelectedHashtag(null); }}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'buzz' ? 'shadow-lg' : 'hover:bg-opacity-80'}`}
          style={{ 
            backgroundColor: activeTab === 'buzz' ? theme.PRIMARY : theme.SURFACE,
            color: activeTab === 'buzz' ? 'white' : theme.TEXT_MUTED,
            boxShadow: activeTab === 'buzz' ? `0 10px 15px -3px ${theme.PRIMARY}4D` : 'none'
          }}
        >
          Đang Rì Rầm
        </button>
        <button 
          onClick={() => setActiveTab('anon')}
          className={`px-8 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${activeTab === 'anon' ? 'shadow-lg' : 'hover:bg-opacity-80'}`}
          style={{ 
            backgroundColor: activeTab === 'anon' ? theme.PRIMARY : theme.SURFACE,
            color: activeTab === 'anon' ? 'white' : theme.TEXT_MUTED,
            boxShadow: activeTab === 'anon' ? `0 10px 15px -3px ${theme.PRIMARY}4D` : 'none'
          }}
        >
          Ẩn Danh
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'buzz' ? (
            <div className="space-y-8 animate-fadeIn">
              {!selectedHashtag ? (
                <>
                  <div className="flex flex-wrap gap-2">
                    {sessionData.hashtags.map((tag, i) => (
                      <button 
                        key={i} 
                        onClick={() => setSelectedHashtag(tag)}
                        className="px-6 py-3 border rounded-2xl text-[11px] font-black hover:shadow-xl hover:scale-105 transition-all shadow-sm"
                        style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER, color: theme.PRIMARY }}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <div className="p-12 border-2 border-dashed rounded-[3rem] flex flex-col items-center justify-center text-center opacity-50" style={{ backgroundColor: `${theme.TEXT}08`, borderColor: theme.BORDER }}>
                    <Mascot size={100} mood="thinking" theme={theme} />
                    <p className="mt-4 font-bold" style={{ color: theme.TEXT_MUTED }}>Chọn một hashtag để xem chuyện gì đang xảy ra</p>
                  </div>
                </>
              ) : (
                <div className="space-y-6 animate-fadeIn">
                  <h3 className="text-3xl font-black tracking-tighter" style={{ color: theme.TEXT }}>{selectedHashtag}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {RUMOR_POSTS.map((post, i) => (
                      <div key={i} className="p-8 rounded-[2.5rem] border shadow-sm hover:shadow-md transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                        <div className="flex items-center gap-3 mb-4">
                           <div className="w-10 h-10 rounded-full flex items-center justify-center font-black" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>#</div>
                           <div className="font-black text-xs opacity-60" style={{ color: theme.TEXT }}>NPC_Reporter_{Math.floor(Math.random()*100)}</div>
                        </div>
                        <p className="font-medium leading-relaxed mb-4" style={{ color: theme.TEXT }}>{post.content}</p>
                        <BuzzBar buzz={post.buzz} theme={theme} />
                        
                        <div className="mt-6 pt-6 border-t space-y-4" style={{ borderColor: theme.BORDER }}>
                          {getRandomComments(3).map((comm, idx) => (
                            <div key={idx} className="flex gap-3 text-xs">
                               <span className="font-black shrink-0" style={{ color: theme.PRIMARY }}>{comm.name}:</span>
                               <span className="italic opacity-70" style={{ color: theme.TEXT }}>"{comm.text}"</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fadeIn">
               {sessionData.confessions.map((conf, i) => (
                 <div key={i} className="relative group p-8 rounded-[2.5rem] border shadow-sm hover:-translate-y-1 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                    <div className="absolute top-4 right-4 text-2xl opacity-10">💬</div>
                    <p className="font-bold italic leading-relaxed" style={{ color: theme.TEXT }}>"{conf}"</p>
                    <div className="mt-4 flex items-center justify-between">
                       <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: theme.ACCENT }}>Confession #{Math.floor(Math.random()*9000)+1000}</span>
                       <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `${theme.PRIMARY}4D` }}></span>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `${theme.PRIMARY}80` }}></span>
                          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: theme.PRIMARY }}></span>
                       </div>
                    </div>
                 </div>
               ))}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .animate-fadeIn { animation: fadeIn 0.5s ease-out forwards; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
};

export default RumorCorner;
