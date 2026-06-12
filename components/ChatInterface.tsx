
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { toast } from 'sonner';
import { CharacterProfile, Message, MessageType, UserProfile, ChatSession, Theme } from '../types';
import { COLORS, SHOP_ITEMS, ShopItem, getRelationshipStage, getAffectionProgress } from '../constants';
import { getCharacterResponse, generateSpeech } from '../geminiService';
import { StickerPicker } from './StickerPicker';
import { Sticker } from '../stickers';

interface ChatInterfaceProps {
  character: CharacterProfile;
  userProfile?: UserProfile;
  session: ChatSession | null;
  onUpdateMessages: (messages: Message[], suggestions?: string[], metadata?: Record<string, any>) => void;
  onUpdateCharacter: (id: string, updates: Partial<CharacterProfile>) => void;
  onUpdateBalance: (amount: number) => void;
  onBack: () => void;
  onOpenMenu: () => void;
  isSearchOpen: boolean;
  onToggleSearch: (open: boolean) => void;
  isRenameModalOpen: boolean;
  onToggleRenameModal: (open: boolean) => void;
  theme: Theme;
  aiModel: string;
  setAiModel: (model: string) => void;
  characterRules?: string;
  worldbook?: string;
}

const Icons = {
  Gift: ({ theme }: { theme: Theme }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.PRIMARY }}>
      <polyline points="20 12 20 22 4 22 4 12"></polyline>
      <rect x="2" y="7" width="20" height="5"></rect>
      <line x1="12" y1="22" x2="12" y2="7"></line>
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"></path>
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"></path>
    </svg>
  ),
  Sticker: ({ theme }: { theme: Theme }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.PRIMARY }}>
      <path d="M16 13h2"></path>
      <path d="M16 17h2"></path>
      <path d="M20 11V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path>
      <path d="M8 13h2"></path>
      <path d="M8 17h2"></path>
    </svg>
  ),
  Smiley: ({ theme }: { theme: Theme }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.PRIMARY }}>
      <circle cx="12" cy="12" r="10"></circle>
      <path d="M8 14s1.5 2 4 2 4-2 4-2"></path>
      <line x1="9" y1="9" x2="9.01" y2="9"></line>
      <line x1="15" y1="9" x2="15.01" y2="9"></line>
    </svg>
  ),
  Image: ({ theme }: { theme: Theme }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.PRIMARY }}>
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
      <circle cx="8.5" cy="8.5" r="1.5"></circle>
      <polyline points="21 15 16 10 5 21"></polyline>
    </svg>
  ),
  PaperPlane: ({ theme }: { theme: Theme }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'white' }}>
      <line x1="22" y1="2" x2="11" y2="13"></line>
      <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
    </svg>
  ),
  ChevronLeft: ({ theme }: { theme: Theme }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.PRIMARY }}>
      <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
  ),
  Menu: ({ theme }: { theme: Theme }) => (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: theme.TEXT_MUTED }}>
      <line x1="3" y1="12" x2="21" y2="12"></line>
      <line x1="3" y1="6" x2="21" y2="6"></line>
      <line x1="3" y1="18" x2="21" y2="18"></line>
    </svg>
  ),
  Play: ({ theme, color }: { theme: Theme, color?: string }) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: color || theme.PRIMARY }}>
      <polygon points="5 3 19 12 5 21 5 3"></polygon>
    </svg>
  ),
  Loader: ({ theme, color }: { theme: Theme, color?: string }) => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin" style={{ color: color || theme.PRIMARY }}>
      <line x1="12" y1="2" x2="12" y2="6"></line>
      <line x1="12" y1="18" x2="12" y2="22"></line>
      <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"></line>
      <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"></line>
      <line x1="2" y1="12" x2="6" y2="12"></line>
      <line x1="18" y1="12" x2="22" y2="12"></line>
      <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"></line>
      <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"></line>
    </svg>
  )
};

let globalAudioContext: AudioContext | null = null;

const playAudio = async (base64Audio: string) => {
  try {
    const binaryString = window.atob(base64Audio);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const int16Array = new Int16Array(bytes.buffer);
    const float32Array = new Float32Array(int16Array.length);
    for (let i = 0; i < int16Array.length; i++) {
      float32Array[i] = int16Array[i] / 32768.0;
    }

    if (!globalAudioContext) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      globalAudioContext = new AudioContextClass();
    }
    if (globalAudioContext.state === 'suspended') {
      await globalAudioContext.resume();
    }

    const audioBuffer = globalAudioContext.createBuffer(1, float32Array.length, 24000);
    audioBuffer.getChannelData(0).set(float32Array);

    const source = globalAudioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(globalAudioContext.destination);
    source.start();
  } catch (error) {
    console.error("Error playing audio:", error);
  }
};

const formatMessageTime = (ts: number): string => {
  const d = new Date(ts);
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  return `${h}:${m}`;
};

