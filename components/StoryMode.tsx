
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { CharacterProfile, Message, MessageType, UserProfile, StoryPart, StoryPartType, ChatSession, Theme } from '../types';
import { getCharacterResponse, getSelectedModel } from '../geminiService';
import { toast } from 'sonner';

import { getRelationshipStage, getAffectionProgress } from '../constants';

interface TimelinePart {
  id: string;
  type: StoryPartType;
  content: string;
}

interface TypewriterProps {
  text: string; speed?: number; onComplete?: () => void; skip?: boolean;
}

const Typewriter: React.FC<TypewriterProps> = ({ text = "", speed = 4, onComplete, skip }) => {
  const [displayedText, setDisplayedText] = useState('');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const safeText = text || "";
    if (skip) { setDisplayedText(safeText); onComplete?.(); return; }
    let index = 0;
    const type = () => {
      if (index < safeText.length) {
        setDisplayedText(safeText.substring(0, index + 1));
        index++;
        timerRef.current = setTimeout(type, speed);
      } else { onComplete?.(); }
    };
    type();
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [text, speed, skip]);
  return <span>{displayedText}</span>;
};

const StoryPartRenderer: React.FC<{ 
  part: TimelinePart; 
  character: CharacterProfile; 
  userProfile?: UserProfile; 
  isLatest: boolean; 
  onTyped?: () => void; 
  shouldSkip: boolean; 
  theme: Theme;
  onRegenerate?: () => void;
  onLongPress?: () => void;
  versions?: number;
  currentVersion?: number;
  onVersionChange?: (index: number) => void;
}> = ({ part, character, userProfile, isLatest, onTyped, shouldSkip, theme, onRegenerate, onLongPress, versions = 1, currentVersion = 0, onVersionChange }) => {
  const content = isLatest ? <Typewriter text={part.content} skip={shouldSkip} onComplete={onTyped} /> : part.content;
  
  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    // Chỉ xử lý chuột trái
    if ('button' in e && e.button !== 0) return;
    
    let startX = 0;
    let startY = 0;
    if ('touches' in e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    } else {
      startX = e.clientX;
      startY = e.clientY;
    }
    
    const timer = setTimeout(() => {
      onLongPress?.();
    }, 600);
    
    const clearTimer = () => clearTimeout(timer);
    
    const handleMove = (me: MouseEvent | TouchEvent) => {
      let currentX = 0;
      let currentY = 0;
      if ('touches' in me) {
        currentX = me.touches[0].clientX;
        currentY = me.touches[0].clientY;
      } else {
        currentX = (me as MouseEvent).clientX;
        currentY = (me as MouseEvent).clientY;
      }
      // Chỉ hủy nếu di chuyển quá 10px
      if (Math.abs(currentX - startX) > 10 || Math.abs(currentY - startY) > 10) {
        clearTimer();
      }
    };
    
    // Sử dụng capture để đảm bảo dọn dẹp
    window.addEventListener('mouseup', clearTimer, { once: true, capture: true });
    window.addEventListener('touchend', clearTimer, { once: true, capture: true });
    window.addEventListener('mousemove', handleMove, { capture: true });
    window.addEventListener('touchmove', handleMove, { capture: true });
    
    // Cleanup move listeners when up/end occurs
    const cleanupMove = () => {
      window.removeEventListener('mousemove', handleMove, { capture: true });
      window.removeEventListener('touchmove', handleMove, { capture: true });
    };
    window.addEventListener('mouseup', cleanupMove, { once: true, capture: true });
    window.addEventListener('touchend', cleanupMove, { once: true, capture: true });
  };

  switch (part.type) {
    case 'narration': 
      return (
        <div 
          className="w-full max-w-[90%] mx-auto my-12 py-2 animate-storyFadeIn cursor-pointer" 
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
        >
          <p className="text-center italic opacity-80 leading-[2] text-[13.5px] tracking-wide" style={{ color: theme.TEXT_MUTED }}>{content}</p>
        </div>
      );
    case 'dialogue': 
      return (
        <div className="flex flex-col items-start my-8 animate-storyFadeIn">
          <div className="flex gap-3 max-w-[85%]">
            <div className="w-9 h-9 rounded-full border overflow-hidden shrink-0 mt-1 shadow-sm" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
              <img src={character.avatar || undefined} alt={character.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex flex-col items-start">
              <div className="text-[9px] font-black uppercase tracking-widest mb-1 opacity-40" style={{ color: theme.TEXT_MUTED }}>{character.name}</div>
              <div 
                className="relative p-5 rounded-[20px] rounded-tl-[4px] shadow-sm leading-relaxed border text-[14px] cursor-pointer group/bubble" 
                style={{ backgroundColor: `${theme.SURFACE}F2`, borderColor: theme.BORDER, color: theme.TEXT }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleMouseDown}
              >
                {content}
              </div>
            </div>
          </div>
        </div>
      );
    case 'dialogue_user': 
      return (
        <div className="flex flex-col items-end my-8 animate-storyFadeIn">
          <div className="flex flex-col items-end max-w-[85%]">
            <div className="text-[9px] font-black uppercase tracking-widest mb-1 opacity-40" style={{ color: theme.PRIMARY }}>Bạn</div>
            <div 
              className="p-5 rounded-[20px] rounded-tr-[4px] shadow-sm text-white leading-relaxed border text-[14px] cursor-pointer" 
              style={{ backgroundColor: theme.PRIMARY, borderColor: theme.PRIMARY }}
              onMouseDown={handleMouseDown}
              onTouchStart={handleMouseDown}
            >
              {content}
            </div>
          </div>
        </div>
      );
    default: return null;
  }
};

