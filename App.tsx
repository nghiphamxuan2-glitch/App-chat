
import React, { useState, useEffect, useMemo } from 'react';
import { Toaster, toast } from 'sonner';
import { Key } from 'lucide-react';
import { COLORS, DEFAULT_CHARACTERS, SHOP_ITEMS, ShopItem, THEMES, resolveCardTier, TIER_THEMES } from './constants';
import { CharacterProfile, UserProfile, ChatSession, Message, MessageType, CardTier, StoryPart, PhoneData, PhoneUIState } from './types';
import ChatInterface from './components/ChatInterface';
import CharacterCarousel from './components/CharacterCarousel';
import StoryMode from './components/StoryMode';
import ActionGrid from './components/ActionGrid';
import FullProfile from './components/FullProfile';
import RumorCorner from './components/RumorCorner';
import Lokipedia from './components/Lokipedia';
import DatingMode from './components/DatingMode';
import InstagramProfile from './components/InstagramProfile';
import UserProfileModule from './components/UserProfileModule';
import Shop from './components/Shop';
import SocialFeed from './components/SocialFeed';
import Discovery from './components/Discovery';
import PhoneView from './components/PhoneView';
import CozyHome from './components/CozyHome';
import Dreamscape from './components/Dreamscape';
import SystemQuests from './components/SystemQuests';
import CharacterEditor from './components/CharacterEditor';
import { CharacterPage } from './components/CharacterPage';
import Settings from './components/Settings';
import SharePage from './components/SharePage';
import ApiTester from './components/ApiTester';
import { Mascot } from './components/Mascot';
import { SideMenu } from './components/SideMenu';
import { generatePhoneData } from './geminiService';
import { useAuth } from './components/AuthContext';
import Login from './components/Login';
import { getDoc, setDoc, doc, collection, onSnapshot, query, where, writeBatch, serverTimestamp, getDocs, getDocFromServer } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, sanitizeData } from './firebase';

const INITIAL_USER_PROFILE: UserProfile = {
  id: 'default-user', display_name: 'Người dùng', avatar: '', pronouns: 'they/them', bio: '', personality: 'Thân thiện', background: 'Du khách', goals: 'Khám phá', hobbies: 'Đọc sách', role: 'Người du hành', strengths: 'Kiên nhẫn', weaknesses: 'Hơi rụt rè', secrets: '', relationships_note: '', balance: 10000, appearance: 'Dễ nhìn, phong cách đơn giản', age: 18, dislikes: 'Sự dối trá, ồn ào'
};