const formatDateDivider = (timestamp: number): string => {
  const d = new Date(timestamp);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  const weekday = d.toLocaleDateString('vi-VN', { weekday: 'long' });
  return `${weekday}, ${day}/${month}/${year}`;
};

const isNewDay = (currentMs: number, previousMs: number | null): boolean => {
  if (previousMs === null) return true;
  const currentDate = new Date(currentMs);
  const previousDate = new Date(previousMs);
  return (
    currentDate.getDate() !== previousDate.getDate() ||
    currentDate.getMonth() !== previousDate.getMonth() ||
    currentDate.getFullYear() !== previousDate.getFullYear()
  );
};

const GiftSelectorModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  balance: number;
  onSelect: (item: ShopItem) => void;
  theme: Theme;
}> = ({ isOpen, onClose, balance, onSelect, theme }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fadeIn">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden animate-slideUp border" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
        <div className="p-6 border-b flex items-center justify-between" style={{ borderColor: theme.BORDER }}>
          <div>
            <h3 className="text-lg font-black tracking-tight" style={{ color: theme.TEXT }}>Tặng quà cho cô ấy</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: theme.ACCENT }}>Số dư: {balance} 🍫</p>
          </div>
          <button onClick={onClose} className="w-10 h-10 flex items-center justify-center rounded-full transition-colors" style={{ backgroundColor: theme.SURFACE, color: theme.TEXT_MUTED }}>✕</button>
        </div>
        <div className="p-6 max-h-[60vh] overflow-y-auto custom-scrollbar grid grid-cols-2 gap-4">
          {SHOP_ITEMS.map((item) => (
            <button
              key={item.id}
              disabled={balance < item.price}
              onClick={() => onSelect(item)}
              className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center text-center gap-2 group ${
                balance >= item.price 
                  ? 'hover:shadow-lg' 
                  : 'opacity-40 grayscale'
              }`}
              style={{ 
                backgroundColor: balance >= item.price ? theme.CARD_BG : theme.SURFACE,
                borderColor: balance >= item.price ? theme.BORDER : 'transparent'
              }}
            >
              <span className="text-3xl group-hover:scale-110 transition-transform">{item.icon}</span>
              <div className="text-[11px] font-black truncate w-full" style={{ color: theme.TEXT }}>{item.name}</div>
              <div className="text-[10px] font-black" style={{ color: theme.PRIMARY }}>{item.price} 🍫</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  character, 
  userProfile, 
  session, 
  onUpdateMessages,
  onUpdateCharacter, 
  onUpdateBalance,
  onBack, 
  onOpenMenu,
  isSearchOpen,
  onToggleSearch,
  isRenameModalOpen,
  onToggleRenameModal,
  theme,
  aiModel,
  setAiModel,
  characterRules,
  worldbook
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isStickerPickerOpen, setIsStickerPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newNickname, setNewNickname] = useState(character.name);
  const [tokenUsage, setTokenUsage] = useState(() => parseInt(localStorage.getItem('aetheria_total_tokens') || '0', 10));

  useEffect(() => {
    const handleTokenUpdate = (e: CustomEvent) => {
      setTokenUsage(e.detail);
    };
    window.addEventListener('aetheria_token_update', handleTokenUpdate as EventListener);
    return () => window.removeEventListener('aetheria_token_update', handleTokenUpdate as EventListener);
  }, []);

  useEffect(() => {
    setNewNickname(character.name);
  }, [character.id]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isDispatchingRef = useRef(false);
  const pressTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handlePressStart = (msgId: string) => {
    pressTimerRef.current = setTimeout(() => {
      setSelectedMessageId(msgId);
    }, 500);
  };

  const handlePressEnd = () => {
    if (pressTimerRef.current) {
      clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const handleContextMenu = (e: React.MouseEvent, msgId: string) => {
    e.preventDefault();
    setSelectedMessageId(msgId);
  };

  useEffect(() => {
    if (scrollContainerRef.current) {
      const { scrollHeight, clientHeight } = scrollContainerRef.current;
      scrollContainerRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior: 'smooth'
      });
    }
  }, [session?.messages, isTyping, isStickerPickerOpen]);

  const handleSend = async () => {
    const text = inputValue.trim();
    if (!text || !character || !session || isDispatchingRef.current) return;

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      role: 'user',
      type: MessageType.TEXT,
      content: text,
      timestamp: Date.now()
    };

    const newHistory = [...(session.messages || []), userMessage];
    onUpdateMessages(newHistory, []); // Clear suggestions
    setInputValue('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    
    handleBotResponse(newHistory);
  };

  const handleUnsend = (msgId: string) => {
    if (!session || !session.messages) return;
    const msgIndex = session.messages.findIndex(m => m.id === msgId);
    if (msgIndex === -1) return;

    let nextUserIndex = session.messages.findIndex((m, idx) => idx > msgIndex && m.role === 'user');
    if (nextUserIndex === -1) nextUserIndex = session.messages.length;

    const newHistory = [
      ...session.messages.slice(0, msgIndex),
      ...session.messages.slice(nextUserIndex)
    ];
    onUpdateMessages(newHistory, session.suggestions, session.metadata);
  };

  const handlePlayAudio = async (msg: Message) => {
    if (msg.metadata?.audio) {
      playAudio(msg.metadata.audio);
      return;
    }

    if (!session || !session.messages) return;

    const newHistory = session.messages.map(m => 
      m.id === msg.id ? { ...m, metadata: { ...m.metadata, isAudioLoading: true } } : m
    );
    onUpdateMessages(newHistory, session.suggestions, session.metadata);

    try {
      let voiceName = 'Kore';
      if (character.gender.toLowerCase().includes('nam')) {
        voiceName = 'Puck';
      } else if (character.gender.toLowerCase().includes('nữ')) {
        voiceName = 'Kore';
      }

      const base64Audio = await generateSpeech(msg.content, voiceName);
      if (base64Audio) {
        const updatedHistory = session.messages.map(m => 
          m.id === msg.id ? { ...m, metadata: { ...m.metadata, audio: base64Audio, isAudioLoading: false } } : m
        );
        onUpdateMessages(updatedHistory, session.suggestions, session.metadata);
        playAudio(base64Audio);
      } else {
        const errorHistory = session.messages.map(m => 
          m.id === msg.id ? { ...m, metadata: { ...m.metadata, isAudioLoading: false } } : m
        );
        onUpdateMessages(errorHistory, session.suggestions, session.metadata);
      }
    } catch (error) {
      const errorHistory = session.messages.map(m => 
        m.id === msg.id ? { ...m, metadata: { ...m.metadata, isAudioLoading: false } } : m
      );
      onUpdateMessages(errorHistory, session.suggestions, session.metadata);
    }
  };

  const handleSelectSticker = (sticker: Sticker) => {
    if (!session) return;
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      role: 'user',
      type: MessageType.STICKER,
      content: sticker.url,
      timestamp: Date.now(),
      metadata: { meaning: sticker.meaning }
    };
    onUpdateMessages([...(session.messages || []), newMessage], session.suggestions, session.metadata);
    setIsStickerPickerOpen(false);
    
    // Trigger AI response for sticker
    handleBotResponse([...(session.messages || []), newMessage]);
  };

  const handleSendImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!session || !e.target.files?.[0]) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      const newMessage: Message = {
        id: `msg-${Date.now()}`,
        sender: 'user',
        role: 'user',
        type: MessageType.IMAGE,
        content: url,
        timestamp: Date.now()
      };
      onUpdateMessages([...(session.messages || []), newMessage], session.suggestions, session.metadata);
      handleBotResponse([...(session.messages || []), newMessage]);
    };
    reader.readAsDataURL(file);
  };

  const handleRegenerate = async () => {
    if (!session || !character || !userProfile || isDispatchingRef.current || !session.messages) return;
    
    // Tìm tin nhắn user cuối cùng
    const lastUserIndex = [...(session.messages || [])].reverse().findIndex(m => m.role === 'user');
    
    if (lastUserIndex === -1) {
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
      
      const newMetadata = {
        ...session.metadata,
        greetingVersions: updatedVersions,
        currentGreetingVersionIndex: updatedVersions.length
      };

      onUpdateMessages([], [], newMetadata);
      handleBotResponse([], true, newMetadata);
      return;
    }
    
    const actualUserIndex = (session.messages || []).length - 1 - lastUserIndex;
    const lastUserMsg = (session.messages || [])[actualUserIndex];
    
    // Lưu các phản hồi hiện tại vào versions của user message
    const currentResponses = (session.messages || []).slice(actualUserIndex + 1);
    const currentVersions = lastUserMsg.metadata?.turnVersions || [];
    const currentVersionIndex = lastUserMsg.metadata?.currentVersionIndex || 0;
    
    let updatedVersions = [...currentVersions];
    if (updatedVersions.length === 0) {
      updatedVersions.push(currentResponses);
    } else {
      updatedVersions[currentVersionIndex] = currentResponses;
    }
    
    const newHistory = (session.messages || []).slice(0, actualUserIndex + 1);
    
    newHistory[actualUserIndex] = {
      ...lastUserMsg,
      metadata: {
        ...lastUserMsg.metadata,
        turnVersions: updatedVersions,
        currentVersionIndex: updatedVersions.length
      }
    };
    
    onUpdateMessages(newHistory, []);
    handleBotResponse(newHistory, true);
  };

  const handleContinueSpeaking = async () => {
    if (!session || !character || !userProfile || isDispatchingRef.current || !session.messages) return;
    handleBotResponse(session.messages, false, undefined, true);
  };

  const handleVersionChange = (msgId: string, versionIndex: number) => {
    if (!session || !session.messages) return;
    
    if (msgId === 'greeting') {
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
      
      onUpdateMessages(versionMessages, session.suggestions, {
        ...session.metadata,
        greetingVersions: updatedVersions,
        currentGreetingVersionIndex: versionIndex
      });
      return;
    }
    
    const msgIndex = session.messages.findIndex(m => m.id === msgId);
    if (msgIndex === -1) return;
    
    const userMsg = session.messages[msgIndex];
    const versions = userMsg.metadata?.turnVersions || [];
    
    if (versionIndex < 0 || versionIndex >= versions.length) return;
    
    const currentResponses = session.messages.slice(msgIndex + 1);
    const currentVersionIndex = userMsg.metadata?.currentVersionIndex || 0;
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

    const newHistory = [
      ...session.messages.slice(0, msgIndex),
      {
        ...userMsg,
        metadata: {
          ...userMsg.metadata,
          turnVersions: updatedVersions,
          currentVersionIndex: versionIndex
        }
      },
      ...versionMessages
    ];
    
    onUpdateMessages(newHistory, session.suggestions);
  };

  const handleBotResponse = async (history: Message[], isRegenerating: boolean = false, customMetadata?: Record<string, any>, isContinuation: boolean = false) => {
    if (!character || !userProfile || isDispatchingRef.current) return;
    setIsTyping(true);
    isDispatchingRef.current = true;

    try {
      let historyForAI = [...history];
      if (isRegenerating) {
        const lastUserIndex = [...historyForAI].reverse().findIndex(m => m.role === 'user');
        if (lastUserIndex !== -1) {
          const actualIndex = historyForAI.length - 1 - lastUserIndex;
          historyForAI[actualIndex] = {
            ...historyForAI[actualIndex],
            content: historyForAI[actualIndex].content + " (Hãy đưa ra một phản hồi khác biệt so với trước đó)"
          };
        }
      } else if (isContinuation) {
        const continuationNudge: Message = {
          id: `msg-${Date.now()}-nudge`,
          sender: 'user',
          role: 'user',
          type: MessageType.TEXT,
          content: "(Người dùng đang im lặng / bận rộn chưa kịp trả lời hoặc bí bách từ ngữ. Hãy tiếp tục trò chuyện bằng cách nhắn tin tiếp theo để dẫn dắt, gợi mở chủ đề câu chuyện hoặc chia sẻ thêm về những gì bạn đang nghĩ nhé. Giữ phong thái tự nhiên.)",
          timestamp: Date.now()
        };
        historyForAI = [...historyForAI, continuationNudge];
      }

      let response;
      try {
        const customPrompt = [
          characterRules ? `[QUY TẮC NHÂN VẬT]:\n${characterRules}` : '',
          worldbook ? `[BỐI CẢNH LOREBOOK / WORLDBOOK]:\n${worldbook}` : ''
        ].filter(Boolean).join('\n\n');

        response = await getCharacterResponse(character, historyForAI, userProfile, false, {
          systemPrompt: customPrompt
        });
        
        if (response?.isQuotaError) {
          const busyMsg = response.messages?.[0] || `${character.name} hiện tại đang bận, hãy liên lạc sau nhé.`;
          const sysMessage: Message = {
            id: `msg-${Date.now()}-quota`,
            sender: 'system',
            role: 'bot',
            type: MessageType.SYSTEM,
            content: `[Hệ thống: ${busyMsg}]`,
            timestamp: Date.now()
          };
          onUpdateMessages([...history, sysMessage], [], customMetadata);
          toast.error("Đã hết lượt dùng miễn phí cho model này.");
          return;
        } else if (response?.isError) {
          toast.error("Có lỗi xảy ra khi kết nối với AI.");
        }
      } catch (error: any) {
        console.error(error);
        toast.error("Có lỗi xảy ra khi xử lý tin nhắn.");
        setIsTyping(false);
        isDispatchingRef.current = false;
        return;
      }

      if (response?.messages && Array.isArray(response.messages)) {
        let currentLocalHistory = [...history];
        const newSuggestions = response.suggestions || [];

        for (let i = 0; i < response.messages.length; i++) {
          const msgText = response.messages[i];
          setIsTyping(true);
          await new Promise(r => setTimeout(r, 100 + Math.min(msgText.length * 1.5, 300)));
          
          const botMessage: Message = {
            id: `msg-${Date.now()}-${i}`,
            sender: character.id,
            role: 'bot',
            type: MessageType.TEXT,
            content: msgText,
            timestamp: Date.now()
          };
          
          currentLocalHistory = [...currentLocalHistory, botMessage];
          onUpdateMessages(currentLocalHistory, i === response.messages.length - 1 ? newSuggestions : [], customMetadata);
          setIsTyping(false);
          await new Promise(r => setTimeout(r, 200));
        }

        if (response.systemMessage) {
          const sysMessage: Message = {
            id: `msg-${Date.now()}-sys`,
            sender: 'system',
            role: 'bot',
            type: MessageType.SYSTEM,
            content: response.systemMessage,
            timestamp: Date.now()
          };
          currentLocalHistory = [...currentLocalHistory, sysMessage];
          onUpdateMessages(currentLocalHistory, newSuggestions, customMetadata);
        }

        onUpdateCharacter(character.id, {
          affection: character.affection + (response?.statUpdates?.affectionChange || 0)
        });
      }
    } catch (err) {
      console.error("Bot Response Error:", err);
      const errorMsg: Message = {
        id: `msg-${Date.now()}-err`,
        sender: 'system',
        role: 'bot',
        type: MessageType.SYSTEM,
        content: "[Lỗi hệ thống: Không thể kết nối AI. Hãy kiểm tra API Key hoặc đổi Model trong Cài đặt AI.]",
        timestamp: Date.now()
      };
      onUpdateMessages([...history, errorMsg], [], customMetadata);
    } finally {
      setIsTyping(false);
      isDispatchingRef.current = false;
    }
  };

  const handleSendGift = async (item: ShopItem) => {
    if (!character || !session || !userProfile || userProfile.balance < item.price || isDispatchingRef.current) return;
    setIsGiftModalOpen(false);
    isDispatchingRef.current = true;

    const giftMessage: Message = {
      id: `gift-${Date.now()}`,
      sender: 'user',
      role: 'user',
      type: MessageType.GIFT,
      content: item.name,
      timestamp: Date.now(),
      metadata: { giftIcon: item.icon, giftPrice: item.price }
    };

    const newHistory = [...(session.messages || []), giftMessage];
    onUpdateMessages(newHistory);
    
    // Update User Balance
    onUpdateBalance(-item.price);
    
    // Update Character Affection
    const gain = item.affectionGain || 1;
    
    onUpdateCharacter(character.id, {
      affection: character.affection + gain
    });
    setIsTyping(true);

    try {
      const customPrompt = [
        characterRules ? `[QUY TẮC NHÂN VẬT]:\n${characterRules}` : '',
        worldbook ? `[BỐI CẢNH LOREBOOK / WORLDBOOK]:\n${worldbook}` : ''
      ].filter(Boolean).join('\n\n');

      const response = await getCharacterResponse(character, newHistory, userProfile, false, {
        systemPrompt: customPrompt
      });
      
      if (response?.isQuotaError) {
        const busyMsg = response.messages?.[0] || `${character.name} hiện tại đang bận, hãy liên lạc sau nhé.`;
        const sysMessage: Message = {
          id: `msg-${Date.now()}-quota`,
          sender: 'system',
          role: 'bot',
          type: MessageType.SYSTEM,
          content: `[Hệ thống: ${busyMsg}]`,
          timestamp: Date.now()
        };
        onUpdateMessages([...newHistory, sysMessage]);
        toast.error("Đã hết lượt dùng miễn phí cho model này.");
        return;
      } else if (response?.isError) {
        toast.error("Có lỗi xảy ra khi kết nối với AI.");
      }

      if (response?.messages && Array.isArray(response.messages)) {
        let currentLocalHistory = [...newHistory];
        for (let i = 0; i < response.messages.length; i++) {
          const msgText = response.messages[i];
          setIsTyping(true);
          await new Promise(r => setTimeout(r, 300 + (msgText.length * 5)));
          const botMessage: Message = {
            id: `msg-${Date.now()}-${i}`, sender: character.id, role: 'bot', type: MessageType.TEXT, content: msgText, timestamp: Date.now()
          };
          currentLocalHistory = [...currentLocalHistory, botMessage];
          onUpdateMessages(currentLocalHistory);
          setIsTyping(false);
        }

        if (response.systemMessage) {
          const sysMessage: Message = {
            id: `msg-${Date.now()}-sys`,
            sender: 'system',
            role: 'bot',
            type: MessageType.SYSTEM,
            content: response.systemMessage,
            timestamp: Date.now()
          };
          currentLocalHistory = [...currentLocalHistory, sysMessage];
          onUpdateMessages(currentLocalHistory);
        }
      }
    } catch (err) {
      console.error("Gift execution error:", err);
      const errorMsg: Message = {
        id: `msg-${Date.now()}-err`,
        sender: 'system',
        role: 'bot',
        type: MessageType.SYSTEM,
        content: "[Lỗi hệ thống: Không thể kết nối AI. Hãy kiểm tra API Key hoặc đổi Model trong Cài đặt AI.]",
        timestamp: Date.now()
      };
      onUpdateMessages([...newHistory, errorMsg]);
    } finally {
      setIsTyping(false);
      isDispatchingRef.current = false;
    }
  };

  const handleRename = () => {
    if (newNickname.trim()) {
      onUpdateCharacter(character.id, { name: newNickname.trim() });
      onToggleRenameModal(false);
    }
  };

  const filteredMessages = useMemo(() => {
    if (!session?.messages) return [];
    if (!searchQuery.trim()) return session.messages;
    return session.messages.filter(m => 
      m.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [session?.messages, searchQuery]);

  if (!session) return null;

  const lastUserMsg = session?.messages ? [...(session.messages || [])].reverse().find(m => m.role === 'user') : null;
  const versions = lastUserMsg ? (lastUserMsg.metadata?.turnVersions?.length || 0) : (session?.metadata?.greetingVersions?.length || 0);
  const currentVersion = lastUserMsg ? (lastUserMsg.metadata?.currentVersionIndex || 0) : (session?.metadata?.currentGreetingVersionIndex || 0);
  const isLastMessageAssistant = session && session.messages && session.messages.length > 0 && session.messages[session.messages.length - 1].role === 'bot';

  return (
    <div className="w-full h-full flex flex-col overflow-hidden" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 w-full px-4 border-b backdrop-blur-md z-20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)', paddingBottom: '0.75rem', backgroundColor: `${theme.BACKGROUND}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-colors" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
              <Icons.ChevronLeft theme={theme} />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full border overflow-hidden" style={{ borderColor: theme.BORDER, backgroundColor: theme.SURFACE }}>
                <img src={character.avatar || undefined} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col">
                <h2 className="text-sm font-black" style={{ color: theme.TEXT }}>{character.name}</h2>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-bold uppercase tracking-widest" style={{ color: theme.ACCENT }}>Trực tuyến</span>
                  <span className="text-[8px] font-bold uppercase tracking-widest opacity-50" style={{ color: theme.TEXT_MUTED }}>• {tokenUsage.toLocaleString()} tokens</span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSearchOpen && (
              <div className="flex items-center gap-2 animate-fadeIn">
                <div className="flex-1 max-w-[150px]">
                  <input 
                    autoFocus
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm tin nhắn..."
                    className="w-full px-3 py-1.5 rounded-full border text-[10px] font-bold outline-none"
                    style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.TEXT }}
                  />
                </div>
                <button 
                  onClick={() => { setSearchQuery(''); onToggleSearch(false); }}
                  className="w-6 h-6 flex items-center justify-center rounded-full"
                  style={{ color: theme.TEXT_MUTED, backgroundColor: `${theme.TEXT_MUTED}1A` }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M18 6L6 18M6 6l12 12"/></svg>
                </button>
              </div>
            )}
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full border shadow-sm mr-1" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: `${theme.PRIMARY}33` }}>
              <span className="text-sm">🍫</span>
              <span className="text-xs font-black" style={{ color: theme.PRIMARY }}>{userProfile.balance}</span>
            </div>
            <button onClick={() => setIsGiftModalOpen(true)} className="w-10 h-10 flex items-center justify-center rounded-full transition-colors shadow-sm" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}><Icons.Gift theme={theme} /></button>
            <button onClick={onOpenMenu} className="w-10 h-10 flex items-center justify-center transition-colors" style={{ color: theme.TEXT_MUTED }}><Icons.Menu theme={theme} /></button>
          </div>
        </div>
      </header>

      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-6 custom-scrollbar" style={{ backgroundColor: `${theme.TEXT}05` }} onClick={() => setSelectedMessageId(null)}>
        {filteredMessages.map((msg, index) => {
          const isUser = msg.role === 'user';
          const isGift = msg.type === MessageType.GIFT;
          const isSystem = msg.type === MessageType.SYSTEM;
          const isSticker = msg.type === MessageType.STICKER;
          const prevMsg = (index > 0 && session.messages) ? session.messages[index - 1] : null;
          const showDivider = isNewDay(msg.timestamp, prevMsg ? prevMsg.timestamp : null);

          return (
            <React.Fragment key={msg.id}>
              {showDivider && (
                <div className="flex items-center justify-center my-10 animate-fadeIn">
                   <div className="h-px flex-1" style={{ backgroundColor: theme.BORDER }}></div>
                   <div className="px-6 py-2 border rounded-full shadow-sm mx-4" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                      <span className="text-[9px] font-black uppercase tracking-[0.2em]" style={{ color: theme.TEXT_MUTED }}>
                        {formatDateDivider(msg.timestamp)}
                      </span>
                   </div>
                   <div className="h-px flex-1" style={{ backgroundColor: theme.BORDER }}></div>
                </div>
              )}
              {isGift ? (
                <div className="flex flex-col items-center my-8 animate-fadeIn">
                   <div className="relative p-6 border rounded-[2.5rem] shadow-sm text-center" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
                      <span className="text-5xl mb-3 block animate-bounce">{msg.metadata?.giftIcon || '🎁'}</span>
                      <div className="text-[10px] font-black uppercase tracking-[0.3em] mb-1" style={{ color: theme.PRIMARY }}>Đã tặng {msg.content}</div>
                      <div className="text-[8px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>{formatMessageTime(msg.timestamp)}</div>
                   </div>
                </div>
              ) : isSystem ? (
                <div className="flex flex-col items-center my-4 animate-fadeIn">
                   <div className="px-4 py-2 border rounded-full shadow-sm text-center" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: theme.PRIMARY }}>
                      <span className="text-[11px] font-bold" style={{ color: theme.TEXT }}>{msg.content}</span>
                   </div>
                </div>
              ) : isSticker ? (
                <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-6 animate-fadeIn`}>
                  <div className="text-6xl py-2 select-none transform transition-transform hover:scale-110 active:scale-95 cursor-default">
                    {msg.content}
                  </div>
                </div>
              ) : (
                <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} mb-6 animate-fadeIn relative`}>
                  {selectedMessageId === msg.id && isUser && (
                    <div className="absolute top-[-36px] right-0 z-10 animate-fadeIn">
                      <button 
                        onClick={(e) => { e.stopPropagation(); handleUnsend(msg.id); setSelectedMessageId(null); }} 
                        className="px-3 py-1.5 rounded-xl shadow-lg text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-1.5 transition-transform active:scale-95"
                        style={{ backgroundColor: '#EF4444' }}
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 6h18m-2 0v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6m3 0V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                        Thu hồi
                      </button>
                    </div>
                  )}
                  <div 
                    className={`px-4 py-3 text-[15px] font-medium shadow-sm transition-transform ${isUser ? 'rounded-[20px_20px_4px_20px] cursor-pointer active:scale-[0.98]' : 'rounded-[20px_20px_20px_4px] border'}`} 
                    style={{ 
                      backgroundColor: isUser ? theme.PRIMARY : theme.CARD_BG, 
                      color: isUser ? '#FFFFFF' : theme.TEXT,
                      borderColor: isUser ? 'transparent' : theme.BORDER
                    }}
                    onTouchStart={() => isUser && handlePressStart(msg.id)}
                    onTouchEnd={handlePressEnd}
                    onTouchMove={handlePressEnd}
                    onMouseDown={() => isUser && handlePressStart(msg.id)}
                    onMouseUp={handlePressEnd}
                    onMouseLeave={handlePressEnd}
                    onContextMenu={(e) => isUser && handleContextMenu(e, msg.id)}
                  >
                    {msg.content}
                  </div>
                  <div className={`flex items-center gap-2 mt-1 ${isUser ? 'mr-2' : 'ml-2'}`}>
                    <span className="text-[9px] font-bold uppercase" style={{ color: theme.TEXT_MUTED }}>
                      {formatMessageTime(msg.timestamp)}
                    </span>
                    {!isUser && msg.type === MessageType.TEXT && (
                      <button 
                        onClick={() => handlePlayAudio(msg)}
                        disabled={msg.metadata?.isAudioLoading}
                        className="w-5 h-5 flex items-center justify-center rounded-full transition-colors hover:bg-black/5 active:scale-95 disabled:opacity-50"
                        style={{ color: theme.PRIMARY }}
                      >
                        {msg.metadata?.isAudioLoading ? (
                          <Icons.Loader theme={theme} color={theme.PRIMARY} />
                        ) : (
                          <Icons.Play theme={theme} color={theme.PRIMARY} />
                        )}
                      </button>
                    )}
                    {!isUser && index === filteredMessages.length - 1 && !isTyping && (
                      <div className="flex items-center gap-2 ml-2">
                        <button 
                          onClick={handleRegenerate} 
                          className="flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-colors hover:bg-black/5 active:scale-95" 
                          style={{ color: theme.PRIMARY }}
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="23 4 23 10 17 10"></polyline>
                            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
                          </svg>
                          Tạo lại
                        </button>
                        <button 
                          onClick={handleContinueSpeaking} 
                          className="flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest transition-colors hover:bg-black/5 active:scale-95" 
                          style={{ color: theme.PRIMARY }}
                          title="Đối phương tự nói tiếp khi bạn bí lời"
                        >
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                            <polyline points="12 5 19 12 12 19"></polyline>
                          </svg>
                          Nói tiếp
                        </button>
                        {versions > 1 && (
                          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/50 backdrop-blur-sm border shadow-sm" style={{ borderColor: `${theme.PRIMARY}33` }}>
                            <button 
                              disabled={currentVersion === 0}
                              onClick={() => handleVersionChange(lastUserMsg?.id || 'greeting', currentVersion - 1)}
                              className="p-0.5 disabled:opacity-20 hover:text-pink-500 transition-colors active:scale-90"
                            >
                              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                            </button>
                            <span className="text-[8px] font-black opacity-60" style={{ color: theme.PRIMARY }}>{currentVersion + 1}/{versions}</span>
                            <button 
                              disabled={currentVersion === versions - 1}
                              onClick={() => handleVersionChange(lastUserMsg?.id || 'greeting', currentVersion + 1)}
                              className="p-0.5 disabled:opacity-20 hover:text-pink-500 transition-colors active:scale-90"
                            >
                              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </React.Fragment>
          );
        })}
        {isTyping && (
          <div className="flex items-center gap-2 mb-6">
            <div className="px-4 py-2 rounded-2xl border flex gap-1.5 shadow-sm" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
              <div className="w-1.5 h-1.5 rounded-full animate-bounce" style={{ backgroundColor: theme.PRIMARY }}></div>
              <div className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:0.2s]" style={{ backgroundColor: theme.PRIMARY }}></div>
              <div className="w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:0.4s]" style={{ backgroundColor: theme.PRIMARY }}></div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {!isTyping && session.suggestions && session.suggestions.length > 0 && (
        <div className="px-4 py-2 flex flex-wrap gap-2 justify-center animate-fadeIn">
          {session.suggestions.map((suggestion, i) => (
            <button
              key={i}
              onClick={() => {
                setInputValue(suggestion);
                handleSend();
              }}
              className="px-4 py-1.5 rounded-full border text-[11px] font-bold transition-all active:scale-95 shadow-sm"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.PRIMARY }}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      <footer className="border-t pb-[calc(env(safe-area-inset-bottom))] flex flex-col" style={{ backgroundColor: theme.BACKGROUND, borderColor: theme.BORDER }}>
        <div className="px-4 py-3 flex items-end gap-2">
          <div className="flex-1 flex items-end gap-2 px-4 py-2 rounded-[2rem] border shadow-inner min-h-[48px]" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }}>
            <textarea 
              ref={textareaRef}
              value={inputValue} 
              onChange={(e) => {
                setInputValue(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
              }} 
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  // On desktop, Enter sends. On mobile, Enter adds new line.
                  if (window.innerWidth > 768) {
                    e.preventDefault();
                    handleSend();
                  }
                }
              }} 
              placeholder="Gửi tin nhắn..." 
              className="flex-1 bg-transparent border-none outline-none focus:outline-none focus:ring-0 focus:border-transparent text-base font-bold py-1.5 resize-none custom-scrollbar" 
              style={{ color: theme.TEXT, outline: 'none', boxShadow: 'none', minHeight: '24px', maxHeight: '120px' }} 
              rows={1}
            />
            <div className="flex items-center gap-1 shrink-0 pb-1">
              <button 
                onClick={() => setIsStickerPickerOpen(!isStickerPickerOpen)} 
                className={`w-8 h-8 flex items-center justify-center rounded-full transition-all ${isStickerPickerOpen ? 'scale-110' : ''}`} 
                style={{ color: isStickerPickerOpen ? theme.PRIMARY : theme.TEXT_MUTED, backgroundColor: isStickerPickerOpen ? `${theme.PRIMARY}1A` : 'transparent' }}
              >
                <Icons.Smiley theme={theme} />
              </button>
              <button 
                onClick={() => imageInputRef.current?.click()} 
                className="w-8 h-8 flex items-center justify-center rounded-full transition-colors hover:bg-black/5" 
                style={{ color: theme.PRIMARY }}
              >
                <Icons.Image theme={theme} />
              </button>
            </div>
            <input type="file" ref={imageInputRef} onChange={handleSendImage} accept="image/*" className="hidden" />
          </div>
          <button 
            onClick={handleSend} 
            disabled={!inputValue.trim() || isTyping} 
            className="w-11 h-11 mb-1 shrink-0 flex items-center justify-center rounded-full text-white disabled:opacity-30 transition-all active:scale-90 shadow-md outline-none focus:outline-none" 
            style={{ backgroundColor: theme.PRIMARY }}
          >
            <div className="translate-x-[-1px] translate-y-[1px]">
              <Icons.PaperPlane theme={theme} />
            </div>
          </button>
        </div>
        
        <StickerPicker theme={theme} onSelect={handleSelectSticker} isOpen={isStickerPickerOpen} />
      </footer>
      <GiftSelectorModal isOpen={isGiftModalOpen} onClose={() => setIsGiftModalOpen(false)} balance={userProfile?.balance || 0} onSelect={handleSendGift} theme={theme} />
      
      {isRenameModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 animate-fadeIn">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => onToggleRenameModal(false)} />
          <div className="relative w-full max-w-sm p-8 rounded-[2.5rem] shadow-2xl animate-slideUp border" style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER }}>
            <h3 className="text-xl font-black mb-6" style={{ color: theme.TEXT }}>Đổi biệt danh</h3>
            <input 
              type="text" 
              value={newNickname}
              onChange={(e) => setNewNickname(e.target.value)}
              placeholder="Nhập biệt danh mới..."
              className="w-full px-6 py-4 rounded-2xl border-2 mb-6 font-bold outline-none"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.TEXT }}
            />
            <div className="flex gap-3">
              <button onClick={() => onToggleRenameModal(false)} className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px]" style={{ backgroundColor: theme.SURFACE, color: theme.TEXT_MUTED }}>Hủy</button>
              <button onClick={handleRename} className="flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] text-white" style={{ backgroundColor: theme.PRIMARY }}>Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatInterface;
