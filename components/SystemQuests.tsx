import React, { useState, useEffect } from 'react';
import { Theme, CharacterProfile, ChatSession } from '../types';
import { usePetData } from '../hooks/usePetData';
import { Mascot } from './Mascot';

interface SystemQuestsProps {
  activeCharacter: CharacterProfile;
  sessions: ChatSession[];
  balance: number;
  onUpdateBalance: (amount: number) => void;
  onUpdateInventory: (inventory: string[]) => void;
  onBack: () => void;
  theme: Theme;
}

interface Quest {
  id: string;
  title: string;
  description: string;
  reward: number;
  target: number;
  type: 'daily' | 'dungeon' | 'achievement';
  getProgress: (char: CharacterProfile, petsCount: number, sessions: ChatSession[]) => number;
}

const QUESTS: Quest[] = [
  // Daily
  {
    id: 'q_login',
    title: 'Điểm danh',
    description: 'Đăng nhập mỗi ngày.',
    reward: 100000,
    target: 1,
    type: 'daily',
    getProgress: () => 1,
  },
  {
    id: 'q_chat_1',
    title: 'Trò chuyện',
    description: 'Chat 1 lần với nhân vật.',
    reward: 80,
    target: 5,
    type: 'daily',
    getProgress: (_, __, sessions) => {
      let count = 0;
      (sessions || []).forEach(s => {
        if (s && s.messages) {
          count += s.messages.filter(m => m.sender === 'user' || m.role === 'user').length;
        }
      });
      return count;
    },
  },
  // Dungeon
  {
    id: 'q_chat_1',
    title: 'Phó bản: Hội thoại',
    description: 'Chat 1 lần với nhân vật.',
    reward: 500,
    target: 1,
    type: 'dungeon',
    getProgress: (_, __, sessions) => {
      let count = 0;
      (sessions || []).forEach(s => {
        if (s && s.messages) {
          count += s.messages.filter(m => m.sender === 'user' || m.role === 'user').length;
        }
      });
      return count;
    },
  },
  {
    id: 'q_affection_100',
    title: 'Phó bản: Hảo cảm',
    description: 'Đạt 100 điểm hảo cảm.',
    reward: 600,
    target: 100,
    type: 'dungeon',
    getProgress: (char) => char.affection,
  },
  // Achievement
  {
    id: 'q_affection_400',
    title: 'Tri kỷ',
    description: 'Đạt 400 điểm hảo cảm.',
    reward: 2000,
    target: 400,
    type: 'achievement',
    getProgress: (char) => char.affection,
  },
  {
    id: 'q_inventory_10',
    title: 'Nhà sưu tầm',
    description: 'Sở hữu 10 vật phẩm.',
    reward: 1000,
    target: 10,
    type: 'achievement',
    getProgress: (char) => char.inventory ? char.inventory.length : 0,
  }
];

