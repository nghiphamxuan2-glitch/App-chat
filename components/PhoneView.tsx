
import React, { useState, useMemo, useEffect } from 'react';
import { PhoneData, CardTier, PhonePrivateMessage, Theme, CharacterProfile } from '../types';
import { Mascot } from './Mascot';

interface PhoneViewProps {
  data: PhoneData;
  character: CharacterProfile;
  characterName: string;
  isRefreshing: boolean;
  error?: string | null;
  onRefresh: () => void;
  onClose: () => void;
  theme: Theme;
}

const SFIcons = {
  Messages: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  ),
  Bank: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2"></rect>
      <line x1="2" y1="10" x2="22" y2="10"></line>
    </svg>
  ),
  Map: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon>
      <line x1="8" y1="2" x2="8" y2="18"></line>
      <line x1="16" y1="6" x2="16" y2="22"></line>
    </svg>
  ),
  Safari: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle>
      <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
    </svg>
  ),
  Notes: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
    </svg>
  ),
  ChevronLeft: () => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
  ),
  Person: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  Pin: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  ),
  Plus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"></line>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Minus: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Music: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18V5l12-2v13"></path>
      <circle cx="6" cy="18" r="3"></circle>
      <circle cx="18" cy="16" r="3"></circle>
    </svg>
  ),
  Journal: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
    </svg>
  ),
  Intentions: () => (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"></path>
    </svg>
  )
};