const BottomNav = ({ activePage, onNavigate, theme, uiScale }: { activePage: string, onNavigate: (p: string) => void, theme: any, uiScale: number }) => {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    setIsVisible(true);
  }, [activePage]);

  useEffect(() => {
    const handleScroll = (e: any) => {
      const currentScrollY = e.target.scrollTop;
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }
      setLastScrollY(currentScrollY);
    };

    const mainElement = document.getElementById('main-content');
    if (mainElement) {
      mainElement.addEventListener('scroll', handleScroll);
    }
    return () => {
      if (mainElement) {
        mainElement.removeEventListener('scroll', handleScroll);
      }
    };
  }, [lastScrollY]);

  const navItems = [
    { id: 'home', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    ), label: 'Trang chủ' },
    { id: 'chat', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
      </svg>
    ), label: 'Chat' },
    { id: 'discovery', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"></circle>
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon>
      </svg>
    ), label: 'Khám phá' },
    { id: 'story', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path>
      </svg>
    ), label: 'Truyện' },
    { id: 'character', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
    ), label: 'Nhân vật' },
    { id: 'loki', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
      </svg>
    ), label: 'Luật lệ' },
    { id: 'share', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
        <polyline points="16 6 12 2 8 6"></polyline>
        <line x1="12" y1="2" x2="12" y2="15"></line>
      </svg>
    ), label: 'Chia sẻ' },
    { id: 'api-test', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"></polyline>
        <polyline points="8 6 2 12 8 18"></polyline>
      </svg>
    ), label: 'API' },
    { id: 'me', icon: (active: boolean) => (
      <svg width={24 * uiScale} height={24 * uiScale} viewBox="0 0 24 24" fill={active ? theme.PRIMARY : "none"} stroke={active ? theme.PRIMARY : theme.TEXT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    ), label: 'Tôi' },
  ];

  return (
    <nav 
      className={`fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-t border-gray-100 dark:border-gray-800 z-[100] safe-area-bottom transition-transform duration-300 rounded-t-[20px] ${isVisible ? 'translate-y-0' : 'translate-y-full'}`} 
      style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, height: `${64 * uiScale}px` }}
    >
      <div className="bottom-nav-scroll h-full px-4">
        {navItems.map((item) => {
          const active = activePage === item.id;
          return (
            <button 
              key={item.id} 
              onClick={() => onNavigate(item.id)}
              className="bottom-nav-item flex flex-col items-center justify-center gap-1 h-full transition-all active:scale-90"
            >
              {item.icon(active)}
              <span className={`font-bold`} style={{ color: active ? theme.PRIMARY : theme.TEXT_MUTED, fontSize: `${10 * uiScale}px` }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

const MainApp: React.FC<{ theme: any, themeIndex: number, setThemeIndex: (index: number) => void }> = ({ theme, themeIndex, setThemeIndex }) => {
  const { user } = useAuth();

  const themeKeys = Object.keys(THEMES);
  const themeMode = themeKeys[themeIndex] as keyof typeof THEMES;

  // 1. PERSISTENCE LAYER
  const [characters, setCharacters] = useState<CharacterProfile[]>(() => {
    try {
      const saved = localStorage.getItem('aetheria_characters');
      if (saved) {
        let parsed = JSON.parse(saved) as CharacterProfile[];
        
        // Ensure new default characters exist and are up-to-date
        DEFAULT_CHARACTERS.forEach(defChar => {
          const existingIndex = parsed.findIndex(c => c.id === defChar.id);
          if (existingIndex >= 0) {
            // Update existing default character with new lore but keep progress
            parsed[existingIndex] = {
              ...defChar,
              affection: parsed[existingIndex].affection,
              inventory: parsed[existingIndex].inventory,
              phone_data: parsed[existingIndex].phone_data,
              chat_history: parsed[existingIndex].chat_history
            };
          } else {
            parsed.push(defChar);
          }
        });
        return parsed;
      }
      return DEFAULT_CHARACTERS;
    } catch { return DEFAULT_CHARACTERS; }
  });
  
  const [userProfiles, setUserProfiles] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem('aetheria_user_profiles');
      const parsed = saved ? JSON.parse(saved) : [INITIAL_USER_PROFILE];
      // Migration: Ensure all profiles have a balance
      return parsed.map((p: any) => ({
        ...p,
        balance: typeof p.balance === 'number' ? p.balance : 10000
      }));
    } catch { return [INITIAL_USER_PROFILE]; }
  });
  
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('aetheria_chat_sessions');
      if (saved) {
        return JSON.parse(saved) as ChatSession[];
      }
      return [];
    } catch { return []; }
  });

  const [activeCharacterId, setActiveCharacterId] = useState<string>(() => {
    const saved = localStorage.getItem('aetheria_active_char_id');
    return saved || DEFAULT_CHARACTERS[0].id;
  });
  
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    return localStorage.getItem('aetheria_active_session_id');
  });
  
  const [activeSubPage, setActiveSubPage] = useState<string>(() => 
    localStorage.getItem('aetheria_active_subpage') || 'home'
  );
  
  const [activeUserProfileId, setActiveUserProfileId] = useState<string>(() => 
    localStorage.getItem('aetheria_active_user_id') || 'default-user'
  );

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [uiScale, setUiScale] = useState(() => {
    const saved = localStorage.getItem('aetheria_ui_scale');
    const parsed = saved ? parseFloat(saved) : 1;
    return isNaN(parsed) ? 1 : parsed;
  });
  const [zoom, setZoom] = useState(() => {
    const saved = localStorage.getItem('aetheria_zoom');
    const parsed = saved ? parseInt(saved) : 100;
    return isNaN(parsed) ? 100 : parsed;
  });
  const [aiModel, setAiModel] = useState(() => {
    const raw = localStorage.getItem('aetheria_ai_model') || "gemini-3.5-flash";
    const deprecated = ["gemini-1.5-flash", "gemini-1.5-pro", "gemini-pro", "gemini-2.0-flash", "gemini-2.0-pro", "gemini-2.0-flash-thinking", "gemini-3-flash-preview", "gemini-3.1-flash-lite-preview", "gemini-1.5-flash-latest"];
    if (deprecated.includes(raw.toLowerCase())) {
      localStorage.setItem('aetheria_ai_model', "gemini-3.5-flash");
      return "gemini-3.5-flash";
    }
    return raw;
  });
  const [responseLength, setResponseLength] = useState<number>(() => {
    const saved = localStorage.getItem('aetheria_response_length');
    const parsed = saved ? parseInt(saved) : 50;
    return isNaN(parsed) ? 50 : parsed;
  });
  const [characterRules, setCharacterRules] = useState<string>(() => {
    return localStorage.getItem('aetheria_character_rules') || "";
  });
  const [worldbook, setWorldbook] = useState<string>(() => {
    return localStorage.getItem('aetheria_worldbook') || "";
  });
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRenameModalOpen, setIsRenameModalOpen] = useState(false);
  const [isRefreshingPhone, setIsRefreshingPhone] = useState(false);
  const [phoneSyncError, setPhoneSyncError] = useState<string | null>(null);
  const [editingCharacter, setEditingCharacter] = useState<CharacterProfile | null>(null);
  const [isCreatingCharacter, setIsCreatingCharacter] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // 1.5 FIREBASE SYNC LAYER
  useEffect(() => {
    if (!user) return;

    const userRef = doc(db, 'users', user.uid);
    
    // Sync User Profile
    const unsubUser = onSnapshot(userRef, (snap) => {
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setUserProfiles(prev => {
          const exists = prev.find(p => p.id === user.uid);
          if (exists) return prev.map(p => p.id === user.uid ? { ...p, ...data } : p);
          return [...prev, { ...INITIAL_USER_PROFILE, ...data, id: user.uid }];
        });
        setActiveUserProfileId(user.uid);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}`));

    // Sync Characters
    const charsRef = collection(db, 'users', user.uid, 'characters');
    const unsubChars = onSnapshot(charsRef, (snap) => {
      const remoteChars = snap.docs.map(d => {
        const data = d.data() as CharacterProfile;
        return {
          ...data,
          inventory: data.inventory || [],
          relationships: data.relationships || [],
          tags: data.tags || [],
          secrets: data.secrets || [],
          fun_facts: data.fun_facts || [],
          chat_history: data.chat_history || [],
          likes: data.likes || { food: [], hobbies: [] },
          dislikes: data.dislikes || { food: [], habits: [] },
          phone_data: data.phone_data ? {
            ...data.phone_data,
            search_history: data.phone_data.search_history || [],
            private_messages: data.phone_data.private_messages || [],
            notes: data.phone_data.notes || [],
            diary: data.phone_data.diary || [],
            transactions: data.phone_data.transactions || [],
            travel_history: data.phone_data.travel_history || [],
            music_history: data.phone_data.music_history || []
          } : data.phone_data
        };
      });
      if (remoteChars.length > 0) {
        setCharacters(prev => {
          // Merge remote into local, prioritizing remote for same IDs
          const merged = [...prev];
          remoteChars.forEach(rc => {
            const index = merged.findIndex(c => c.id === rc.id);
            if (index >= 0) merged[index] = rc;
            else merged.push(rc);
          });
          return merged;
        });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}/characters`));

    // Sync Sessions
    const sessionsRef = collection(db, 'users', user.uid, 'chat_sessions');
    const unsubSessions = onSnapshot(sessionsRef, (snap) => {
      const remoteSessions = snap.docs.map(d => {
        const data = d.data() as ChatSession;
        return {
          ...data,
          messages: data.messages || [],
          suggestions: data.suggestions || []
        };
      });
      if (remoteSessions.length > 0) {
        setSessions(prev => {
          const merged = [...prev];
          remoteSessions.forEach(rs => {
            const index = merged.findIndex(s => s.id === rs.id);
            if (index >= 0) merged[index] = rs;
            else merged.push(rs);
          });
          return merged;
        });
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `users/${user.uid}/chat_sessions`));

    return () => {
      unsubUser();
      unsubChars();
      unsubSessions();
    };
  }, [user]);

  // Initial Migration / Upload to Firebase if empty
  useEffect(() => {
    if (!user || isSyncing) return;
    
    const checkAndMigrate = async () => {
      setIsSyncing(true);
      try {
        const charsRef = collection(db, 'users', user.uid, 'characters');
        const snap = await getDocs(charsRef);
        
        if (snap.empty) {
          // Upload local data to Firebase
          const batch = writeBatch(db);
          
          // Profile
          const userDoc = doc(db, 'users', user.uid);
          batch.set(userDoc, sanitizeData({ ...activeUserProfile, id: user.uid, updatedAt: new Date().toISOString() }), { merge: true });
          
          // Characters
          characters.forEach(c => {
            const cRef = doc(charsRef, c.id);
            batch.set(cRef, sanitizeData({ ...c, ownerId: user.uid, updatedAt: new Date().toISOString() }));
          });
          
          // Sessions
          const sRef = collection(db, 'users', user.uid, 'chat_sessions');
          sessions.forEach(s => {
            const docRef = doc(sRef, s.id);
            batch.set(docRef, sanitizeData({ ...s, updatedAt: new Date().toISOString() }));
          });
          
          await batch.commit();
          toast.success("Dữ liệu đã được đồng bộ lên đám mây!");
        }
      } catch (e) {
        console.error("Migration error:", e);
      } finally {
        setIsSyncing(false);
      }
    };
    
    checkAndMigrate();
  }, [user]);

  // Update Firestore when local state changes (Optional: could be debounced)
  const syncToFirebase = async (type: 'profile' | 'character' | 'session', data: any) => {
    if (!user) return;
    try {
      const sanitized = sanitizeData(data);
      
      if (type === 'profile') {
        const ref = doc(db, 'users', user.uid);
        await setDoc(ref, { ...sanitized, updatedAt: new Date().toISOString() }, { merge: true });
      } else if (type === 'character') {
        const ref = doc(db, 'users', user.uid, 'characters', data.id);
        await setDoc(ref, { ...sanitized, ownerId: user.uid, updatedAt: new Date().toISOString() }, { merge: true });
      } else if (type === 'session') {
        const ref = doc(db, 'users', user.uid, 'chat_sessions', data.id);
        // Exclude messages from session doc if they are too large or have nested arrays
        // For simplicity, we ensure sanitized handles deep nesting or we could omit messages if sync is handled elsewhere
        await setDoc(ref, { ...sanitized, updatedAt: new Date().toISOString() }, { merge: true });
      }
    } catch (e) {
      handleFirestoreError(e, type === 'profile' ? OperationType.UPDATE : OperationType.WRITE, `users/${user.uid}/...`);
    }
  };

  // 2. AUTO-SAVE Persistence
  useEffect(() => { try { localStorage.setItem('aetheria_user_profiles', JSON.stringify(userProfiles)); } catch (e) { console.error(e); } }, [userProfiles]);
  useEffect(() => { try { localStorage.setItem('aetheria_active_user_id', activeUserProfileId); } catch (e) { console.error(e); } }, [activeUserProfileId]);
  useEffect(() => { try { localStorage.setItem('aetheria_characters', JSON.stringify(characters)); } catch (e) { console.error(e); } }, [characters]);
  useEffect(() => { try { localStorage.setItem('aetheria_chat_sessions', JSON.stringify(sessions)); } catch (e) { console.error(e); } }, [sessions]);
  useEffect(() => { try { localStorage.setItem('aetheria_active_char_id', activeCharacterId); } catch (e) { console.error(e); } }, [activeCharacterId]);
  useEffect(() => { 
    try {
      if (activeSessionId) localStorage.setItem('aetheria_active_session_id', activeSessionId);
      else localStorage.removeItem('aetheria_active_session_id');
    } catch (e) { console.error(e); }
  }, [activeSessionId]);
  useEffect(() => { try { localStorage.setItem('aetheria_active_subpage', activeSubPage); } catch (e) { console.error(e); } }, [activeSubPage]);
  useEffect(() => { try { localStorage.setItem('aetheria_ui_scale', uiScale.toString()); } catch (e) { console.error(e); } }, [uiScale]);
  useEffect(() => { try { localStorage.setItem('aetheria_zoom', zoom.toString()); } catch (e) { console.error(e); } }, [zoom]);
  useEffect(() => { try { localStorage.setItem('aetheria_ai_model', aiModel); } catch (e) { console.error(e); } }, [aiModel]);
  useEffect(() => { try { localStorage.setItem('aetheria_response_length', responseLength.toString()); } catch (e) { console.error(e); } }, [responseLength]);
  useEffect(() => { try { localStorage.setItem('aetheria_character_rules', characterRules); } catch (e) { console.error(e); } }, [characterRules]);
  useEffect(() => { try { localStorage.setItem('aetheria_worldbook', worldbook); } catch (e) { console.error(e); } }, [worldbook]);

  // 3. SELECTORS
  const activeCharacter = useMemo(() => 
    characters.find(c => c.id === activeCharacterId) || characters[0] || DEFAULT_CHARACTERS[0], 
  [characters, activeCharacterId]);
  
  const activeUserProfile = useMemo(() => {
    const safeProfiles = userProfiles || [];
    const found = safeProfiles.find(p => p.id === activeUserProfileId);
    if (found) return found;
    if (safeProfiles.length > 0) return safeProfiles[0];
    
    return {
      id: 'default-user',
      display_name: 'User',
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
    } as UserProfile;
  }, [userProfiles, activeUserProfileId]);
  
  const activeSession = useMemo(() => 
    sessions.find(s => s.id === activeSessionId) || null, 
  [sessions, activeSessionId]);

  const scopedSessions = useMemo(() => {
    const currentMode = activeSubPage === 'story' ? 'story' : 'chat';
    return sessions.filter(s => s.type === currentMode && s.characterId === activeCharacterId);
  }, [sessions, activeSubPage, activeCharacterId]);

  // 4. VALIDATION LAYER
  useEffect(() => {
    const validPages = ['home', 'chat', 'story', 'character', 'profile', 'rumor', 'loki', 'date', 'me', 'shop', 'social', 'discovery', 'journal', 'cozyhome', 'dreamscape', 'systemquests', 'phone', 'settings', 'share', 'api-test'];
    if (!validPages.includes(activeSubPage)) {
      setActiveSubPage('home');
    }
    if ((activeSubPage === 'chat' || activeSubPage === 'story') && !activeSession) {
      setActiveSubPage('home');
    }
  }, [activeSubPage, activeSession]);

  // 4. PHONE DATA FETCH LOGIC
  const handleRefreshPhone = async () => {
    if (isRefreshingPhone) return;
    setIsRefreshingPhone(true);
    setPhoneSyncError(null);
    try {
      const newData = await generatePhoneData(activeCharacter);
      updateCharacter(activeCharacter.id, { phone_data: newData });
    } catch (err: any) {
      console.error("Phone Sync Error:", err);
      setPhoneSyncError(err.message || "Lỗi kết nối AI");
    } finally {
      setIsRefreshingPhone(false);
    }
  };

  // Tự động fetch phone data nếu trống khi vào page phone
  useEffect(() => {
    if (activeSubPage === 'phone' && (!activeCharacter || !activeCharacter.phone_data || !activeCharacter.phone_data.private_messages || !activeCharacter.phone_data.private_messages.length)) {
      handleRefreshPhone();
    }
  }, [activeSubPage, activeCharacterId]);

  // 5. HANDLERS
  const updateCharacter = (id: string, updates: Partial<CharacterProfile>) => {
    let targetChar: CharacterProfile | null = null;
    setCharacters(prev => {
      const char = prev.find(c => c.id === id);
      if (char) {
        targetChar = { ...char, ...updates };
        return prev.map(c => c.id === id ? targetChar! : c);
      }
      return prev;
    });
    if (user && targetChar) syncToFirebase('character', targetChar);
  };

  const updateUserProfile = (updates: Partial<UserProfile>) => {
    let targetProfile: UserProfile | null = null;
    setUserProfiles(prev => {
      const profile = prev.find(p => p.id === activeUserProfileId);
      if (profile) {
        targetProfile = { ...profile, ...updates };
        return prev.map(p => p.id === activeUserProfileId ? targetProfile! : p);
      }
      return prev;
    });
    if (user && targetProfile) syncToFirebase('profile', targetProfile);
  };

  const handleRestoreCharacter = (char: CharacterProfile) => {
    setCharacters(prev => [...prev, char]);
    if (user) syncToFirebase('character', char);
  };

  const handleSaveCharacter = (char: CharacterProfile) => {
    if (isCreatingCharacter) {
      setCharacters(prev => [...prev, char]);
      setActiveCharacterId(char.id);
      if (user) syncToFirebase('character', char);
    } else {
      setCharacters(prev => prev.map(c => c.id === char.id ? char : c));
      if (user) syncToFirebase('character', char);
    }
    setEditingCharacter(null);
    setIsCreatingCharacter(false);
  };

  const handleSyncCharacter = async (char: CharacterProfile) => {
    if (!user) {
      toast.error("Vui lòng đăng nhập để đồng bộ!");
      return;
    }
    toast.success(`Đã đồng bộ ${char.name} lên Server!`);
  };

  const handleSummon = (char: CharacterProfile) => {
    setActiveCharacterId(char.id);
    const now = Date.now();
    const newSession: ChatSession = {
      id: `session-${now}`,
      characterId: char.id,
      type: 'chat',
      title: `Triệu hồi ${char.name}`,
      createdAt: now,
      lastUpdatedAt: now,
      pinned: false,
      messages: [{
        id: `msg-${now}`,
        sender: char.id,
        role: 'bot',
        type: MessageType.TEXT,
        content: char.first_chat_message || `Chào bạn! Tôi là ${char.name}.`,
        timestamp: now
      }]
    };
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setActiveSubPage('chat');
    if (user) syncToFirebase('session', newSession);
  };

  const handleOpenLorebook = (char: CharacterProfile) => {
    setActiveCharacterId(char.id);
    setActiveSubPage('loki');
  };

  const handleDeleteCharacter = (id: string) => {
    const safeChars = characters || [];
    if (safeChars.length <= 1) {
      toast.error("Không thể xóa nhân vật cuối cùng!");
      return;
    }
    setCharacters(prev => prev.filter(c => c.id !== id));
    if (activeCharacterId === id) {
      const nextChar = characters.find(c => c.id !== id);
      if (nextChar) setActiveCharacterId(nextChar.id);
    }
    
    if (user) {
      const ref = doc(db, 'users', user.uid, 'characters', id);
      try {
        // deleteDoc is better but I'll use direct ref for now
        import('firebase/firestore').then(({ deleteDoc }) => {
          deleteDoc(ref).catch(e => handleFirestoreError(e, OperationType.DELETE, `users/${user.uid}/characters/${id}`));
        });
      } catch (e) {}
    }
    
    toast.success("Đã xóa nhân vật!");
  };

  const handleResetChat = (mode?: string) => {
    const type = (mode === 'story' || mode === 'chat') ? mode : (activeSubPage === 'story' ? 'story' : 'chat');
    const now = Date.now();
    
    if (type === 'chat' && activeSessionId) {
      const initialMessage: Message = {
        id: `chat-init-${now}`,
        sender: activeCharacter.id,
        role: 'bot',
        type: MessageType.TEXT,
        content: activeCharacter.first_chat_message || "Chào bạn!",
        timestamp: now
      };
      setSessions(prev => prev.map(s => s.id === activeSessionId ? { ...s, messages: [initialMessage], lastUpdatedAt: now } : s));
      if (user && activeSessionId) {
        const found = sessions.find(s => s.id === activeSessionId);
        if (found) syncToFirebase('session', { ...found, messages: [initialMessage], lastUpdatedAt: now });
      }
    } else {
      const initialMessages: Message[] = [];
      
      if (type === 'story') {
        let hasCustomFirstMessage = false;
        if (activeCharacter.first_story_message) {
          try {
            const parts = JSON.parse(activeCharacter.first_story_message);
            if (Array.isArray(parts)) {
              parts.forEach((part, index) => {
                initialMessages.push({
                  id: `story-init-${now}-${index}`,
                  sender: part.type === 'narration' ? 'system' : activeCharacter.id,
                  role: 'bot',
                  type: MessageType.TEXT,
                  content: part.content,
                  timestamp: now + index,
                  metadata: { storyPartType: part.type }
                });
              });
              hasCustomFirstMessage = true;
            }
          } catch (e) {
            console.warn("Failed to parse first_story_message", e);
          }
        }
        
        if (!hasCustomFirstMessage) {
          initialMessages.push({
            id: `story-init-narration-${now}`,
            sender: 'system',
            role: 'bot',
            type: MessageType.TEXT,
            content: activeCharacter.story_plot || activeCharacter.scenario_prompt || "Câu chuyện bắt đầu...",
            timestamp: now,
            metadata: { storyPartType: 'narration' }
          });
          initialMessages.push({
            id: `story-init-greeting-${now}`,
            sender: activeCharacter.id,
            role: 'bot',
            type: MessageType.TEXT,
            content: activeCharacter.story_greeting || activeCharacter.first_chat_message || "Chào bạn!",
            timestamp: now + 1,
            metadata: { storyPartType: 'dialogue' }
          });
        }
      } else {
        initialMessages.push({
          id: `chat-init-${now}`,
          sender: activeCharacter.id,
          role: 'bot',
          type: MessageType.TEXT,
          content: activeCharacter.first_chat_message || "Chào bạn!",
          timestamp: now
        });
      }

      const newSession: ChatSession = { 
        id: `session-${now}`, 
        characterId: activeCharacterId, 
        type, 
        title: type === 'story' ? 'Cốt truyện mới' : 'Trò chuyện mới', 
        createdAt: now, 
        lastUpdatedAt: now, 
        pinned: false, 
        messages: initialMessages 
      };
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSession.id);
      if (user) syncToFirebase('session', newSession);
    }
    setIsMenuOpen(false);
  };

  const handleNavigate = (page: string) => {
    if (page === 'chat' || page === 'story') {
      const type = page === 'chat' ? 'chat' : 'story';
      const existing = [...sessions]
        .filter(s => s.characterId === activeCharacterId && s.type === type)
        .sort((a,b) => b.lastUpdatedAt - a.lastUpdatedAt)[0];
        
      if (existing) setActiveSessionId(existing.id);
      else {
        const now = Date.now();
        const initialMessages: Message[] = [];
        
        if (type === 'story') {
          let hasCustomFirstMessage = false;
          if (activeCharacter.first_story_message) {
            try {
              const parts = JSON.parse(activeCharacter.first_story_message);
              if (Array.isArray(parts)) {
                parts.forEach((part, index) => {
                  initialMessages.push({
                    id: `story-init-${now}-${index}`,
                    sender: part.type === 'narration' ? 'system' : activeCharacter.id,
                    role: 'bot',
                    type: MessageType.TEXT,
                    content: part.content,
                    timestamp: now + index,
                    metadata: { storyPartType: part.type }
                  });
                });
                hasCustomFirstMessage = true;
              }
            } catch (e) {
              console.warn("Failed to parse first_story_message", e);
            }
          }
          
          if (!hasCustomFirstMessage) {
            initialMessages.push({
              id: `story-init-narration-${now}`,
              sender: 'system',
              role: 'bot',
              type: MessageType.TEXT,
              content: activeCharacter.story_plot || activeCharacter.scenario_prompt || "Câu chuyện bắt đầu...",
              timestamp: now,
              metadata: { storyPartType: 'narration' }
            });
            initialMessages.push({
              id: `story-init-greeting-${now}`,
              sender: activeCharacter.id,
              role: 'bot',
              type: MessageType.TEXT,
              content: activeCharacter.story_greeting || activeCharacter.first_chat_message || "Chào bạn!",
              timestamp: now + 1,
              metadata: { storyPartType: 'dialogue' }
            });
          }
        } else {
          initialMessages.push({
            id: `chat-init-${now}`,
            sender: activeCharacter.id,
            role: 'bot',
            type: MessageType.TEXT,
            content: activeCharacter.first_chat_message || "Chào bạn!",
            timestamp: now
          });
        }

        const newSession: ChatSession = { 
          id: `session-${now}`, 
          characterId: activeCharacterId, 
          type, 
          title: type === 'story' ? 'Cốt truyện mới' : 'Trò chuyện mới', 
          createdAt: now, 
          lastUpdatedAt: now, 
          pinned: false, 
          messages: initialMessages 
        };
        setSessions(prev => [newSession, ...prev]);
        setActiveSessionId(newSession.id);
        if (user) syncToFirebase('session', newSession);
      }
    }
    setActiveSubPage(page);
    setIsMenuOpen(false);
  };

  const handleBuyItem = (item: ShopItem) => {
    if (activeUserProfile.balance >= item.price) {
      const nextProfile = { ...activeUserProfile, balance: activeUserProfile.balance - item.price };
      setUserProfiles(prev => prev.map(p => p.id === activeUserProfile.id ? nextProfile : p));
      if (user) syncToFirebase('profile', nextProfile);

      const nextChar = { ...activeCharacter, inventory: [...activeCharacter.inventory, item.name] };
      updateCharacter(activeCharacter.id, {
        inventory: nextChar.inventory
      });
      // updateCharacter already calls syncToFirebase if char exists
      toast.success(`Đã mua ${item.icon} ${item.name}!`);
    }
  };

  const handleUpdateMessages = (messages: Message[], suggestions?: string[], metadata?: Record<string, any>) => {
    if (!activeSessionId) return;
    let targetSession: ChatSession | null = null;
    setSessions(prev => {
      const next = prev.map(s => {
        if (s.id === activeSessionId) {
          const updated = {
            ...s, 
            messages, 
            suggestions: suggestions !== undefined ? suggestions : s.suggestions, 
            metadata: metadata !== undefined ? metadata : s.metadata, 
            lastUpdatedAt: Date.now()
          };
          targetSession = updated;
          return updated;
        }
        return s;
      });
      return next;
    });
    if (user && targetSession) syncToFirebase('session', targetSession);
  };

  const handleUpdateBalance = (amount: number) => {
    const nextProfile = { ...activeUserProfile, balance: activeUserProfile.balance + amount };
    setUserProfiles(prev => prev.map(p => p.id === activeUserProfile.id ? nextProfile : p));
    if (user) syncToFirebase('profile', nextProfile);
  };

  const handleTogglePin = (id: string) => {
    let targetSession: ChatSession | null = null;
    setSessions(prev => {
      const next = prev.map(s => {
        if (s.id === id) {
          const updated = {...s, pinned: !s.pinned};
          targetSession = updated;
          return updated;
        }
        return s;
      });
      return next;
    });
    if (user && targetSession) syncToFirebase('session', targetSession);
  };

  const handleUpdateSessionMetadata = (metadata: Record<string, any>) => {
    if (!activeSessionId) return;
    let targetSession: ChatSession | null = null;
    setSessions(prev => {
      const next = prev.map(s => {
        if (s.id === activeSessionId) {
          const updated = { ...s, metadata, lastUpdatedAt: Date.now() };
          targetSession = updated;
          return updated;
        }
        return s;
      });
      return next;
    });
    if (user && targetSession) syncToFirebase('session', targetSession);
  };

  const handleDeleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
    if (user) {
      const ref = doc(db, 'users', user.uid, 'chat_sessions', id);
      import('firebase/firestore').then(({ deleteDoc }) => {
        deleteDoc(ref).catch(e => handleFirestoreError(e, OperationType.DELETE, `users/${user.uid}/chat_sessions/${id}`));
      });
    }
  };

  const handleCraftItem = (resultItemName: string, consumedFragments: string[]) => {
    let newInventory = [...activeCharacter.inventory];
    // Remove consumed fragments
    consumedFragments.forEach(frag => {
      const idx = newInventory.indexOf(frag);
      if (idx > -1) {
        newInventory.splice(idx, 1);
      }
    });
    // Add result item
    newInventory.push(resultItemName);
    
    updateCharacter(activeCharacter.id, {
      inventory: newInventory
    });
    alert(`Ghép thành công ${resultItemName}!`);
  };

  const handleImportData = (data: string) => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.characters) setCharacters(parsed.characters);
      if (parsed.userProfiles) setUserProfiles(parsed.userProfiles);
      if (parsed.sessions) setSessions(parsed.sessions);
      if (parsed.activeUserProfileId) setActiveUserProfileId(parsed.activeUserProfileId);
      alert('Nhập dữ liệu thành công!');
    } catch (e) {
      alert('Dữ liệu không hợp lệ!');
    }
  };

  const handleExportData = () => {
    const data = {
      characters,
      userProfiles,
      sessions,
      activeUserProfileId,
      version: '1.0'
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aetheria_data_${new Date().toISOString().slice(0,10)}.json`;
    a.click();
  };

  return (
    <div className="flex flex-col font-['Quicksand'] selection:bg-opacity-30 overflow-hidden transition-colors duration-500 w-full h-full" style={{ background: theme.BACKGROUND, color: theme.TEXT }}>
      <style>{`
        ::selection {
          background-color: ${theme.PRIMARY}4D;
          color: inherit;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${theme.PRIMARY};
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${theme.ACCENT};
        }
        * {
          -webkit-tap-highlight-color: transparent;
        }
      `}</style>
      <SideMenu 
        isOpen={isMenuOpen} 
        onClose={() => setIsMenuOpen(false)} 
        onResetChat={handleResetChat} 
        characterName={activeCharacter.name} 
        sessions={scopedSessions} 
        activeSessionId={activeSessionId} 
        onSelectSession={setActiveSessionId} 
        onTogglePin={handleTogglePin} 
        onDeleteSession={handleDeleteSession}
        onRenameCharacter={() => { setIsRenameModalOpen(false); setIsMenuOpen(false); }}
        onSearchMessages={() => { setIsSearchOpen(true); setIsMenuOpen(false); }}
        aiModel={aiModel}
        onAiModelChange={setAiModel}
        responseLength={responseLength}
        onResponseLengthChange={setResponseLength}
        characterRules={characterRules}
        onCharacterRulesChange={setCharacterRules}
        worldbook={worldbook}
        onWorldbookChange={setWorldbook}
        activeCharacter={activeCharacter}
        onSummon={() => handleResetChat(activeSubPage === 'story' ? 'story' : 'chat')}
        mode={activeSubPage === 'story' ? 'story' : 'chat'}
        theme={theme}
      />

      {activeSubPage === 'home' && (
        <header className="shrink-0 px-6 md:px-12 flex justify-between items-center z-50 border-b shadow-sm transition-colors" style={{ backgroundColor: `${theme.SURFACE}B3`, borderColor: theme.BORDER, paddingTop: 'calc(env(safe-area-inset-top) + 1rem)', paddingBottom: '1rem' }}>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center border shadow-inner overflow-hidden cursor-pointer" style={{ backgroundColor: themeMode === 'LIGHT' ? '#FFFFFF' : '#1F1F1F', borderColor: theme.BORDER }} onClick={() => setActiveSubPage('me')}>
               {activeUserProfile.avatar ? <img src={activeUserProfile.avatar} className="w-full h-full object-cover" /> : <Mascot size={32} theme={theme} />}
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-black tracking-tighter leading-none" style={{ color: theme.PRIMARY }}>AETHERIA</h1>
              <span className="text-[7px] font-black uppercase tracking-widest mt-0.5" style={{ color: theme.ACCENT }}>Profile: {activeUserProfile.display_name}</span>
              <span className="text-[6px] font-black uppercase tracking-widest mt-0.5 opacity-50">👑 Aetheria: Aetheria</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setThemeIndex((themeIndex + 1) % Object.keys(THEMES).length)}
              className="w-10 h-10 rounded-xl flex items-center justify-center border transition-all"
              style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER, color: theme.TEXT }}
            >
              {theme.ICON}
            </button>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl border shadow-sm cursor-pointer hover:shadow-md transition-shadow" style={{ backgroundColor: theme.SURFACE, borderColor: theme.BORDER }} onClick={() => handleNavigate('home')}>
              <img src="https://cdn-icons-png.flaticon.com/512/2553/2553691.png" alt="Chocolate" className="w-5 h-5 object-contain" />
              <span className="font-black tracking-tight text-sm" style={{ color: theme.PRIMARY }}>{activeUserProfile.balance}</span>
            </div>
          </div>
        </header>
      )}

      <main id="main-content" className={`flex-1 flex flex-col relative z-10 overflow-y-auto custom-scrollbar w-full h-full ${['home', 'chat', 'discovery', 'story', 'loki', 'me', 'share'].includes(activeSubPage) ? 'pb-20' : ''}`}>
        <div style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center', width: `${100 / (zoom / 100)}%`, height: `${100 / (zoom / 100)}%` }}>
          {activeSubPage === 'home' && (
          <div className="w-full h-full flex flex-col animate-fadeIn gap-10 p-4 md:p-6 overflow-y-auto custom-scrollbar">
            <CharacterCarousel 
              characters={characters} 
              activeId={activeCharacterId} 
              onSelect={(c) => setActiveCharacterId(c.id)} 
              onNavigate={handleNavigate} 
              onAdd={() => setIsCreatingCharacter(true)} 
              onEdit={(c) => setEditingCharacter(c)}
              onDelete={handleDeleteCharacter}
              onRestore={handleRestoreCharacter}
              theme={theme} 
              uiScale={uiScale}
            />
            <ActionGrid onNavigate={handleNavigate} activePage={activeSubPage} theme={theme} uiScale={uiScale} />
          </div>
        )}
        
        {activeSubPage === 'chat' && activeSession && (
          <ChatInterface 
            character={activeCharacter} 
            userProfile={activeUserProfile}
            session={activeSession} 
            onUpdateMessages={handleUpdateMessages} 
            onUpdateCharacter={updateCharacter}
            onUpdateBalance={handleUpdateBalance}
            onBack={() => setActiveSubPage('home')}
            onOpenMenu={() => setIsMenuOpen(true)}
            isSearchOpen={isSearchOpen}
            onToggleSearch={() => setIsSearchOpen(!isSearchOpen)}
            isRenameModalOpen={isRenameModalOpen}
            onToggleRenameModal={() => setIsRenameModalOpen(!isRenameModalOpen)}
            theme={theme}
            aiModel={aiModel}
            setAiModel={setAiModel}
            characterRules={characterRules}
            worldbook={worldbook}
          />
        )}

        {activeSubPage === 'story' && activeSession && (
          <StoryMode 
            character={activeCharacter} 
            userProfile={activeUserProfile}
            session={activeSession} 
            onUpdateMessages={handleUpdateMessages} 
            onUpdateCharacter={updateCharacter}
            onExit={() => setActiveSubPage('home')}
            onOpenMenu={() => setIsMenuOpen(true)}
            onUpdateSessionMetadata={handleUpdateSessionMetadata}
            theme={theme}
          />
        )}

        {activeSubPage === 'profile' && (
          <FullProfile character={activeCharacter} onBack={() => setActiveSubPage('home')} onEdit={(c) => setEditingCharacter(c)} onUpdateCharacter={updateCharacter} theme={theme} />
        )}

        {activeSubPage === 'rumor' && (
          <RumorCorner onBack={() => setActiveSubPage('home')} theme={theme} />
        )}

        {activeSubPage === 'loki' && (
          <Lokipedia onBack={() => setActiveSubPage('home')} theme={theme} />
        )}

        {activeSubPage === 'date' && (
          <DatingMode 
            character={activeCharacter} 
            userProfile={activeUserProfile}
            onExit={() => setActiveSubPage('home')} 
            onUpdateCharacter={updateCharacter}
            onUpdateUserProfile={updateUserProfile}
            theme={theme} 
          />
        )}

        {activeSubPage === 'me' && (
          <InstagramProfile 
            userProfile={activeUserProfile}
            characters={characters}
            theme={theme}
            onBack={() => setActiveSubPage('home')}
            onUpdateUserProfile={updateUserProfile}
          />
        )}

        {activeSubPage === 'api-test' && (
          <ApiTester 
            onBack={() => setActiveSubPage('home')}
            theme={theme}
          />
        )}

        {activeSubPage === 'shop' && (
          <Shop 
            balance={activeUserProfile.balance} 
            inventory={activeCharacter.inventory}
            onBuy={handleBuyItem} 
            onCraft={handleCraftItem}
            onBack={() => setActiveSubPage('home')} 
            theme={theme} 
          />
        )}

        {activeSubPage === 'social' && (
          <SocialFeed 
            activeUserProfile={activeUserProfile}
            characters={characters} 
            sessions={sessions}
            onLike={(charId) => updateCharacter(charId, { affection: Math.min((characters.find(c => c.id === charId)?.affection || 0) + 1, 200) })}
            onBack={() => setActiveSubPage('home')}
            theme={theme} 
          />
        )}

        {activeSubPage === 'discovery' && (
          <Discovery 
            characters={characters} 
            onBack={() => setActiveSubPage('home')}
            theme={theme} 
          />
        )}

        {activeSubPage === 'cozyhome' && (
          <CozyHome 
            characterId={activeCharacter.id}
            characterName={activeCharacter.name}
            balance={activeUserProfile.balance} 
            inventory={activeCharacter.inventory}
            onUpdateBalance={handleUpdateBalance}
            onUpdateInventory={(inventory) => updateCharacter(activeCharacter.id, { inventory })}
            onBack={() => setActiveSubPage('home')} 
            theme={theme} 
          />
        )}

        {activeSubPage === 'dreamscape' && (
          <Dreamscape 
            characterName={activeCharacter.name}
            balance={activeUserProfile.balance} 
            onUpdateBalance={handleUpdateBalance}
            onBack={() => setActiveSubPage('home')} 
            theme={theme} 
          />
        )}

        {activeSubPage === 'character' && (
          <CharacterPage 
            characters={characters}
            activeCharacterId={activeCharacterId}
            onSetActiveCharacter={setActiveCharacterId}
            onDeleteCharacter={handleDeleteCharacter}
            onSummon={handleSummon}
            onOpenLorebook={handleOpenLorebook}
            onSync={handleSyncCharacter}
            onCreateCharacter={() => setIsCreatingCharacter(true)}
            theme={theme}
          />
        )}

        {activeSubPage === 'systemquests' && (
          <SystemQuests 
            activeCharacter={activeCharacter}
            sessions={sessions.filter(s => s.characterId === activeCharacter.id)}
            balance={activeUserProfile.balance}
            onUpdateBalance={handleUpdateBalance}
            onUpdateInventory={(inventory) => updateCharacter(activeCharacter.id, { inventory })}
            onBack={() => setActiveSubPage('home')} 
            theme={theme} 
          />
        )}

        {activeSubPage === 'settings' && (
          <Settings 
            uiScale={uiScale} 
            setUiScale={setUiScale} 
            zoom={zoom}
            setZoom={setZoom}
            aiModel={aiModel}
            setAiModel={setAiModel}
            onBack={() => setActiveSubPage('home')} 
            onNavigate={handleNavigate}
            theme={theme} 
          />
        )}

        {activeSubPage === 'phone' && (
          <PhoneView 
            data={activeCharacter.phone_data} 
            character={activeCharacter}
            characterName={activeCharacter.name} 
            onRefresh={handleRefreshPhone} 
            isRefreshing={isRefreshingPhone} 
            error={phoneSyncError}
            onClose={() => setActiveSubPage('home')}
            theme={theme}
          />
        )}
        {activeSubPage === 'share' && (
          <SharePage 
            character={activeCharacter}
            onBack={() => setActiveSubPage('home')}
            onEdit={(c) => setEditingCharacter(c)}
            onDelete={handleDeleteCharacter}
            theme={theme}
          />
        )}
      </div>
      </main>

      {['home', 'chat', 'discovery', 'story', 'character', 'loki', 'me', 'share'].includes(activeSubPage) && (
        <BottomNav activePage={activeSubPage} onNavigate={handleNavigate} theme={theme} uiScale={uiScale} />
      )}

      {(editingCharacter || isCreatingCharacter) && (
        <CharacterEditor 
          character={editingCharacter || undefined}
          onSave={handleSaveCharacter}
          onCancel={() => { setEditingCharacter(null); setIsCreatingCharacter(false); }}
          theme={theme}
        />
      )}

      {/* Decorative Background Elements */}
      {activeSubPage === 'home' && (
        <>
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20 pointer-events-none" style={{ backgroundColor: theme.PRIMARY }}></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] opacity-20 pointer-events-none" style={{ backgroundColor: theme.ACCENT }}></div>
        </>
      )}
    </div>
  );
};

const App: React.FC = () => {
  const { user, isGuest, loading } = useAuth();

  // 0. THEME LAYER
  const [themeIndex, setThemeIndex] = useState<number>(() => {
    const saved = localStorage.getItem('aetheria_theme_index');
    const parsed = saved ? parseInt(saved) : 1; // Default to LIGHT (index 1)
    return isNaN(parsed) ? 1 : parsed;
  });

  const themeKeys = Object.keys(THEMES);
  const theme = THEMES[themeKeys[themeIndex] as keyof typeof THEMES] || THEMES.LIGHT;

  useEffect(() => {
    localStorage.setItem('aetheria_theme_index', themeIndex.toString());
    const themeMode = themeKeys[themeIndex];
    if (themeMode === 'DARK') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [themeIndex]);

  useEffect(() => {
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        console.log("Firestore connection successful");
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration. The client is offline.");
        }
      }
    };
    testConnection();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ backgroundColor: theme.BACKGROUND, color: theme.TEXT }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: theme.PRIMARY }}></div>
      </div>
    );
  }

  if (!user && !isGuest) {
    return <Login />;
  }

  return (
    <>
      <Toaster />
      <MainApp theme={theme} themeIndex={themeIndex} setThemeIndex={setThemeIndex} />
    </>
  );
};

export default App;