const SystemQuests: React.FC<SystemQuestsProps> = ({ activeCharacter, sessions, balance, onUpdateBalance, onUpdateInventory, onBack, theme }) => {
  const { pets } = usePetData(activeCharacter.id);
  const [claimedQuests, setClaimedQuests] = useState<Record<string, number>>({}); // questId -> timestamp
  const [showNotification, setShowNotification] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(`aetheria_quests_${activeCharacter.id}`);
    if (stored) {
      try {
        setClaimedQuests(JSON.parse(stored));
      } catch (e) {}
    }
  }, [activeCharacter.id]);

  const saveClaimed = (newClaimed: Record<string, number>) => {
    setClaimedQuests(newClaimed);
    localStorage.setItem(`aetheria_quests_${activeCharacter.id}`, JSON.stringify(newClaimed));
  };

  const handleClaim = (quest: Quest) => {
    const progress = quest.getProgress(activeCharacter, pets?.length || 0, sessions || []);
    if (progress >= quest.target) {
      // Check if already claimed today for daily, or ever for achievement
      const lastClaimed = claimedQuests[quest.id] || 0;
      const now = Date.now();
      
      let canClaim = false;
      if (quest.type === 'daily') {
        const lastDate = new Date(lastClaimed).toDateString();
        const today = new Date(now).toDateString();
        if (lastDate !== today) canClaim = true;
      } else {
        if (lastClaimed === 0) canClaim = true;
      }

      if (canClaim) {
        onUpdateBalance(quest.reward);
        saveClaimed({ ...claimedQuests, [quest.id]: now });
        
        let notificationMsg = `Ký chủ nhận thành công ${quest.reward} 🍫 từ nhiệm vụ: ${quest.title}`;
        
        // Fragment drop chance for dungeon quests
        if (quest.type === 'dungeon' && Math.random() < 0.3) { // 30% chance
          const fragments = ['Mảnh Nhẫn Kim Cương Đen', 'Mảnh Phượng Hoàng Băng', 'Mảnh Rồng Lửa Nhỏ'];
          const randomFragment = fragments[Math.floor(Math.random() * fragments.length)];
          onUpdateInventory([...(activeCharacter.inventory || []), randomFragment]);
          notificationMsg += `\n🎁 Đặc biệt: Nhận được 1x ${randomFragment}!`;
        }

        setShowNotification(notificationMsg);
        setTimeout(() => setShowNotification(null), 3000);
      }
    }
  };

  const isClaimed = (quest: Quest) => {
    const lastClaimed = claimedQuests[quest.id] || 0;
    if (lastClaimed === 0) return false;
    
    if (quest.type === 'daily') {
      const lastDate = new Date(lastClaimed).toDateString();
      const today = new Date().toDateString();
      return lastDate === today;
    }
    return true;
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn relative" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 w-full px-6 flex items-center justify-between border-b backdrop-blur-md z-20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem', backgroundColor: `${theme.BACKGROUND}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>Hệ thống</h2>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: `${theme.PRIMARY}33` }}>
          <span className="text-lg">🍫</span>
          <span className="font-black" style={{ color: theme.PRIMARY }}>{balance}</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar flex flex-col items-center pb-20">
        {/* System Host Avatar / Mascot */}
        <div className="w-full max-w-md flex flex-col items-center mb-8 animate-bounce-slow">
          <div className="w-24 h-24 rounded-full flex items-center justify-center shadow-lg mb-4 overflow-hidden" style={{ backgroundColor: theme.PRIMARY, border: `4px solid ${theme.SURFACE}` }}>
            <Mascot size={80} theme={theme} />
          </div>
          <h3 className="text-xl font-black uppercase tracking-widest" style={{ color: theme.TEXT }}>Hệ thống Aetheria</h3>
          <p className="text-sm opacity-70 text-center mt-2" style={{ color: theme.TEXT }}>Ký chủ hãy hoàn thành các chỉ tiêu để nhận thêm Sô-cô-la 🍫</p>
        </div>

        {showNotification && (
          <div className="w-full max-w-md p-4 mb-6 rounded-2xl border text-sm font-bold shadow-md animate-fadeIn flex items-center gap-3" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: theme.PRIMARY, color: theme.TEXT }}>
            <span className="text-2xl">🎉</span>
            {showNotification}
          </div>
        )}

        <div className="w-full max-w-md flex flex-col gap-6">
          {(['daily', 'dungeon', 'achievement'] as const).map(type => {
            const typeQuests = QUESTS.filter(q => q.type === type);
            if (typeQuests.length === 0) return null;

            const title = type === 'daily' ? 'Nhiệm vụ hàng ngày' : (type === 'dungeon' ? 'Phó bản' : 'Thành tựu');

            return (
              <div key={type} className="w-full">
                <h3 className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: theme.PRIMARY }}>{title}</h3>
                <div className="grid grid-cols-2 gap-3">
                  {typeQuests.map(quest => {
                    const progress = Math.min(quest.getProgress(activeCharacter, pets?.length || 0, sessions || []), quest.target);
                    const claimed = isClaimed(quest);
                    const canClaim = progress >= quest.target && !claimed;

                    return (
                      <div key={quest.id} className="p-3 rounded-2xl border flex flex-col gap-2 transition-all" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                        <div className="flex justify-between items-start">
                          <h4 className="font-black text-xs uppercase" style={{ color: theme.TEXT }}>{quest.title}</h4>
                          <span className="font-black text-xs" style={{ color: theme.PRIMARY }}>+{quest.reward}🍫</span>
                        </div>
                        <p className="text-[10px] opacity-70 leading-tight" style={{ color: theme.TEXT }}>{quest.description}</p>
                        
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: theme.BACKGROUND }}>
                            <div className="h-full transition-all duration-500" style={{ width: `${(progress / quest.target) * 100}%`, backgroundColor: theme.PRIMARY }}></div>
                          </div>
                          <span className="text-[9px] font-bold opacity-70" style={{ color: theme.TEXT }}>{progress}/{quest.target}</span>
                        </div>

                        <button 
                          onClick={() => handleClaim(quest)}
                          disabled={!canClaim}
                          className="w-full py-1.5 rounded-lg font-black uppercase tracking-widest text-[9px] transition-all disabled:opacity-50"
                          style={{ 
                            backgroundColor: claimed ? theme.BACKGROUND : (canClaim ? theme.PRIMARY : theme.BACKGROUND), 
                            color: claimed ? theme.TEXT_MUTED : (canClaim ? '#fff' : theme.TEXT_MUTED),
                            border: `1px solid ${claimed ? theme.BORDER : (canClaim ? theme.PRIMARY : theme.BORDER)}`
                          }}
                        >
                          {claimed ? 'Đã nhận' : (canClaim ? 'Nhận' : 'Chưa xong')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SystemQuests;