const PhoneView: React.FC<PhoneViewProps> = ({ data, character, characterName, isRefreshing, error, onRefresh, onClose, theme }) => {
  const [activeTab, setActiveTab] = useState<'home' | 'bank' | 'search' | 'messages' | 'notes' | 'map' | 'messageDetail' | 'music' | 'journal' | 'intentions'>('home');
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat('vi-VN', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    }).format(now);
  }, [now]);

  const formattedTime = useMemo(() => {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(now);
  }, [now]);

  const cardInfo = useMemo(() => {
    const balanceStr = data?.bank_balance || "0";
    const balanceNum = parseInt(String(balanceStr).replace(/[^0-9]/g, '')) || 0;
    let tierName = "Thẻ regular card";
    const primaryColor = theme?.PRIMARY || "#E6A6B6";
    const accentColor = theme?.ACCENT || "#E98CA3";
    let gradient = `from-[${primaryColor.replace('#', '')}] to-[${accentColor.replace('#', '')}]`;
    let textColor = 'text-white';

    if (balanceNum >= 100000000000) {
      tierName = "Black VIP";
      gradient = 'from-gray-900 via-gray-800 to-black';
    } else if (balanceNum >= 1000000000) {
      tierName = "VIP";
      gradient = 'from-gray-800 to-gray-600';
    } else if (balanceNum >= 500000000) {
      tierName = "Diamond";
      gradient = 'from-blue-200 to-blue-400';
      textColor = 'text-blue-900';
    } else if (balanceNum >= 100000000) {
      tierName = "God";
      gradient = 'from-yellow-300 to-yellow-600';
    } else if (balanceNum >= 100000) {
      tierName = "Aetheria Pay Platinum";
      gradient = 'from-slate-300 to-slate-500';
    }

    return { tierName, gradient, textColor };
  }, [data?.bank_balance, theme]);

  const isSang = useMemo(() => {
    return characterName.toLowerCase() === 'sang' || characterName.toLowerCase() === 'sáng';
  }, [characterName]);

  const phoneBgStyle = useMemo(() => {
    if (activeTab === 'home' && isSang) {
      return {
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.45), rgba(0, 0, 0, 0.45)), url('/input_file_0.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        borderColor: theme.SURFACE,
      };
    }
    return {
      backgroundColor: `${theme.SURFACE}66`,
      borderColor: theme.SURFACE,
    };
  }, [activeTab, isSang, theme]);

  const AppIcon = ({ iconComp: Icon, label, id, color }: { iconComp: React.FC; label: string; id: any; color: string }) => (
    <button 
      onClick={() => setActiveTab(id)}
      className="flex flex-col items-center gap-2 group active:scale-95 transition-all shrink-0"
    >
      <div 
        className={`w-14 h-14 md:w-16 md:h-16 rounded-[1.8rem] flex items-center justify-center ${color} shadow-sm border group-hover:shadow-md transition-all`} 
        style={{ 
          backgroundColor: activeTab === 'home' && isSang ? 'rgba(255, 255, 255, 0.25)' : theme.SURFACE, 
          borderColor: activeTab === 'home' && isSang ? 'rgba(255, 255, 255, 0.35)' : theme.BORDER,
          backdropFilter: activeTab === 'home' && isSang ? 'blur(8px)' : 'none'
        }}
      >
        <Icon />
      </div>
      <span 
        className="text-[8px] md:text-[9px] font-bold uppercase tracking-wider text-center" 
        style={{ 
          color: activeTab === 'home' && isSang ? '#FFFFFF' : theme.TEXT,
          textShadow: activeTab === 'home' && isSang ? '0 1px 3px rgba(0,0,0,0.8)' : 'none'
        }}
      >
        {label}
      </span>
    </button>
  );

  const threadMessages = useMemo(() => {
    if (!selectedThread || !data?.private_messages) return [];
    return data.private_messages.filter(m => m.threadId === selectedThread);
  }, [selectedThread, data?.private_messages]);

  const uniqueThreads = useMemo(() => {
    if (!data?.private_messages) return [];
    const seen = new Set();
    return data.private_messages.filter(m => {
      if (seen.has(m.threadId)) return false;
      seen.add(m.threadId);
      return true;
    });
  }, [data?.private_messages]);

  return (
    <div className="flex-1 h-full w-full flex flex-col items-center justify-center p-4 md:p-6 animate-fadeIn relative overflow-hidden" style={{ backgroundColor: theme.BACKGROUND }}>
      
      {/* PARENT NAVIGATION: Back to App Home - Only visible when on Phone Home */}
      {activeTab === 'home' && (
        <button 
          onClick={onClose} 
          className="absolute top-6 left-6 w-12 h-12 flex items-center justify-center rounded-full z-50 shadow-sm transition-all active:scale-90"
          style={{ backgroundColor: `${theme.SURFACE}CC`, color: theme.PRIMARY }}
        >
          <SFIcons.ChevronLeft />
        </button>
      )}

      <div className="w-full max-w-md p-6 rounded-[2.5rem] border-2 backdrop-blur-lg relative flex flex-col shadow-xl overflow-hidden flex-1 max-h-[calc(100dvh-80px)]" style={phoneBgStyle}>
        
        {/* REFRESH OVERLAY */}
         {isRefreshing && (
          <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center backdrop-blur-sm animate-fadeIn" style={{ backgroundColor: `${theme.SURFACE}99` }}>
            <Mascot size={100} mood="thinking" className="animate-bounce" theme={theme} />
            <p className="mt-6 text-center font-bold uppercase tracking-widest text-[10px]" style={{ color: theme.TEXT }}>Syncing Device...</p>
          </div>
        )}

        <div className="flex-1 flex flex-col h-full overflow-hidden">
          {activeTab === 'home' && (
            <div className="animate-fadeIn flex flex-col h-full overflow-y-auto custom-scrollbar">
              <div className="flex flex-col items-center mt-2 mb-4">
                <span 
                  className="text-[10px] font-bold opacity-80 uppercase tracking-[0.2em] mb-1"
                  style={{ 
                    color: isSang ? '#FFFFFF' : theme.TEXT,
                    textShadow: isSang ? '0 1px 3px rgba(0,0,0,0.6)' : 'none'
                  }}
                >
                  {formattedDate}
                </span>
                <h1 
                  className="text-5xl md:text-6xl font-black tracking-tighter mb-1"
                  style={{ 
                    color: isSang ? '#FFFFFF' : theme.TEXT,
                    textShadow: isSang ? '0 2px 5px rgba(0,0,0,0.7)' : 'none'
                  }}
                >
                  {formattedTime}
                </h1>
                <span 
                  className="text-[9px] font-bold italic tracking-widest"
                  style={{ 
                    color: isSang ? 'rgba(255, 255, 255, 0.8)' : theme.TEXT,
                    opacity: isSang ? 1 : 0.4,
                    textShadow: isSang ? '0 1px 2px rgba(0,0,0,0.6)' : 'none'
                  }}
                >
                  Thiết bị của {characterName}
                </span>
              </div>
              
              <div className="grid grid-cols-3 gap-y-6 gap-x-4 mb-4 px-2">
                <AppIcon id="messages" label="Tin nhắn" iconComp={SFIcons.Messages} color="text-green-500" />
                <AppIcon id="bank" label="Ví Aetheria" iconComp={SFIcons.Bank} color="text-pink-400" />
                <AppIcon id="map" label="Bản đồ" iconComp={SFIcons.Map} color="text-blue-400" />
                <AppIcon id="search" label="Safari" iconComp={SFIcons.Safari} color="text-blue-500" />
                <AppIcon id="notes" label="Ghi chú" iconComp={SFIcons.Notes} color="text-yellow-500" />
                <AppIcon id="music" label="Music" iconComp={SFIcons.Music} color="text-pink-500" />
                <AppIcon id="journal" label="Nhật ký" iconComp={SFIcons.Journal} color="text-purple-500" />
                <AppIcon id="intentions" label="Dự định" iconComp={SFIcons.Intentions} color="text-red-400 font-bold" />
              </div>

              {error && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 flex items-center gap-3 animate-fadeIn">
                  <div className="text-red-500 shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                  </div>
                  <p className="text-[9px] font-bold text-red-600 uppercase tracking-wider">{error}</p>
                </div>
              )}

              <div className="mt-auto pt-4 pb-2">
                 <button 
                  onClick={onRefresh}
                  disabled={isRefreshing}
                  className="w-full py-4 border-2 border-dashed rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  style={{ 
                    borderColor: isSang ? 'rgba(255, 255, 255, 0.4)' : theme.SURFACE, 
                    color: isSang ? '#FFFFFF' : theme.TEXT, 
                    backgroundColor: isSang ? 'rgba(255, 255, 255, 0.15)' : `${theme.SURFACE}33`,
                    backdropFilter: isSang ? 'blur(4px)' : 'none',
                    textShadow: isSang ? '0 1px 2px rgba(0,0,0,0.5)' : 'none'
                  }}
                >
                  {isRefreshing ? (
                    <>
                      <div className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                      ĐANG ĐỒNG BỘ...
                    </>
                  ) : (
                    "LÀM MỚI DỮ LIỆU AI"
                  )}
                </button>
              </div>
            </div>
          )}

          {(activeTab !== 'home') && (
            <div className="animate-fadeIn h-full flex flex-col pt-2 overflow-hidden">
              
              {/* NESTED NAVIGATION: Back within phone internal apps */}
              <button 
                onClick={() => {
                  if (activeTab === 'messageDetail') setActiveTab('messages');
                  else setActiveTab('home');
                }} 
                className="mb-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider opacity-60 hover:opacity-100 transition-opacity"
                style={{ color: theme.TEXT }}
              >
                <SFIcons.ChevronLeft /> Quay lại
              </button>

              <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
                {activeTab === 'bank' && (
                  <div className="space-y-6">
                    <div className={`p-6 rounded-[2rem] bg-gradient-to-br ${cardInfo.gradient} ${cardInfo.textColor} shadow-lg relative overflow-hidden transition-all duration-500`}>
                      <div className="absolute top-0 right-0 p-4 opacity-20 font-black text-[10px] tracking-tighter uppercase">{cardInfo.tierName}</div>
                      <div className="text-[9px] font-black uppercase tracking-widest mb-4 opacity-80">AETHERIA PAY</div>
                      
                      <div className="flex flex-col mb-6">
                        <span className="text-[10px] font-medium opacity-60 uppercase tracking-wide">SỐ DƯ KHẢ DỤNG</span>
                        <div className={`${(data?.bank_balance || "").length > 20 ? 'text-xl' : (data?.bank_balance || "").length > 14 ? 'text-2xl' : 'text-3xl'} font-black tracking-tighter break-words leading-tight`}>
                          {data?.bank_balance || "0 VNĐ"}
                        </div>
                      </div>

                      <div className="flex justify-between items-end gap-2">
                         <div className="flex flex-col flex-1 min-w-0">
                           <span className="text-[10px] font-medium opacity-85 uppercase tracking-wider truncate">{characterName}</span>
                           <span className="text-[10px] font-mono opacity-60">**** 8821</span>
                         </div>
                         <div className="w-10 h-6 bg-current opacity-20 rounded-md mb-1 shrink-0"></div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest ml-2" style={{ color: theme.PRIMARY }}>GIAO DỊCH GẦN ĐÂY</h4>
                      <div className="space-y-2">
                        {data?.transactions?.map((t, i) => (
                          <div key={i} className="flex items-center gap-3 p-4 rounded-2xl border shadow-sm" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                            <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center shadow-sm ${t.type === 'plus' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                              {t.type === 'plus' ? <SFIcons.Plus /> : <SFIcons.Minus />}
                            </div>
                            
                            <div className="flex-1 flex flex-col">
                              <span className="text-xs font-black" style={{ color: theme.TEXT }}>{t.name}</span>
                              <span className="text-[8px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>{t.time}</span>
                            </div>
                            
                            <span className={`text-xs font-black ${t.type === 'plus' ? 'text-green-500' : 'text-red-400'}`}>
                              {t.type === 'plus' ? '+ ' : '- '}{String(t.amount || "0").replace(/^[+-]\s?/, '').includes('VNĐ') ? String(t.amount || "0").replace(/^[+-]\s?/, '') : `${String(t.amount || "0").replace(/^[+-]\s?/, '')} VNĐ`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'messages' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 ml-2 mb-4">
                      <div style={{ color: theme.PRIMARY }}><SFIcons.Messages /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>INBOX</h4>
                    </div>
                    <div className="space-y-2">
                      {uniqueThreads.map((thread, i) => (
                        <button 
                          key={i} 
                          onClick={() => {
                            setSelectedThread(thread.threadId);
                            setActiveTab('messageDetail');
                          }}
                          className="w-full flex items-center gap-4 p-4 rounded-2xl border hover:bg-opacity-80 transition-all text-left shadow-sm active:scale-95"
                          style={{ backgroundColor: `${theme.SURFACE}99`, borderColor: theme.BORDER }}
                        >
                          <div className="w-12 h-12 rounded-full shrink-0 flex items-center justify-center shadow-inner" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                            <SFIcons.Person />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <div className="flex justify-between items-center mb-0.5">
                              <span className="font-black text-xs" style={{ color: theme.TEXT }}>{thread.threadId}</span>
                              <span className="text-[8px] font-bold" style={{ color: theme.TEXT_MUTED }}>{thread.time}</span>
                            </div>
                            <p className="text-[10px] truncate font-medium" style={{ color: theme.TEXT_MUTED }}>{thread.content}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'messageDetail' && selectedThread && (
                  <div className="flex flex-col h-full gap-4">
                    <div className="flex items-center gap-3 mb-2 px-2">
                       <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-sm" style={{ backgroundColor: `${theme.PRIMARY}1A`, color: theme.PRIMARY }}>
                         <SFIcons.Person />
                       </div>
                       <span className="font-black text-xs uppercase tracking-widest" style={{ color: theme.TEXT }}>{selectedThread}</span>
                    </div>
                    <div className="space-y-4 pb-4">
                      {threadMessages.map((msg, i) => (
                        <div key={i} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}>
                          <div className={`max-w-[85%] p-4 rounded-2xl text-[12px] font-medium leading-relaxed shadow-sm ${msg.isMe ? 'text-white rounded-tr-none' : 'rounded-tl-none border'}`} style={{ 
                            backgroundColor: msg.isMe ? theme.PRIMARY : theme.SURFACE,
                            color: msg.isMe ? 'white' : theme.TEXT,
                            borderColor: theme.BORDER
                          }}>
                            {msg.content}
                          </div>
                          <span className="text-[7px] font-bold mt-1 uppercase px-1" style={{ color: theme.TEXT_MUTED }}>{msg.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'map' && (
                  <div className="space-y-6 animate-fadeIn">
                     <div className="w-full h-40 rounded-[2rem] border-4 shadow-inner relative overflow-hidden flex flex-col items-center justify-center" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: theme.SURFACE }}>
                        <div className="absolute inset-0 opacity-20 pointer-events-none">
                           <div className="w-full h-full bg-[radial-gradient(circle_at_20%_30%,#81D4FA_1px,transparent_0)] bg-[length:20px_20px]"></div>
                        </div>
                        <div className="relative flex items-center gap-4">
                           <div className="w-3 h-3 bg-red-400 rounded-full animate-ping"></div>
                           <div className="w-3 h-3 bg-red-500 rounded-full absolute"></div>
                           <div className="h-0.5 w-16 bg-dashed border-t-2 border-red-300 border-dashed"></div>
                           <div className="drop-shadow-sm" style={{ color: theme.PRIMARY }}>
                             <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                           </div>
                        </div>
                        <div className="absolute bottom-3 px-4 py-1 rounded-full text-[8px] font-black shadow-sm border" style={{ backgroundColor: `${theme.SURFACE}CC`, color: theme.PRIMARY, borderColor: theme.BORDER }}>Aetheria Central</div>
                     </div>

                     <div className="space-y-4">
                      <div className="flex items-center gap-2 ml-2 mb-2">
                        <div style={{ color: theme.PRIMARY }}><SFIcons.Map /></div>
                        <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>LỊCH SỬ DI CHUYỂN</h4>
                      </div>
                      <div className="space-y-2">
                        {data?.travel_history?.map((h, i) => (
                          <div key={i} className="p-4 rounded-2xl border flex items-center gap-4 shadow-sm" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                            <span className="opacity-60" style={{ color: theme.PRIMARY }}><SFIcons.Pin /></span>
                            <div className="flex-1">
                              <div className="text-xs font-black" style={{ color: theme.TEXT }}>{h.location}</div>
                              <div className="text-[8px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>{h.time}</div>
                            </div>
                            <span className={`text-[8px] font-black uppercase px-2 py-1 rounded-full ${h.status === 'current' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                              {h.status === 'current' ? 'Đang ở' : 'Đã đến'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'search' && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 ml-2 mb-4">
                      <div className="text-blue-500"><SFIcons.Safari /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>LỊCH SỬ SAFARI</h4>
                    </div>
                    {data?.search_history?.map((h, i) => (
                      <div key={i} className="p-4 rounded-xl border text-[11px] font-black flex items-center gap-3 shadow-sm" style={{ backgroundColor: `${theme.SURFACE}66`, borderColor: theme.BORDER, color: theme.TEXT }}>
                        <span className="text-blue-500 opacity-40"><SFIcons.Safari /></span> {h}
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'notes' && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 ml-2 mb-4">
                      <div className="text-yellow-500"><SFIcons.Notes /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>GHI CHÚ</h4>
                    </div>
                    {data?.notes?.map((n, i) => (
                      <div key={i} className="p-6 rounded-[2rem] border shadow-sm hover:bg-opacity-80 transition-all group" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                        <h4 className="font-black text-xs mb-2 uppercase tracking-tight" style={{ color: theme.TEXT }}>{n.title}</h4>
                        <p className="text-[11px] leading-relaxed italic" style={{ color: theme.TEXT_MUTED }}>"{n.content}"</p>
                        <div className="mt-4 pt-4 border-t text-[8px] font-black text-right uppercase tracking-widest" style={{ borderColor: theme.BORDER, color: theme.TEXT_MUTED }}>{n.time}</div>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'music' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center gap-2 ml-2 mb-4">
                      <div className="text-pink-500"><SFIcons.Music /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>LỊCH SỬ NGHE NHẠC</h4>
                    </div>
                    <div className="space-y-3">
                      {data?.music_history?.map((m, i) => (
                        <div key={i} className="flex items-center gap-4 p-3 rounded-2xl border shadow-sm group hover:bg-opacity-80 transition-all" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                          <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0 shadow-md">
                            <img src={m.cover} alt={m.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </div>
                          <div className="flex-1 overflow-hidden">
                            <h5 className="text-xs font-black truncate" style={{ color: theme.TEXT }}>{m.title}</h5>
                            <p className="text-[10px] font-bold opacity-60 truncate" style={{ color: theme.TEXT_MUTED }}>{m.artist}</p>
                            <div className="flex items-center gap-2 mt-1">
                               <span className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-md bg-pink-50 text-pink-500">{m.duration}</span>
                               <span className="text-[8px] font-bold opacity-40 uppercase tracking-widest" style={{ color: theme.TEXT_MUTED }}>{m.playedAt}</span>
                            </div>
                          </div>
                          <div className="text-pink-500 opacity-20 group-hover:opacity-100 transition-opacity">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'journal' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center gap-2 ml-2 mb-4">
                      <div className="text-purple-500"><SFIcons.Journal /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>NHẬT KÝ & GIAO DỊCH</h4>
                    </div>

                    {/* Character Diary */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest ml-2" style={{ color: theme.PRIMARY }}>NHẬT KÝ CÁ NHÂN</h4>
                      <div className="space-y-3">
                        {data?.diary?.length ? data.diary.map((d, i) => (
                          <div key={i} className="p-5 rounded-3xl border shadow-sm hover:bg-opacity-80 transition-all" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-black text-xs uppercase tracking-tight" style={{ color: theme.TEXT }}>{d.title}</h4>
                              <span className="text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-full" style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}>{d.time}</span>
                            </div>
                            <p className="text-[11px] leading-relaxed italic" style={{ color: theme.TEXT_MUTED }}>"{d.content}"</p>
                          </div>
                        )) : (
                          <div className="text-center p-4 text-[10px] font-bold opacity-50 uppercase tracking-widest" style={{ color: theme.TEXT }}>Chưa có nhật ký nào</div>
                        )}
                      </div>
                    </div>

                    {/* Character Logs / Milestones */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest ml-2" style={{ color: theme.PRIMARY }}>HÀNH TRÌNH KỶ NIỆM</h4>
                      <div className="space-y-3">
                        <div className="p-4 rounded-2xl border shadow-sm relative overflow-hidden" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                          <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: theme.PRIMARY }}></div>
                          <h4 className="font-black text-xs mb-1" style={{ color: theme.TEXT }}>Độ thân thiết</h4>
                          <p className="text-[10px] opacity-80" style={{ color: theme.TEXT_MUTED }}>Cấp độ hiện tại: {character.affection}</p>
                          <div className="w-full h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
                            <div className="h-full transition-all duration-500" style={{ width: `${Math.min((character.affection / 200) * 100, 100)}%`, backgroundColor: theme.PRIMARY }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Inventory */}
                    <div className="space-y-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest ml-2" style={{ color: theme.PRIMARY }}>TÚI ĐỒ HIỆN TẠI</h4>
                      <div className="grid grid-cols-2 gap-3">
                        {character?.inventory && character.inventory.length > 0 ? character.inventory.map((item, i) => {
                          const parsedItem = typeof item === 'object' && item !== null ? {
                            name: (item as any).name || 'Vật phẩm',
                            icon: (item as any).icon || '🎁',
                            quantity: (item as any).quantity || 1
                          } : {
                            name: String(item),
                            icon: ({
                              'Chó Corgi': '🐶',
                              'Mèo Anh Lông Ngắn': '🐱',
                              'Thỏ Trắng': '🐰',
                              'Phượng Hoàng Băng': '❄️',
                              'Rồng Lửa Nhỏ': '🔥',
                              'Ổ thú cưng': '🏠',
                              'Mảnh Nhẫn Kim Cương Đen': '💍',
                              'Mảnh Phượng Hoàng Băng': '❄️',
                              'Mảnh Rồng Lửa Nhỏ': '🔥'
                            } as Record<string, string>)[String(item)] || '🎁',
                            quantity: 1
                          };
                          return (
                            <div key={i} className="p-3 rounded-2xl border shadow-sm flex flex-col items-center text-center gap-2" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                              <div className="text-2xl">{parsedItem.icon}</div>
                              <div>
                                <div className="font-black text-[10px] uppercase tracking-wider" style={{ color: theme.TEXT }}>{parsedItem.name}</div>
                                <div className="text-[8px] font-bold opacity-60" style={{ color: theme.TEXT_MUTED }}>Số lượng: {parsedItem.quantity}</div>
                              </div>
                            </div>
                          );
                        }) : (
                          <div className="col-span-2 text-center p-4 text-[10px] font-bold opacity-50 uppercase tracking-widest" style={{ color: theme.TEXT }}>Túi đồ trống</div>
                        )}
                      </div>
                    </div>

                  </div>
                )}

                {activeTab === 'intentions' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="flex items-center gap-2 ml-2 mb-4">
                      <div className="text-red-400 animate-pulse"><SFIcons.Intentions /></div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>DỰ ĐỊNH & MONG MUỐN THẦM KÍN</h4>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[9px] opacity-60 leading-relaxed px-2 font-medium" style={{ color: theme.TEXT_MUTED }}>
                        Những mong ước, mục tiêu tương lai và dự kiến ngọt ngào của {characterName} muốn cùng bạn thực hiện.
                      </p>

                      <div className="space-y-3">
                        {data?.intentions?.length ? data.intentions.map((item, i) => (
                          <div key={i} className="p-5 rounded-3xl border shadow-sm relative overflow-hidden hover:scale-[1.01] transition-all duration-300" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER }}>
                            <div className="absolute top-0 right-0 w-24 h-24 bg-red-100/10 rounded-full blur-xl pointer-events-none"></div>
                            
                            <div className="flex justify-between items-start mb-2 relative z-10">
                              <h4 className="font-extrabold text-xs uppercase tracking-tight flex items-center gap-1.5" style={{ color: theme.TEXT }}>
                                <span className="text-red-400">❤</span> {item.title}
                              </h4>
                              <span className="text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 ml-2" style={{ backgroundColor: `${theme.PRIMARY}20`, color: theme.PRIMARY }}>
                                {item.time}
                              </span>
                            </div>
                            <p className="text-[11px] leading-relaxed italic relative z-10" style={{ color: theme.TEXT_MUTED }}>
                              "{item.content}"
                            </p>
                          </div>
                        )) : (
                          <div className="text-center py-12 text-[10px] font-bold opacity-50 uppercase tracking-widest flex flex-col items-center gap-3" style={{ color: theme.TEXT }}>
                            <span className="text-3xl">💝</span>
                            Đang chuẩn bị các dự định ngọt ngào...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 opacity-40 scale-75 shrink-0">
         <Mascot size={50} mood="wave" theme={theme} />
      </div>
    </div>
  );
};

export default PhoneView;