const StoryMode: React.FC<{
  character: CharacterProfile; 
  userProfile?: UserProfile; 
  session: ChatSession | null;
  onUpdateMessages: (messages: Message[], suggestions?: string[], metadata?: Record<string, any>) => void;
  onExit: () => void; 
  onUpdateCharacter: (id: string, updates: Partial<CharacterProfile>) => void; 
  onOpenMenu: () => void;
  onUpdateSessionMetadata?: (metadata: Record<string, any>) => void;
  theme: Theme;
}> = ({ character, userProfile, session, onUpdateMessages, onExit, onUpdateCharacter, onOpenMenu, onUpdateSessionMetadata, theme }) => {
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [fadeStatus, setFadeStatus] = useState<'in' | 'out'>('in');
  const [isTypingCurrent, setIsTypingCurrent] = useState(false);
  const [globalSkip, setGlobalSkip] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  
  // Settings Modal State
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'ai' | 'rules' | 'behavior' | 'data'>('ai');
  const [settings, setSettings] = useState(() => {
    const saved = session?.metadata?.settings || {};
    return {
      modelId: saved.modelId || getSelectedModel(),
      temperature: (typeof saved.temperature === 'number' && !isNaN(saved.temperature)) ? saved.temperature : 1.0,
      maxMessages: (typeof saved.maxMessages === 'number' && !isNaN(saved.maxMessages)) ? saved.maxMessages : 50,
      ruleName: saved.ruleName || '',
      systemPrompt: saved.systemPrompt || '',
      prefix: saved.prefix || '',
      nsfw: saved.nsfw ?? true,
      autoReply: saved.autoReply ?? false,
      responseLength: saved.responseLength || 'medium'
    };
  });
  const [draftSettings, setDraftSettings] = useState(settings);

  useEffect(() => {
    if (session?.metadata?.settings) {
      const saved = session.metadata.settings;
      setSettings(prev => ({
        ...prev,
        ...saved,
        temperature: (typeof saved.temperature === 'number' && !isNaN(saved.temperature)) ? saved.temperature : 1.0,
        maxMessages: (typeof saved.maxMessages === 'number' && !isNaN(saved.maxMessages)) ? saved.maxMessages : 50
      }));
    }
  }, [session?.metadata?.settings]);

  useEffect(() => {
    if (isSettingsOpen) {
      setDraftSettings({
        ...settings,
        modelId: getSelectedModel() // always use the current model from localStorage if changed elsewhere
      });
    }
  }, [isSettingsOpen, settings]);

  const isTypingRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Cập nhật ref khi state thay đổi
  useEffect(() => {
    isTypingRef.current = isTypingCurrent;
  }, [isTypingCurrent]);

  // Chuyển đổi session messages sang dạng TimelinePart
  const displayedParts: TimelinePart[] = useMemo(() => {
    if (!session || !session.messages || !Array.isArray(session.messages)) return [];
    return session.messages.map(m => ({
      id: m.id,
      type: (m.metadata?.storyPartType as StoryPartType) || (m.role === 'user' ? 'dialogue_user' : 'dialogue'),
      content: m.content || ""
    }));
  }, [session]);

  const suggestions = session?.suggestions || [];

  // Xác định xem có cần chạy màn hình mở đầu không (chỉ khi session mới hoàn toàn)
  useEffect(() => {
    if (session && session.messages && session.messages.length <= 1 && displayedParts[0]?.type === 'narration') {
      setIsOpening(true);
    } else {
      setIsOpening(false);
    }
  }, [session?.id]);

  const openingPages = useMemo(() => {
    // Lấy các narration đầu tiên làm intro nếu session mới
    const pages = displayedParts.filter(p => p.type === 'narration').map(p => p.content);
    return pages.length > 0 ? pages : ["Câu chuyện bắt đầu..."];
  }, [displayedParts]);

  const finishOpening = () => {
    setFadeStatus('out');
    setTimeout(() => {
      setIsOpening(false);
      setFadeStatus('in');
      setIsTypingCurrent(true);
    }, 500);
  };

  useEffect(() => { 
    if (scrollRef.current) {
      const { scrollHeight, clientHeight } = scrollRef.current;
      scrollRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior: 'smooth'
      });
    }
  }, [displayedParts, isProcessing, isTypingCurrent]);

  const handleProgressionWithQueue = async (input: string, skipUserMessage = false, customHistory?: Message[]) => {
    if (isProcessing || isTypingCurrent || (!input.trim() && !skipUserMessage) || !session || !session.messages) return;
    setIsProcessing(true);
    setInputValue('');
    setGlobalSkip(false);
    
    let newHistory = customHistory || [...(session.messages || [])];

    if (!skipUserMessage) {
      // Tạo message user
      const userMsg: Message = {
        id: `user-${Date.now()}`,
        sender: 'user',
        role: 'user',
        type: MessageType.TEXT,
        content: input,
        timestamp: Date.now(),
        metadata: { storyPartType: 'dialogue_user' }
      };
      newHistory = [...newHistory, userMsg];
      onUpdateMessages(newHistory, []); // Xóa suggestions tạm thời
    }

    try {
      let historyForAI = [...newHistory];
      
      // Apply message limit
      if (settings.maxMessages > 0 && historyForAI.length > settings.maxMessages) {
        historyForAI = historyForAI.slice(-settings.maxMessages);
      }

      if (skipUserMessage && input.trim()) {
        const lastUserIndex = [...historyForAI].reverse().findIndex(m => m.role === 'user');
        if (lastUserIndex !== -1) {
          const actualIndex = historyForAI.length - 1 - lastUserIndex;
          historyForAI[actualIndex] = {
            ...historyForAI[actualIndex],
            content: input
          };
        }
      }

      const response = await getCharacterResponse(character, historyForAI, userProfile, true, {
        modelId: settings.modelId,
        temperature: settings.temperature,
        systemPrompt: settings.systemPrompt,
        prefix: settings.prefix,
        nsfw: settings.nsfw,
        responseLength: settings.responseLength
      });
      
      if (response?.isQuotaError) {
        toast.error("Đã hết lượt dùng miễn phí cho model này. Hãy thử chọn model khác hoặc cấu hình API Key trong Cài đặt.");
      } else if (response?.isError) {
        toast.error("Có lỗi xảy ra khi kết nối tới AI.");
      }

      if (response?.storyParts && Array.isArray(response.storyParts)) {
        const newSuggestions = response.suggestions || [];
        const botMsgs: Message[] = response.storyParts.map((part, i) => ({
          id: `story-${Date.now()}-${i}`,
          sender: character.id,
          role: 'bot',
          type: MessageType.TEXT,
          content: part.content,
          timestamp: Date.now() + i,
          metadata: { storyPartType: part.type }
        }));
        
        const nextMessages = [...newHistory, ...botMsgs];
        
        setIsTypingCurrent(true);
        onUpdateMessages(nextMessages, newSuggestions);
        
        // Wait for the final typewriter component to complete typing (or time out max 800ms)
        await new Promise<void>((resolve) => {
          const maxTimeout = setTimeout(() => {
            setIsTypingCurrent(false);
            resolve();
          }, 800);
          
          const check = setInterval(() => { 
            if (!isTypingRef.current) { 
              clearInterval(check); 
              clearTimeout(maxTimeout);
              resolve(); 
            } 
          }, 30);
        });

        onUpdateCharacter(character.id, { affection: character.affection + (response.statUpdates?.affectionChange || 0) });
      }
    } catch (e) {
      console.error("Story Progression Error:", e);
    } finally {
      setIsProcessing(false);
      setIsTypingCurrent(false);
    }
  };

  const handleRegenerate = async () => {
    if (isProcessing || isTypingCurrent || !session || !session.messages) return;
    
    // Tìm message user cuối cùng
    const lastUserMsgIndex = [...(session.messages || [])].reverse().findIndex(m => m.role === 'user');
    
    if (lastUserMsgIndex === -1) {
      // Nếu không có tin nhắn user nào (chỉ có greeting của AI)
      const currentResponses = [...(session.messages || [])];
      
      const currentVersions = session.metadata?.greetingVersions || [];
      const currentVersionIndex = session.metadata?.currentGreetingVersionIndex || 0;
      
      let updatedVersions = [...currentVersions];
      if (updatedVersions.length === 0) {
        updatedVersions.push(currentResponses);
      } else {
        updatedVersions[currentVersionIndex] = currentResponses;
      }
      
      // Xóa messages và gọi lại progression
      onUpdateMessages([], session.suggestions);
      handleProgressionWithQueue("", true, []);
      return;
    }
    
    const actualIndex = (session.messages || []).length - 1 - lastUserMsgIndex;
    const lastUserMsg = (session.messages || [])[actualIndex];
    const lastUserInput = lastUserMsg.content;
    
    // Lưu các phản hồi hiện tại vào versions của user message
    const currentResponses = (session.messages || []).slice(actualIndex + 1);
    const currentVersions = lastUserMsg.metadata?.turnVersions || [];
    const currentVersionIndex = lastUserMsg.metadata?.currentVersionIndex || 0;
    
    // Luôn cập nhật/lưu version hiện tại vào danh sách trước khi tạo mới
    let updatedVersions = [...currentVersions];
    if (updatedVersions.length === 0) {
      updatedVersions.push(currentResponses);
    } else {
      updatedVersions[currentVersionIndex] = currentResponses;
    }
    
    // Xóa tất cả từ message user đó trở đi trong history chính
    const newHistory = (session.messages || []).slice(0, actualIndex + 1);
    
    // Cập nhật metadata cho user message
    newHistory[actualIndex] = {
      ...lastUserMsg,
      metadata: {
        ...lastUserMsg.metadata,
        turnVersions: updatedVersions,
        currentVersionIndex: updatedVersions.length // Index cho version mới sắp tạo
      }
    };
    
    onUpdateMessages(newHistory, []);
    
    // Chạy lại với input đó, thêm hint để AI thay đổi, skip thêm user message mới, truyền newHistory vào để tránh stale state
    handleProgressionWithQueue(lastUserInput + " (Hãy đưa ra một diễn biến khác biệt so với trước đó)", true, newHistory);
  };

  const handleVersionChange = (userMsgId: string, versionIndex: number) => {
    if (!session || !session.messages) return;
    
    if (userMsgId === 'greeting') {
      const versions = session.metadata?.greetingVersions || [];
      if (versionIndex < 0 || versionIndex >= versions.length) return;
      
      const currentResponses = [...(session.messages || [])];
      const currentVersionIndex = session.metadata?.currentGreetingVersionIndex || 0;
      let updatedVersions = [...versions];
      if (updatedVersions.length === 0) {
        updatedVersions.push(currentResponses);
      } else {
        updatedVersions[currentVersionIndex] = currentResponses;
      }
      
      const selectedVersion = updatedVersions[versionIndex];
      const versionMessages = Array.isArray(selectedVersion) ? selectedVersion : [
        {
          id: `msg-${Date.now()}`,
          sender: character?.id || 'bot',
          role: 'bot',
          type: MessageType.TEXT,
          content: selectedVersion.content,
          timestamp: selectedVersion.timestamp || Date.now()
        }
      ];
      
      onUpdateMessages(versionMessages, session.suggestions);
      return;
    }
    
    const userMsgIndex = session.messages.findIndex(m => m.id === userMsgId);
    if (userMsgIndex === -1) return;
    
    const userMsg = session.messages[userMsgIndex];
    const versions = userMsg.metadata?.turnVersions || [];
    if (versionIndex < 0 || versionIndex >= versions.length) return;
    
    // Cập nhật history chính với version được chọn
    const selectedVersion = versions[versionIndex];
    const versionMessages = Array.isArray(selectedVersion) ? selectedVersion : [
      {
        id: `msg-${Date.now()}`,
        sender: character?.id || 'bot',
        role: 'bot',
        type: MessageType.TEXT,
        content: selectedVersion.content,
        timestamp: selectedVersion.timestamp || Date.now()
      }
    ];

    const newHistory = [
      ...session.messages.slice(0, userMsgIndex),
      {
        ...userMsg,
        metadata: {
          ...userMsg.metadata,
          currentVersionIndex: versionIndex
        }
      },
      ...versionMessages
    ];
    
    onUpdateMessages(newHistory, session.suggestions);
  };

  const handleRewind = (id: string) => {
    if (isProcessing || isTypingCurrent || !session || !session.messages) return;
    const index = session.messages.findIndex(m => m.id === id);
    if (index === -1) return;
    onUpdateMessages(session.messages.slice(0, index + 1), []);
  };

  const handleDelete = (id: string) => {
    if (isProcessing || isTypingCurrent || !session || !session.messages) return;
    const newMessages = session.messages.filter(m => m.id !== id);
    onUpdateMessages(newMessages, session.suggestions);
  };

  const handleSaveEdit = () => {
    if (!session || !editingId || !session.messages) return;
    const newMessages = session.messages.map(m => 
      m.id === editingId ? { ...m, content: editValue } : m
    );
    onUpdateMessages(newMessages, session.suggestions);
    setEditingId(null);
  };

  const updateDraftSettings = (updates: Partial<typeof draftSettings>) => {
    setDraftSettings(prev => ({ ...prev, ...updates }));
  };

  const saveSettings = () => {
    setSettings(draftSettings);
    if (onUpdateSessionMetadata) {
      onUpdateSessionMetadata({ ...session?.metadata, settings: draftSettings });
    }
    if (draftSettings.modelId && draftSettings.modelId !== getSelectedModel()) {
      localStorage.setItem('aetheria_model', draftSettings.modelId);
    }
    setIsSettingsOpen(false);
  };

  const handleExportData = () => {
    if (!session) return;
    const data = JSON.stringify(session, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `story_session_${character.name}_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (imported.messages) {
          onUpdateMessages(imported.messages, imported.suggestions || [], imported.metadata || {});
          if (imported.metadata?.settings) {
            setSettings(imported.metadata.settings);
          }
        }
      } catch (err) {
        alert("Lỗi khi nhập dữ liệu!");
      }
    };
    reader.readAsText(file);
  };

  const handleClearCache = () => {
    if (window.confirm("Bạn có chắc chắn muốn xóa toàn bộ lịch sử trò chuyện của cốt truyện này không? Hành động này không thể hoàn tác.")) {
      onUpdateMessages([], []);
      setIsSettingsOpen(false);
    }
  };

  if (!session) return null;

  if (isOpening) {
    return (
      <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-12 cursor-pointer transition-opacity duration-500 ${fadeStatus === 'out' ? 'opacity-0' : 'opacity-100'}`} style={{ backgroundColor: theme.BACKGROUND }} onClick={() => {
        if (currentPageIndex < openingPages.length - 1) setCurrentPageIndex(p => p + 1); else finishOpening();
      }}>
        <div className="absolute top-10 right-10"><button onClick={(e) => { e.stopPropagation(); finishOpening(); }} className="text-[10px] font-black uppercase tracking-[0.3em] transition-colors" style={{ color: theme.TEXT_MUTED }}>Bỏ qua mở đầu</button></div>
        <p className="italic leading-[2.5] text-center max-w-2xl text-[18px]" style={{ color: theme.TEXT }}><Typewriter text={openingPages[currentPageIndex] || ""} onComplete={() => {}} /></p>
      </div>
    );
  }

  const lastUserMsg = session?.messages ? [...(session.messages || [])].reverse().find(m => m.role === 'user') : null;
  const versions = lastUserMsg ? (lastUserMsg.metadata?.turnVersions?.length || 0) : (session?.metadata?.greetingVersions?.length || 0);
  const currentVersion = lastUserMsg ? (lastUserMsg.metadata?.currentVersionIndex || 0) : (session?.metadata?.currentGreetingVersionIndex || 0);
  const isLastMessageAssistant = session && session.messages && session.messages.length > 0 && session.messages[session.messages.length - 1].role === 'bot';

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 h-20 md:h-24 px-6 flex items-center justify-between border-b backdrop-blur-md z-30" style={{ borderColor: theme.BORDER, backgroundColor: `${theme.SURFACE}B3` }}>
        <button onClick={onExit} className="w-10 h-10 flex items-center justify-center rounded-full border shadow-sm transition-all active:scale-95" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER, color: theme.TEXT }}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <div className="flex flex-col items-center gap-2">
          <div className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40" style={{ color: theme.TEXT }}>Cốt truyện: {character.name}</div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-48 h-3 rounded-full bg-black/10 overflow-hidden border border-white/20 shadow-inner">
              <div 
                className="h-full transition-all duration-1000 relative" 
                style={{ 
                  width: `${getAffectionProgress(character.affection)}%`, 
                  background: character.affection < 0 
                    ? `linear-gradient(90deg, #FF4444, #990000)` 
                    : `linear-gradient(90deg, ${theme.PRIMARY}, ${theme.ACCENT})`,
                  boxShadow: character.affection < 0 
                    ? `0 0 10px #FF444480` 
                    : `0 0 10px ${theme.PRIMARY}80`
                }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black uppercase tracking-widest" style={{ color: character.affection < 0 ? '#FF4444' : theme.PRIMARY }}>
                {getRelationshipStage(character.affection)}
              </span>
              <span className="text-[9px] font-black opacity-40" style={{ color: theme.TEXT }}>
                {character.affection} pts
              </span>
            </div>
          </div>
        </div>
        <button onClick={() => setIsSettingsOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-full border shadow-sm transition-all active:scale-95" style={{ backgroundColor: `${theme.SURFACE}80`, borderColor: theme.BORDER, color: theme.TEXT }}>
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="7" x2="19" y2="7" />
            <line x1="5" y1="12" x2="19" y2="12" />
            <line x1="5" y1="17" x2="19" y2="17" />
          </svg>
        </button>
      </header>

      {/* Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg h-[80vh] flex flex-col rounded-[32px] overflow-hidden shadow-2xl border animate-scaleIn" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
            <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: theme.BORDER }}>
              <h2 className="text-lg font-black uppercase tracking-widest" style={{ color: theme.TEXT }}>Cài đặt cốt truyện</h2>
              <button onClick={() => setIsSettingsOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/5 transition-colors">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            <div className="flex border-b overflow-x-auto no-scrollbar" style={{ borderColor: theme.BORDER }}>
              {[
                { id: 'ai', label: 'AI CONTROL' },
                { id: 'rules', label: 'RULES' },
                { id: 'behavior', label: 'BEHAVIOR' },
                { id: 'data', label: 'DATA' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSettingsTab(tab.id as any)}
                  className={`px-6 py-4 text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all relative ${settingsTab === tab.id ? '' : 'opacity-40'}`}
                  style={{ color: settingsTab === tab.id ? theme.PRIMARY : theme.TEXT }}
                >
                  {tab.label}
                  {settingsTab === tab.id && <div className="absolute bottom-0 left-0 right-0 h-1" style={{ backgroundColor: theme.PRIMARY }} />}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
              {settingsTab === 'ai' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Model ID</label>
                    <select 
                      value={draftSettings.modelId} 
                      onChange={(e) => updateDraftSettings({ modelId: e.target.value })}
                      className="w-full p-4 rounded-2xl border-2 outline-none focus:ring-2 transition-all font-bold"
                      style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}
                    >
                      <option value="gemini-3.5-flash">Gemini 3.5 Flash</option>
                      <option value="gemini-3.1-flash-lite">Gemini 3.1 Flash Lite</option>
                      <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Creativity (Temperature)</label>
                      <span className="text-sm font-black" style={{ color: theme.PRIMARY }}>{draftSettings.temperature.toFixed(1)}</span>
                    </div>
                    <input 
                      type="range" min="0" max="2" step="0.1" 
                      value={draftSettings.temperature} 
                      onChange={(e) => updateDraftSettings({ temperature: parseFloat(e.target.value) || 0 })}
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                      style={{ background: `linear-gradient(to right, ${theme.PRIMARY} ${(draftSettings.temperature / 2) * 100}%, ${theme.BORDER} ${(draftSettings.temperature / 2) * 100}%)` }}
                    />
                    <div className="flex justify-between text-[8px] font-bold opacity-40 uppercase tracking-widest">
                      <span>Thực tế</span>
                      <span>Bay bổng</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Giới hạn tin nhắn hiển thị</label>
                    <input 
                      type="number" 
                      value={draftSettings.maxMessages} 
                      onChange={(e) => updateDraftSettings({ maxMessages: parseInt(e.target.value) || 0 })}
                      className="w-full p-4 rounded-2xl border-2 outline-none focus:ring-2 transition-all font-bold"
                      style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}
                      placeholder="Ví dụ: 50"
                    />
                    <p className="text-[9px] opacity-40 italic">Giới hạn số tin nhắn gửi cho AI để tăng tốc độ phản hồi.</p>
                  </div>
                </div>
              )}

              {settingsTab === 'rules' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Tên gọi nhớ bộ luật</label>
                    <input 
                      type="text" 
                      value={draftSettings.ruleName} 
                      onChange={(e) => updateDraftSettings({ ruleName: e.target.value })}
                      className="w-full p-4 rounded-2xl border-2 outline-none focus:ring-2 transition-all font-bold"
                      style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}
                      placeholder="Ví dụ: Luật cho Trần Kiêu"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50">System Prompt (Lệnh hệ thống)</label>
                    <textarea 
                      value={draftSettings.systemPrompt} 
                      onChange={(e) => updateDraftSettings({ systemPrompt: e.target.value })}
                      className="w-full p-4 rounded-2xl border-2 outline-none focus:ring-2 transition-all font-medium min-h-[150px] text-sm"
                      style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}
                      placeholder="Dán các lệnh về tính cách, quy tắc 18+..."
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Tiền tố (Prefix)</label>
                    <textarea 
                      value={draftSettings.prefix} 
                      onChange={(e) => updateDraftSettings({ prefix: e.target.value })}
                      className="w-full p-4 rounded-2xl border-2 outline-none focus:ring-2 transition-all font-medium min-h-[100px] text-sm"
                      style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}
                      placeholder="Các câu thoại mẫu hoặc phong cách xưng hô..."
                    />
                  </div>
                </div>
              )}

              {settingsTab === 'behavior' && (
                <div className="space-y-8 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Chế độ NSFW</label>
                      <p className="text-[9px] opacity-40">Cho phép nội dung nhạy cảm</p>
                    </div>
                    <button 
                      onClick={() => updateDraftSettings({ nsfw: !draftSettings.nsfw })}
                      className={`w-12 h-6 rounded-full transition-all relative ${draftSettings.nsfw ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${draftSettings.nsfw ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Auto-Reply</label>
                      <p className="text-[9px] opacity-40">AI tự động nhắn khi bạn im lặng</p>
                    </div>
                    <button 
                      onClick={() => updateDraftSettings({ autoReply: !draftSettings.autoReply })}
                      className={`w-12 h-6 rounded-full transition-all relative ${draftSettings.autoReply ? 'bg-green-500' : 'bg-gray-300'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${draftSettings.autoReply ? 'left-7' : 'left-1'}`} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-black uppercase tracking-widest opacity-50">Độ dài phản hồi</label>
                      <span className="text-[10px] font-black uppercase tracking-widest" style={{ color: theme.PRIMARY }}>
                        {draftSettings.responseLength === 'short' ? 'Ngắn' : draftSettings.responseLength === 'medium' ? 'Vừa' : draftSettings.responseLength === 'long' ? 'Dài' : 'Tiểu thuyết'}
                      </span>
                    </div>
                    <input 
                      type="range" min="0" max="3" step="1" 
                      value={['short', 'medium', 'long', 'novel'].indexOf(draftSettings.responseLength)} 
                      onChange={(e) => updateDraftSettings({ responseLength: ['short', 'medium', 'long', 'novel'][parseInt(e.target.value) || 0] as any })}
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer"
                      style={{ background: `linear-gradient(to right, ${theme.PRIMARY} ${(['short', 'medium', 'long', 'novel'].indexOf(draftSettings.responseLength) / 3) * 100}%, ${theme.BORDER} ${(['short', 'medium', 'long', 'novel'].indexOf(draftSettings.responseLength) / 3) * 100}%)` }}
                    />
                  </div>
                </div>
              )}

              {settingsTab === 'data' && (
                <div className="space-y-6 animate-fadeIn">
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={handleExportData}
                      className="p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all active:scale-95"
                      style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                      <span className="text-[10px] font-black uppercase tracking-widest">Xuất JSON</span>
                    </button>
                    
                    <label className="p-6 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all active:scale-95 cursor-pointer" style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER, color: theme.TEXT }}>
                      <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                      <span className="text-[10px] font-black uppercase tracking-widest">Nhập JSON</span>
                    </label>
                  </div>

                  <button 
                    onClick={handleClearCache}
                    className="w-full py-6 rounded-3xl bg-red-500 text-white font-black uppercase tracking-widest shadow-lg shadow-red-500/20 active:scale-95 transition-all"
                  >
                    Xóa Cache & Reset
                  </button>
                  <p className="text-[9px] text-center opacity-40 italic">Xóa toàn bộ tin nhắn và đưa cốt truyện về trạng thái ban đầu.</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t flex justify-end gap-3" style={{ borderColor: theme.BORDER, backgroundColor: theme.SURFACE }}>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="px-6 py-3 rounded-full font-bold text-sm transition-colors hover:bg-black/5"
                style={{ color: theme.TEXT }}
              >
                Hủy
              </button>
              <button 
                onClick={saveSettings}
                className="px-8 py-3 rounded-full font-bold text-white text-sm shadow-md transition-all active:scale-95"
                style={{ backgroundColor: theme.PRIMARY }}
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 md:px-12 py-10 custom-scrollbar">
        <div className="max-w-2xl mx-auto">
          {(displayedParts || []).map((p, idx) => {
            const isLast = idx === displayedParts.length - 1;
            const isEditing = editingId === p.id;
            const isMenuOpen = activeMenuId === p.id;

            return (
              <div key={p.id} className="relative">
                {isEditing ? (
                  <div className="my-8 p-5 rounded-[20px] border animate-fadeIn" style={{ backgroundColor: theme.SURFACE, borderColor: theme.PRIMARY }}>
                    <textarea 
                      value={editValue} 
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-full bg-transparent border-none outline-none focus:ring-0 text-[14px] leading-relaxed min-h-[80px]"
                      style={{ color: theme.TEXT }}
                      autoFocus
                    />
                    <div className="flex justify-end gap-2 mt-3">
                      <button onClick={() => setEditingId(null)} className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest opacity-40" style={{ color: theme.TEXT }}>Hủy</button>
                      <button onClick={handleSaveEdit} className="px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest text-white" style={{ backgroundColor: theme.PRIMARY }}>Lưu</button>
                    </div>
                  </div>
                ) : (
                  <div className="relative">
                    <StoryPartRenderer 
                      part={p} 
                      character={character} 
                      userProfile={userProfile} 
                      isLatest={isLast} 
                      onTyped={() => setIsTypingCurrent(false)} 
                      shouldSkip={globalSkip} 
                      theme={theme} 
                      onLongPress={() => setActiveMenuId(p.id)}
                    />
                    
                    {isMenuOpen && (
                      <>
                        <div 
                          className="fixed inset-0 z-40 cursor-default" 
                          onClick={(e) => { e.stopPropagation(); setActiveMenuId(null); }}
                        />
                        <div className="absolute left-1/2 -translate-x-1/2 -top-12 z-50 flex items-center gap-1 p-1.5 rounded-full border shadow-2xl animate-storyFadeIn" style={{ backgroundColor: theme.SURFACE, borderColor: `${theme.PRIMARY}40` }}>
                          <button onClick={(e) => { e.stopPropagation(); setEditingId(p.id); setEditValue(p.content); setActiveMenuId(null); }} className="p-2.5 hover:bg-pink-50 rounded-full transition-colors" title="Sửa">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={theme.PRIMARY} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4L18.5 2.5z"></path></svg>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); handleRewind(p.id); setActiveMenuId(null); }} className="p-2.5 hover:bg-pink-50 rounded-full transition-colors" title="Tua lại">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={theme.PRIMARY} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5"></path></svg>
                          </button>
                          <button onClick={(e) => { e.stopPropagation(); onUpdateMessages(session.messages.filter(m => m.id !== p.id), session.suggestions); setActiveMenuId(null); }} className="p-2.5 hover:bg-pink-50 rounded-full transition-colors" title="Xóa">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                          </button>
                          <div className="w-px h-4 bg-pink-100 mx-1"></div>
                          <button onClick={(e) => { e.stopPropagation(); setActiveMenuId(null); }} className="p-2.5 hover:bg-gray-50 rounded-full transition-colors">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={theme.TEXT_MUTED} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
                
                {isLast && p.type !== 'dialogue_user' && !isTypingCurrent && !isProcessing && (
                  <div className="flex items-center justify-start mt-4 mb-8 gap-3">
                    <button 
                      onClick={handleRegenerate} 
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-colors hover:bg-black/5 active:scale-95" 
                      style={{ color: theme.PRIMARY }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 4 23 10 17 10"></polyline>
                        <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                      </svg>
                      Tạo lại
                    </button>
                    
                    {versions > 1 && (
                      <div className="flex items-center gap-2 px-2 py-1 rounded-full bg-white/50 backdrop-blur-sm border border-pink-100 shadow-sm animate-fadeIn">
                        <button 
                          disabled={currentVersion === 0}
                          onClick={() => handleVersionChange(lastUserMsg?.id || 'greeting', currentVersion - 1)}
                          className="p-1 disabled:opacity-20 hover:text-pink-500 transition-colors active:scale-90"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                        </button>
                        <span className="text-[9px] font-black opacity-60" style={{ color: theme.PRIMARY }}>{currentVersion + 1}/{versions}</span>
                        <button 
                          disabled={currentVersion === versions - 1}
                          onClick={() => handleVersionChange(lastUserMsg?.id || 'greeting', currentVersion + 1)}
                          className="p-1 disabled:opacity-20 hover:text-pink-500 transition-colors active:scale-90"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
          {!isTypingCurrent && (suggestions || []).length > 0 && !isProcessing && (
            <div className="flex flex-wrap gap-3 justify-center mt-12 mb-6 animate-storyFadeIn">
              {(suggestions || []).map((s, i) => <button key={i} onClick={() => handleProgressionWithQueue(s)} className="px-6 py-3 border rounded-full text-xs font-bold transition-all shadow-sm" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}>{s}</button>)}
            </div>
          )}
          {isProcessing && <div className="flex justify-center py-10 opacity-30"><div className="flex gap-1.5"><div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: theme.PRIMARY }}></div><div className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:0.2s]" style={{ backgroundColor: theme.PRIMARY }}></div><div className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:0.4s]" style={{ backgroundColor: theme.PRIMARY }}></div></div></div>}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      <footer className="p-4 md:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] backdrop-blur-2xl border-t relative z-50" style={{ backgroundColor: `${theme.SURFACE}99`, borderColor: theme.BORDER }}>
        {isTypingCurrent && <div className="absolute -top-16 left-1/2 -translate-x-1/2 z-[100]"><button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setGlobalSkip(true); }} className="px-8 py-3 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl animate-bounce active:scale-95 transition-all" style={{ backgroundColor: theme.PRIMARY }}>Bỏ qua (Skip)</button></div>}
        
        <div className="max-w-xl mx-auto flex flex-col gap-2">
          <div className="flex items-center gap-3 p-1.5 rounded-full border shadow-sm transition-all" style={{ backgroundColor: `${theme.SURFACE}E6`, borderColor: theme.BORDER }}>
            <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleProgressionWithQueue(inputValue)} placeholder={isTypingCurrent ? "Đang gõ chữ..." : "Bạn làm gì tiếp theo?..."} disabled={isProcessing || isTypingCurrent} className="flex-1 px-6 py-3 bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-transparent text-base font-bold disabled:opacity-30" style={{ color: theme.TEXT, outline: 'none', boxShadow: 'none' }} />
            <button onClick={() => handleProgressionWithQueue(inputValue)} disabled={!inputValue.trim() || isProcessing || isTypingCurrent} className="w-10 h-10 shrink-0 flex items-center justify-center rounded-full text-white shadow-md disabled:opacity-20 transition-all active:scale-90 outline-none focus:outline-none" style={{ backgroundColor: theme.PRIMARY }}><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg></button>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default StoryMode;
