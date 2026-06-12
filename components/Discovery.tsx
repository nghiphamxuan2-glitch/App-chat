import React, { useState, useEffect } from 'react';
import { CharacterProfile } from '../types';
import { ArrowLeft, Trophy, Users, MessageCircle, Clock, Crown } from 'lucide-react';

interface DiscoveryProps {
  characters: CharacterProfile[];
  onBack: () => void;
  theme: any;
}

const GENRES = ['Tất cả', 'Fantasy', 'Sci-Fi', 'Romance', 'Slice of Life', 'Mystery'];

const Discovery: React.FC<DiscoveryProps> = ({ characters, onBack, theme }) => {
  const [activeTab, setActiveTab] = useState<'recommend' | 'genre' | 'leaderboard'>('recommend');
  const [selectedGenre, setSelectedGenre] = useState('Tất cả');
  const [leaderboardType, setLeaderboardType] = useState<'followers' | 'messages' | 'creators'>('followers');
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly'>('weekly');

  const publicCharacters = characters.filter(c => !c.visibility || c.visibility === 'public');

  const filteredByGenre = selectedGenre === 'Tất cả' 
    ? publicCharacters 
    : publicCharacters.filter(c => c.tags?.includes(selectedGenre));

  const getLeaderboard = () => {
    return [...publicCharacters].sort((a, b) => {
      const valA = leaderboardType === 'followers' ? (a.followers || 0) : (a.messages || 0);
      const valB = leaderboardType === 'followers' ? (b.followers || 0) : (b.messages || 0);
      return valB - valA;
    }).slice(0, 10);
  };

  return (
    <div className="flex flex-col h-full animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      <div className="flex items-center p-4 border-b" style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER }}>
        <button 
          onClick={onBack}
          className="w-10 h-10 rounded-full flex items-center justify-center transition-colors border"
          style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.TEXT }}
        >
          <ArrowLeft size={16} />
        </button>
      </div>

      <div className="flex p-4 gap-2 border-b overflow-x-auto" style={{ borderColor: theme.BORDER }}>
        {(['recommend', 'genre', 'leaderboard'] as const).map(tab => (
            <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeTab === tab ? 'text-white shadow-lg' : 'hover:bg-white/20'}`}
            style={{ 
              backgroundColor: activeTab === tab ? theme.PRIMARY : `${theme.SURFACE}CC`, 
              color: activeTab === tab ? '#FFFFFF' : '#A0A0A0',
              boxShadow: activeTab === tab ? `0 4px 6px -1px ${theme.PRIMARY}33` : 'none'
            }}
          >
            {tab === 'recommend' ? 'Đề xuất' : tab === 'genre' ? 'Thể loại' : 'Bảng xếp hạng'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
        {activeTab === 'recommend' && (
          <div className="grid grid-cols-2 gap-3 p-2">
             {publicCharacters.map(char => (
               <div key={char.id} className="p-3 rounded-3xl border shadow-sm flex flex-col gap-2 transition-transform hover:scale-[1.02]" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                  <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-inner border" style={{ borderColor: theme.BORDER }}>
                    <img src={char.avatar || undefined} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-black text-xs truncate" style={{ color: theme.TEXT }}>{char.name}</h4>
                    <p className="text-[9px] line-clamp-2" style={{ color: theme.TEXT_MUTED }}>{char.story_greeting || char.background || '...'}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {char.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="text-[8px] px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}>{tag}</span>
                      ))}
                    </div>
                  </div>
               </div>
             ))}
          </div>
        )}

        {activeTab === 'genre' && (
          <div className="space-y-6">
            <div className="flex gap-2 overflow-x-auto pb-0 scrollbar-hide">
              {GENRES.map(genre => (
                <button 
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase whitespace-nowrap ${selectedGenre === genre ? 'text-white' : ''}`}
                  style={{ backgroundColor: selectedGenre === genre ? theme.PRIMARY : theme.SURFACE, color: selectedGenre === genre ? '#FFFFFF' : theme.TEXT }}
                >
                  {genre}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 p-2">
              {filteredByGenre.map(char => (
                <div key={char.id} className="p-3 rounded-3xl border shadow-sm flex flex-col gap-2 transition-transform hover:scale-[1.02]" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                  <div className="w-full aspect-square rounded-2xl overflow-hidden shadow-inner border" style={{ borderColor: theme.BORDER }}>
                    <img src={char.avatar || undefined} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-black text-xs truncate" style={{ color: theme.TEXT }}>{char.name}</h4>
                    <p className="text-[9px] line-clamp-2" style={{ color: theme.TEXT_MUTED }}>{char.story_greeting || char.background || '...'}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {char.tags?.slice(0, 2).map(tag => (
                        <span key={tag} className="text-[8px] px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'leaderboard' && (
          <div className="space-y-6 max-w-lg mx-auto">
            <div className="flex gap-2 justify-center p-1 rounded-full border" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
        <button onClick={() => setLeaderboardType('followers')} className={`flex-1 px-4 py-1 rounded-full text-[9px] font-black uppercase flex items-center justify-center gap-1.5 ${leaderboardType === 'followers' ? 'text-white shadow-lg' : ''}`} style={{ backgroundColor: leaderboardType === 'followers' ? theme.PRIMARY : 'transparent', color: leaderboardType === 'followers' ? '#FFFFFF' : theme.TEXT }}><Users size={12}/> Người theo dõi</button>
               <button onClick={() => setLeaderboardType('messages')} className={`flex-1 px-4 py-1 rounded-full text-[9px] font-black uppercase flex items-center justify-center gap-1.5 ${leaderboardType === 'messages' ? 'text-white shadow-lg' : ''}`} style={{ backgroundColor: leaderboardType === 'messages' ? theme.PRIMARY : 'transparent', color: leaderboardType === 'messages' ? '#FFFFFF' : theme.TEXT }}><MessageCircle size={12}/> Lượt tương tác</button>
               <button onClick={() => setLeaderboardType('creators')} className={`flex-1 px-4 py-1 rounded-full text-[9px] font-black uppercase flex items-center justify-center gap-1.5 ${leaderboardType === 'creators' ? 'text-white shadow-lg' : ''}`} style={{ backgroundColor: leaderboardType === 'creators' ? theme.PRIMARY : 'transparent', color: leaderboardType === 'creators' ? '#FFFFFF' : theme.TEXT }}><Users size={12}/> Nhà sáng tạo</button>
            </div>
            <div className="flex gap-2 justify-center">
               <button onClick={() => setTimeframe('weekly')} className={`px-3 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 ${timeframe === 'weekly' ? 'opacity-100' : 'opacity-50'}`} style={{ color: theme.TEXT }}><Clock size={10}/> Tuần</button>
               <button onClick={() => setTimeframe('monthly')} className={`px-3 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 ${timeframe === 'monthly' ? 'opacity-100' : 'opacity-50'}`} style={{ color: theme.TEXT }}><Clock size={10}/> Tháng</button>
            </div>
            
            <div className="space-y-3">
              {getLeaderboard().map((char, i) => (
                <div key={char.id} className="flex items-center gap-4 p-3 rounded-2xl border shadow-sm" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                  <div className={`font-black text-lg w-8 text-center ${i < 3 ? 'text-yellow-500' : ''}`} style={{ color: i < 3 ? undefined : theme.PRIMARY }}>#{i + 1}</div>
                  <div className="relative">
                    <img src={char.avatar || undefined} className="w-10 h-10 rounded-full object-cover border-2" style={{ borderColor: theme.SURFACE }} />
                    {i === 0 && (
                      <div className="absolute -top-1.5 -right-1.5 text-yellow-500">
                        <Crown size={16} fill="currentColor" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-black text-xs" style={{ color: theme.TEXT }}>{char.name}</h4>
                    <p className="text-[8px] uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>{char.occupation}</p>
                  </div>
                  <div className="text-[10px] font-black px-2 py-0.5 rounded-md flex flex-col items-end" style={{ color: theme.PRIMARY }}>
                    <span className="text-[8px] uppercase opacity-70">
                      {leaderboardType === 'followers' ? 'Người theo dõi' : leaderboardType === 'messages' ? 'Lượt tương tác' : 'Điểm sáng tạo'}
                    </span>
                    {leaderboardType === 'followers' ? (char.followers || 0).toLocaleString() : leaderboardType === 'messages' ? (char.messages || 0).toLocaleString() : (char.reputation || 0).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Discovery;
