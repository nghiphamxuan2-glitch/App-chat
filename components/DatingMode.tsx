import React, { useState } from 'react';
import { CharacterProfile, Message, MessageType, UserProfile, Theme } from '../types';
import { COLORS } from '../constants';
import { getCharacterResponse } from '../geminiService';
import { Mascot } from './Mascot';
import { toast } from 'sonner';

interface DatingModeProps {
  character: CharacterProfile;
  userProfile?: UserProfile;
  onExit: () => void;
  onUpdateCharacter: (id: string, updates: Partial<CharacterProfile>) => void;
  onUpdateUserProfile?: (updates: Partial<UserProfile>) => void;
  theme: Theme;
}

const LOCATIONS = [
  { id: 'park', name: 'Công viên Ánh Trăng', icon: '🌳', desc: 'Không gian thoáng dạo chơi lãng mạn dưới ánh đèn LED dịu mát.', color: '#E8F5E9', darkColor: '#1B2E1B' },
  { id: 'cafe', name: 'Tiệm Cà Phê Mèo', icon: '☕', desc: 'Nơi ấm cúng ngập tràn tiếng kêu meo meo của những chú mèo cưng.', color: '#FFF3E0', darkColor: '#2E241B' },
  { id: 'beach', name: 'Bờ Biển Hoàng Hôn', icon: '🌊', desc: 'Sóng vỗ rì rào cát mịn cùng gió biển mát lành dịu êm.', color: '#E1F5FE', darkColor: '#1B262E' }
];

interface DatingActivity {
  id: string;
  name: string;
  icon: string;
  actionDesc: string;
  prompt: string;
  vibrationGain: number;
}

const ACTIVITIES: DatingActivity[] = [
  {
    id: 'shopping',
    name: 'Đi mua sắm',
    icon: '🛍️',
    actionDesc: 'đi dạo quanh cửa hàng trung tâm thương mại, mua tặng món quà đặc biệt',
    prompt: '', // Handled dynamically in Shop Dialog
    vibrationGain: 15
  },
  {
    id: 'park_play',
    name: 'Chơi ở công viên',
    icon: '🏞️',
    actionDesc: 'ngồi xích đu cười đùa, nắm tay chạy bộ cực vui dưới ánh công viên hoàng hôn',
    prompt: 'Chơi đùa ở công viên: Mình chạy nhảy vui đùa trên thảm cỏ xanh, ngồi xích đu lãng mạn và ngắm gió thổi.',
    vibrationGain: 12
  },
  {
    id: 'cats',
    name: 'Nghịch mèo cưng',
    icon: '🐈',
    actionDesc: 'âu yếm vuốt ve những chú mèo mập, đùa vui ríu rít ấm áp',
    prompt: 'Nghịch mèo ấm áp: Mình cùng vuốt ve, cho mèo ăn hạt và lắng nghe chúng kêu meo meo nũng nịu thật bình yên.',
    vibrationGain: 15
  },
  {
    id: 'ferris_wheel',
    name: 'Vòng quay mặt trời',
    icon: '🎡',
    actionDesc: 'ngồi sát bên nhau trong cabin, ngắm nhìn toàn cảnh thành phố rực rỡ lấp lánh',
    prompt: 'Cabin vòng quay mặt trời: Gió thổi mát lạnh bên cửa sổ kính khổng lồ, khi vòng quay đạt đỉnh, trái tim mình thổn thức đập rộn ràng sát bên nhau.',
    vibrationGain: 20
  },
  {
    id: 'icecream',
    name: 'Ăn kem mát lạnh',
    icon: '🍦',
    actionDesc: 'đút cho nhau thìa kem mát lạnh vị dâu ngọt lành',
    prompt: 'Ăn kem dâu tây ngọt mát: Cùng cười giòn tan khi một chút kem vô tình dính trên chóp mũi, dịu dàng lau đi.',
    vibrationGain: 10
  }
];

interface ShopItem {
  id: string;
  name: string;
  icon: string;
  price: number;
  vibrationGain: number;
  desc: string;
}

const SHOP_ITEMS: ShopItem[] = [
  { id: 'rose', name: 'Bó Hoa Hồng Thủy Tinh Vĩnh Cửu', icon: '🌹', price: 150000, vibrationGain: 12, desc: 'Bó hồng làm từ chất liệu pha lê lung linh không bao giờ tàn phai.' },
  { id: 'chocolate', name: 'Socola Thủ Công Phủ Vàng 24K', icon: '🍫', price: 300000, vibrationGain: 18, desc: 'Socola đắng nhẹ kết hợp những lát lá vàng mỏng sang trọng.' },
  { id: 'capybara_plush', name: 'Chú Gấu Capybara Đeo Balo', icon: '🧸', price: 400000, vibrationGain: 20, desc: 'Chú gấu bông múp míp, cực mịn và dễ thương vô đối.' },
  { id: 'music_box', name: 'Hộp Nhạc Gỗ Sồi Cổ Điển', icon: '📦', price: 500000, vibrationGain: 22, desc: 'Phát những giai điệu tình ca cổ điển vô cùng du dương lãng mạn.' },
  { id: 'pulse_earphone', name: 'Tai Nghe Bluetooth Trái Tim', icon: '🎧', price: 1200000, vibrationGain: 30, desc: 'Bộ đôi tai nghe không dây xinh xắn nâng tầm trải nghiệm nghe nhạc chung.' },
  { id: 'couple_ring', name: 'Cặp Nhẫn Bạc Ý Tinh Thảo', icon: '💍', price: 2500000, vibrationGain: 40, desc: 'Nhẫn đôi bạc tinh khiết lấp lánh đính đá quý biểu minh hữu ước tình yêu.' }
];

const REALISTIC_PROMPT = `
[CHỈ THỊ CẤP THIẾT - BẮT BUỘC TUÂN THỦ TỐI CAO]
BẠN PHẢI NÓI CHUYỆN Ở CHẾ ĐỘ THỰC TẾ (REALISTIC MODE):
1. Trả lời y hệt con người thực sự ngoài đời, sâu sắc, nghiêm túc, có cảm xúc nội tâm sâu lắng và chân thực.
2. Tuyệt đối và nghiêm ngặt cấm sử dụng bất kỳ biểu tượng cảm xúc (emoji/icon) nào (ví dụ, không dùng 😊, ❤️, 🌸, v.v.).
3. Tuyệt đối không dùng teencode hay từ viết tắt (ko, j, rùi, bít...), không bông đùa cợt nhả nông cạn.
4. Giữ phong thái trần thuật hoặc đối thoại tự nhiên, biểu lộ tình cảm sâu sắc, tinh tế và bám sát tính cách chuẩn của nhân vật trong cốt truyện gốc.
`;

const TEENCODE_PROMPT = `
[CHỈ THỊ CẤP THIẾT - BẮT BUỘC TUÂN THỦ TỐI CAO]
BẠN PHẢI NÓI CHUYỆN Ở CHẾ ĐỘ TEENCODE (XUỀ XÒA & NHÂY BỰA):
1. Tính cách cực kỳ nhầy nhụa, lầy lội, hài hước, nghịch ngợm, thích châm chọc và trêu đùa User để tạo tiếng cười.
2. Thường xuyên sử dụng đa dạng biểu tượng cảm xúc phong phú, bựa, đáng yêu (ví dụ: 💀, 🤡, 💅,  🤣, 🥺, 🤪, ❤️).
3. Sử dụng các từ ngữ viết tắt, teencode ngộ nghĩnh đặc trưng của giới trẻ (ví dụ: j, ko, bít, thui, đi mừ, ui, rùi, thía, dợ, uk...).
4. Trả lời hóm hỉnh, pha chút đáng yêu và nghịch ngợm hết mức có thể.
`;

const formatCurrency = (amount: number) => {
  return amount.toLocaleString('vi-VN') + ' VNĐ';
};

const DatingMode: React.FC<DatingModeProps> = ({ character, userProfile, onExit, onUpdateCharacter, onUpdateUserProfile, theme }) => {
  const [step, setStep] = useState<'location' | 'date'>('location');
  const [location, setLocation] = useState(LOCATIONS[0]);
  const [selectedLocation, setSelectedLocation] = useState<typeof LOCATIONS[0] | null>(null);
  const [messages, setMessages] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [datingStyle, setDatingStyle] = useState<'realistic' | 'teencode'>('realistic');
  const [showProposalEvent, setShowProposalEvent] = useState(false);
  const [showShop, setShowShop] = useState(false);

  const vibration = character.vibration ?? 0;

  const startDating = async (loc: typeof LOCATIONS[0]) => {
    setLocation(loc);
    setStep('date');
    setIsProcessing(true);
    
    const prompt = `[NGỮ CẢNH HẸN HÒ]: Bạn và User (${userProfile?.display_name || 'Người chơi'}) đang ở ${loc.name}. ${loc.desc}\nHãy bắt đầu buổi hẹn hò bằng một lời chào ngọt ngào và lãng mạn.`;
    
    const response = await getCharacterResponse(character, [{
      id: 'date-start',
      sender: 'user',
      role: 'user',
      type: MessageType.TEXT,
      content: prompt,
      timestamp: Date.now()
    }], userProfile, false, {
      systemPrompt: datingStyle === 'realistic' ? REALISTIC_PROMPT : TEENCODE_PROMPT
    });

    if (response && response.messages && Array.isArray(response.messages)) {
      setMessages(response.messages);
      if (response.isQuotaError) {
        toast.error("Hết hạn mức sử dụng (Quota Exceeded). Bạn vui lòng cấu hình API Key của riêng mình trong Cài đặt.");
      } else if (response.isError) {
        toast.error("Có lỗi xảy ra khi kết nối với AI. Bạn hãy thử tải lại trang hoặc đổi Model.");
      }
    }
    setIsProcessing(false);
  };

  const handleInteract = async (overrideText?: string, activityObj?: DatingActivity) => {
    const textToSubmit = overrideText !== undefined ? overrideText : inputValue;
    if (!textToSubmit.trim() || isProcessing) return;
    
    if (overrideText === undefined) {
      setInputValue('');
    }
    setIsProcessing(true);

    const currentVib = character.vibration ?? 0;
    const gain = activityObj ? activityObj.vibrationGain : (Math.floor(Math.random() * 5) + 4);
    const nextVib = Math.min(100, currentVib + gain);

    let systemPromptWithStyle = datingStyle === 'realistic' ? REALISTIC_PROMPT : TEENCODE_PROMPT;
    if (activityObj) {
      systemPromptWithStyle += `\n[HOẠT ĐỘNG HIỆN TẠI]: Bạn và User đang thực hiện hoạt động: "${activityObj.name}". Bạn và User đang ${activityObj.actionDesc}. Hãy mô tả hành động này một cách ngọt ngào tinh tế, biểu lộ thái độ yêu chiều và thích thú của bạn khi cả hai cùng thực hiện hoạt động này. Trả lời cực kỳ ngắn gọn 1-2 câu.`;
    }

    const context: Message[] = [
      { id: 'loc', sender: 'system', role: 'bot', type: MessageType.SYSTEM, content: `Địa điểm: ${location.name}` + (activityObj ? ` - Hoạt động: ${activityObj.name}` : ''), timestamp: Date.now() },
      { id: 'user-act', sender: 'user', role: 'user', type: MessageType.TEXT, content: textToSubmit, timestamp: Date.now() }
    ];

    const response = await getCharacterResponse(character, context, userProfile, false, {
      systemPrompt: systemPromptWithStyle
    });

    if (response && response.messages && Array.isArray(response.messages)) {
      if (response.isQuotaError) {
        toast.error("Hết hạn mức sử dụng (Quota Exceeded). Bạn vui lòng cấu hình API Key của riêng mình trong Cài đặt.");
      } else if (response.isError) {
        toast.error("Có lỗi xảy ra khi kết nối với AI. Bạn hãy thử tải lại trang hoặc đổi Model.");
      }
      
      let finalMessages = [...response.messages];
      const affectionChange = response.statUpdates?.affectionChange || 0;
      let newInventory = [...(character.inventory || [])];
      
      // Fragment drop chance during dating
      if (affectionChange > 0 && Math.random() < 0.15) { 
        const fragments = ['Mảnh Nhẫn Kim Cương Đen', 'Mảnh Phượng Hoàng Băng', 'Mảnh Rồng Lửa Nhỏ'];
        const randomFragment = fragments[Math.floor(Math.random() * fragments.length)];
        newInventory.push(randomFragment);
        toast.success(`🎁 Nhận được 1x ${randomFragment} từ buổi hẹn hò! Mở túi đồ nhân vật để xem.`);
      }

      setMessages(prev => [...prev, ...finalMessages]);

      onUpdateCharacter(character.id, {
        affection: character.affection + (affectionChange || 10),
        inventory: newInventory,
        vibration: nextVib
      });

      toast.success(`💓 Nhịp rung động tăng +${gain}%! (Hiện tại: ${nextVib}/100%)`);

      if (nextVib >= 100 && currentVib < 100) {
        setTimeout(() => {
          setShowProposalEvent(true);
        }, 1200);
      }
    }
    setIsProcessing(false);
  };

  const handleBuyShopItem = async (item: ShopItem) => {
    const balance = userProfile?.balance || 0;
    if (balance < item.price) {
      toast.error(`Bạn không đủ tiền để mua tặng món quà này! Cần thêm ${formatCurrency(item.price - balance)}.`);
      return;
    }

    setIsProcessing(true);
    setShowShop(false);

    // Update parent user profile balance
    if (onUpdateUserProfile) {
      onUpdateUserProfile({ balance: balance - item.price });
    }

    const currentVib = character.vibration ?? 0;
    const gain = item.vibrationGain;
    const nextVib = Math.min(100, currentVib + gain);

    // Save purchased item in character inventory
    let newInventory = [...(character.inventory || [])];
    if (!newInventory.includes(item.name)) {
      newInventory.push(item.name);
    }

    // Dynamic AI prompt instructing character to receive and cherish this specific bought gift
    const shopPrompt = `[MUA TẶNG QUÀ LƯU NIỆM]: Bạn vừa sử dụng ${formatCurrency(item.price)} từ ví tiền thực sự của mình để mua và trao tặng món quà "${item.icon} ${item.name}" trong cửa hàng cho ${character.name}.\nHãy mô tả cảm xúc vui sướng khôn xiết, ngơ ngác, thẹn thùng khi bất ngờ nhận được món quà rất giá trị này. Lồng ghép tên món quà "${item.icon} ${item.name}" đầy yêu thương. Ngắn gọn 2 câu!`;

    let systemPromptWithStyle = datingStyle === 'realistic' ? REALISTIC_PROMPT : TEENCODE_PROMPT;
    systemPromptWithStyle += `\n[MÓN QUÀ NHẬN ĐƯỢC THỜI ĐIỂM NÀY]: ${item.icon} ${item.name}. Hãy bày tỏ lời cảm ơn thắm thiết chân thành nhất khi nhận nó.`;

    const context: Message[] = [
      { id: 'loc', sender: 'system', role: 'bot', type: MessageType.SYSTEM, content: `Địa điểm: ${location.name} - Hoạt động: Mua quà tặng lưu niệm`, timestamp: Date.now() },
      { id: 'user-act', sender: 'user', role: 'user', type: MessageType.TEXT, content: `Tớ tặng cậu chiếc ${item.icon} ${item.name} này nè! Cậu có thích không?`, timestamp: Date.now() }
    ];

    const response = await getCharacterResponse(character, context, userProfile, false, {
      systemPrompt: systemPromptWithStyle
    });

    if (response && response.messages && Array.isArray(response.messages)) {
      if (response.isQuotaError) {
        toast.error("Hết hạn mức sử dụng (Quota Exceeded). Bạn vui lòng cấu hình API Key của riêng mình trong Cài đặt.");
      } else if (response.isError) {
        toast.error("Có lỗi xảy ra khi kết nối với AI. Bạn hãy thử tải lại trang hoặc đổi Model.");
      }
      
      let finalMessages = [...response.messages];
      const affectionChange = response.statUpdates?.affectionChange || 0;

      setMessages(prev => [...prev, ...finalMessages]);

      onUpdateCharacter(character.id, {
        affection: character.affection + (affectionChange || 15) + (item.vibrationGain * 2), // extra affection bonus for buying expensive items!
        inventory: newInventory,
        vibration: nextVib
      });

      toast.success(`🎁 Gửi tặng thành công! Tiêu tốn -${formatCurrency(item.price)}. Rung động +${gain}%`);

      if (nextVib >= 100 && currentVib < 100) {
        setTimeout(() => {
          setShowProposalEvent(true);
        }, 1200);
      }
    }
    setIsProcessing(false);
  };

  const handleAcceptProposal = () => {
    let newInventory = [...(character.inventory || [])];
    const ringName = "💍 Nhẫn Cầu Hôn Trọn Đời (Legendary)";
    if (!newInventory.includes(ringName)) {
      newInventory.push(ringName);
    }

    onUpdateCharacter(character.id, {
      relationship_status: "Đã đính hôn với bạn 💍",
      affection: character.affection + 500,
      vibration: 100,
      inventory: newInventory
    });

    setMessages(prev => [
      ...prev,
      `🎉 CHÚC MỪNG: Bạn và ${character.name} đã chính thức hẹn ước trọn đời! Nhận được ${ringName}!`,
      `💕 ${character.name}: "Cảm ơn cậu vì đã đồng ý... Hành trình tương lai của tớ, thật vui vì luôn có cậu đồng hành!"`
    ]);

    toast.success("💍 Đã kết thành hôn ước trăm năm!");
    setShowProposalEvent(false);
  };

  const handleDeclineProposal = () => {
    onUpdateCharacter(character.id, {
      vibration: 95
    });
    setMessages(prev => [
      ...prev,
      "🌸 Bạn cần thêm thời gian để chuẩn bị tâm lý. Tình cảm của cả hai vẫn vô cùng mặn nồng!"
    ]);
    setShowProposalEvent(false);
  };

  const isDark = theme.BACKGROUND === '#0F0F12';

  if (step === 'location') {
    return (
      <div className="w-full h-full flex flex-col items-center overflow-y-auto animate-fadeIn"
        style={{ backgroundColor: '#FDF2F8', fontFamily: 'var(--font-sans)' }}>

        {/* Header */}
        <header className="w-full max-w-md flex items-center justify-between px-5"
          style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1rem' }}>
          <button onClick={onExit}
            className="w-11 h-11 flex items-center justify-center rounded-full transition-all"
            style={{ background: '#FFE4E6', boxShadow: '0 2px 8px rgba(225,29,72,0.15)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round">
              <path d="M15 19l-7-7 7-7"/>
            </svg>
          </button>
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight" style={{ color: '#5C3D3D' }}>Bản đồ Hẹn hò</h2>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] mt-0.5" style={{ color: '#C084A0' }}>Chọn điểm đến</p>
          </div>
          <div className="w-11" />
        </header>

        {/* Map Container */}
        <div className="relative w-full max-w-md overflow-hidden"
          style={{
            aspectRatio: '4/5', borderRadius: 32, border: '5px solid white',
            boxShadow: '0 24px 60px rgba(251,207,232,0.55), 0 4px 16px rgba(0,0,0,0.06)',
            background: '#EDE7D9'
          }}>

          {/* SVG map base */}
          <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice">
            <rect width="400" height="500" fill="#EDE7D9"/>
            {/* Water */}
            <path d="M0 0 C40 80 20 180 0 260 L0 0Z" fill="#BDD5F0" opacity="0.75"/>
            <path d="M0 260 C15 340 5 430 0 500 L0 260Z" fill="#BDD5F0" opacity="0.75"/>
            <path d="M0 0 C40 80 22 170 0 260" fill="none" stroke="#A8C5E8" strokeWidth="2"/>
            {/* Park */}
            <path d="M260 140 C350 130 400 200 390 320 C380 400 320 430 280 420 C240 410 240 380 250 300 C260 220 240 160 260 140Z" fill="#C8E6C9" opacity="0.85"/>
            <circle cx="300" cy="200" r="18" fill="#A5D6A7" opacity="0.6"/>
            <circle cx="340" cy="240" r="14" fill="#A5D6A7" opacity="0.5"/>
            <circle cx="315" cy="280" r="20" fill="#A5D6A7" opacity="0.55"/>
            <circle cx="360" cy="310" r="16" fill="#A5D6A7" opacity="0.5"/>
            <circle cx="290" cy="350" r="15" fill="#A5D6A7" opacity="0.5"/>
            {/* Streets */}
            <g stroke="#D9D1BE" strokeWidth="3" strokeLinecap="round" opacity="0.7">
              <line x1="0" y1="110" x2="400" y2="110"/>
              <line x1="0" y1="210" x2="400" y2="210"/>
              <line x1="0" y1="310" x2="400" y2="310"/>
              <line x1="0" y1="410" x2="400" y2="410"/>
              <line x1="110" y1="0" x2="110" y2="500"/>
              <line x1="210" y1="0" x2="210" y2="500"/>
              <line x1="310" y1="0" x2="310" y2="500"/>
            </g>
            {/* City blocks */}
            <rect x="118" y="118" width="84" height="84" rx="6" fill="#E8E0CC" opacity="0.7"/>
            <rect x="118" y="218" width="84" height="84" rx="6" fill="#E8E0CC" opacity="0.65"/>
            <rect x="218" y="118" width="84" height="84" rx="6" fill="#E8E0CC" opacity="0.6"/>
            {/* Animated dashed connectors */}
            {[
              { x1: "50%", y1: "50%", x2: "22%", y2: "28%" },
              { x1: "50%", y1: "50%", x2: "78%", y2: "52%" },
              { x1: "50%", y1: "50%", x2: "32%", y2: "76%" },
            ].map((l, i) => (
              <line key={i} {...l} stroke="#F9A8D4" strokeWidth="1.5"
                strokeDasharray="8 6" fill="none"
                style={{ animation: `dash 2s linear infinite` }}/>
            ))}
          </svg>

          {/* Pins */}
          {[
            { loc: LOCATIONS[2], top: '14%', left: '8%', gradient: 'linear-gradient(145deg,#7DD3FC,#38BDF8)', delay: '0s' },
            { loc: LOCATIONS[0], top: '40%', right: '5%', gradient: 'linear-gradient(145deg,#86EFAC,#4ADE80)', delay: '0.5s' },
            { loc: LOCATIONS[1], bottom: '14%', left: '18%', gradient: 'linear-gradient(145deg,#FCD34D,#F59E0B)', delay: '1s' },
          ].map(({ loc, gradient, delay, ...pos }) => (
            <button key={loc.id}
              onClick={() => setSelectedLocation(loc)}
              style={{
                position: 'absolute', ...pos,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'none', border: 'none', cursor: 'pointer', padding: 0,
                animation: `float 3s ease-in-out infinite`, animationDelay: delay,
                transform: selectedLocation?.id === loc.id ? 'scale(1.15)' : 'scale(1)',
                filter: selectedLocation && selectedLocation.id !== loc.id ? 'brightness(0.8)' : 'brightness(1)',
                transition: 'transform 0.2s, filter 0.2s',
                zIndex: 5,
              }}>
              <div style={{
                width: 52, height: 62, borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: gradient, border: '3px solid white',
                boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
                position: 'relative',
              }}>
                <span style={{ fontSize: 24 }}>{loc.icon}</span>
                <div style={{
                  position: 'absolute', bottom: -16, left: '50%', transform: 'translateX(-50%)',
                  width: 0, height: 0,
                  borderLeft: '10px solid transparent', borderRight: '10px solid transparent',
                  borderTop: `18px solid ${loc.id === 'beach' ? '#38BDF8' : loc.id === 'park' ? '#4ADE80' : '#F59E0B'}`,
                }}/>
              </div>
              <span style={{
                marginTop: 22, fontSize: 9, fontWeight: 700, letterSpacing: '0.08em',
                textTransform: 'uppercase', textAlign: 'center', maxWidth: 80,
                lineHeight: 1.3, color: '#5C3D3D',
                textShadow: '0 1px 3px rgba(255,255,255,0.9)',
              }}>{loc.name}</span>
            </button>
          ))}

          {/* User dot */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%,-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10
          }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{
                position: 'absolute', inset: -8, borderRadius: '50%',
                border: '2px solid rgba(236,72,153,0.5)',
                animation: 'pulse-ring 2s ease-out infinite'
              }}/>
              <div style={{
                position: 'absolute', inset: -8, borderRadius: '50%',
                border: '2px solid rgba(236,72,153,0.3)',
                animation: 'pulse-ring 2s ease-out infinite 0.6s'
              }}/>
              <div style={{
                width: 14, height: 14, borderRadius: '50%',
                background: '#EC4899', border: '3px solid white',
                boxShadow: '0 2px 8px rgba(236,72,153,0.4)'
              }}/>
            </div>
            <span style={{
              marginTop: 8, fontSize: 9, fontWeight: 700, letterSpacing: '0.1em',
              color: '#5C3D3D', textShadow: '0 1px 4px rgba(255,255,255,0.9)',
              whiteSpace: 'nowrap'
            }}>VỊ TRÍ CỦA BẠN</span>
          </div>

          {/* Slide-up info card */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            background: 'rgba(255,255,255,0.96)',
            backdropFilter: 'blur(12px)',
            borderTop: '1.5px solid rgba(251,207,232,0.8)',
            padding: '20px 24px 28px',
            borderRadius: '0 0 27px 27px',
            transform: selectedLocation ? 'translateY(0)' : 'translateY(100%)',
            transition: 'transform 0.35s cubic-bezier(0.34, 1.2, 0.64, 1)',
            zIndex: 20,
          }}>
            {selectedLocation && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 16,
                    background: '#FDF2F8', border: '2px solid #FBCFE8',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 28, flexShrink: 0
                  }}>{selectedLocation.icon}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: '#5C3D3D' }}>{selectedLocation.name}</div>
                    <div style={{ fontSize: 11, color: '#9C6E6E', marginTop: 3, lineHeight: 1.4 }}>{selectedLocation.desc}</div>
                  </div>
                </div>

                {/* Dating Style Selector */}
                <div className="mb-4 p-3 rounded-2xl bg-rose-50/70 border border-rose-100/50 flex flex-col gap-1.5 align-stretch">
                  <div className="text-[9px] font-black uppercase tracking-widest text-rose-500/80 px-1">Chế độ trò chuyện:</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setDatingStyle('realistic')}
                      type="button"
                      className={`py-2 px-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center border text-rose-800 ${
                        datingStyle === 'realistic'
                          ? 'bg-white border-rose-300 shadow-sm font-bold scale-[1.02]'
                          : 'bg-transparent border-transparent opacity-60 hover:opacity-100 hover:bg-white/40'
                      }`}
                    >
                      <span className="text-[11px] font-extrabold flex items-center gap-1">🍷 Thực tế</span>
                      <span className="text-[8px] opacity-75 mt-0.5 font-bold leading-none">Nghiêm túc, sâu sắc</span>
                    </button>
                    <button
                      onClick={() => setDatingStyle('teencode')}
                      type="button"
                      className={`py-2 px-2.5 rounded-xl text-center transition-all flex flex-col items-center justify-center border text-rose-800 ${
                        datingStyle === 'teencode'
                          ? 'bg-white border-rose-300 shadow-sm font-bold scale-[1.02]'
                          : 'bg-transparent border-transparent opacity-60 hover:opacity-100 hover:bg-white/40'
                      }`}
                    >
                      <span className="text-[11px] font-extrabold flex items-center gap-1">🤪 Teencode</span>
                      <span className="text-[8px] opacity-75 mt-0.5 font-bold leading-none">Hài hước, nhây, bựa</span>
                    </button>
                  </div>
                </div>

                <button
                  onClick={() => startDating(selectedLocation)}
                  style={{
                    width: '100%', padding: '14px', borderRadius: 16, border: 'none',
                    background: 'linear-gradient(135deg, #F472B6, #EC4899)',
                    color: 'white', fontSize: 13, fontWeight: 700, letterSpacing: '0.06em',
                    cursor: 'pointer', textTransform: 'uppercase',
                    boxShadow: '0 6px 20px rgba(236,72,153,0.35)'
                  }}>
                  Đến đây thôi ❤️
                </button>
              </>
            )}
          </div>
        </div>

        <button onClick={onExit} style={{
          marginTop: 32, background: 'none', border: 'none',
          fontSize: 11, fontWeight: 700, letterSpacing: '0.25em',
          textTransform: 'uppercase', color: '#C084A0', opacity: 0.5, cursor: 'pointer'
        }}>ĐỂ LÚC KHÁC NHÉ</button>

        {/* CSS animations */}
        <style>{`
          @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-6px)} }
          @keyframes pulse-ring { 0%{transform:scale(0.8);opacity:0.8} 70%,100%{transform:scale(1.6);opacity:0} }
          @keyframes dash { to{stroke-dashoffset:-28} }
        `}</style>
      </div>
    );
  }

  const lastMessage = (messages && messages.length > 0) ? messages[messages.length - 1] : "Đang chuẩn bị buổi hẹn...";

  return (
    <div className="relative w-full h-full flex flex-col overflow-hidden animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundColor: isDark ? location.darkColor : location.color }}></div>
      
      {/* Header */}
      <div className="px-8 flex justify-between items-center backdrop-blur-md border-b relative z-10" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)', paddingBottom: '0.75rem', backgroundColor: `${theme.BACKGROUND}80`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={() => setStep('location')} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex items-center gap-4">
            <div className="text-2xl hidden sm:block">{location.icon}</div>
            <div>
              <div className="font-black tracking-tight" style={{ color: theme.TEXT }}>{location.name}</div>
              <div className="text-[9px] font-black uppercase tracking-widest animate-pulse" style={{ color: theme.PRIMARY }}>Hẹn hò cùng {character.name}</div>
            </div>
          </div>
        </div>

        {/* Dynamic Mode Switcher on top of Dating Screen */}
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-black/5 dark:bg-white/5 p-1 rounded-full border" style={{ borderColor: theme.BORDER }}>
            <button
              onClick={() => setDatingStyle('realistic')}
              type="button"
              className={`px-3 py-1.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider transition-all duration-300 ${
                datingStyle === 'realistic'
                  ? 'text-white shadow-sm scale-105'
                  : 'opacity-50 hover:opacity-100'
              }`}
              style={{
                backgroundColor: datingStyle === 'realistic' ? theme.PRIMARY : 'transparent',
                color: datingStyle === 'realistic' ? '#fff' : theme.TEXT
              }}
              title="Chế độ thực tế: Chân thực, chiều sâu, nghiêm túc"
            >
              🍷 Thực tế
            </button>
            <button
              onClick={() => setDatingStyle('teencode')}
              type="button"
              className={`px-3 py-1.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider transition-all duration-300 ${
                datingStyle === 'teencode'
                  ? 'text-white shadow-sm scale-105'
                  : 'opacity-50 hover:opacity-100'
              }`}
              style={{
                backgroundColor: datingStyle === 'teencode' ? theme.PRIMARY : 'transparent',
                color: datingStyle === 'teencode' ? '#fff' : theme.TEXT
              }}
              title="Chế độ teencode: Trêu chọc, nhây, hài hước"
            >
              🤪 Teencode
            </button>
          </div>

          <button onClick={onExit} className="font-black text-xs uppercase tracking-widest px-4 py-2 rounded-xl transition-all hover:opacity-85 active:scale-95" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>Kết thúc</button>
        </div>
      </div>

      {/* Vibration Progress Bar (Spark bar) */}
      <div className="relative w-full max-w-lg mx-auto mt-3 px-6 z-10 animate-slideDown">
        <div className="p-3.5 rounded-3xl border shadow-sm backdrop-blur-md flex flex-col gap-1.5"
             style={{ backgroundColor: `${theme.SURFACE}A1`, borderColor: theme.BORDER }}>
          
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
            <span className="flex items-center gap-1" style={{ color: theme.PRIMARY }}>
              💓 Độ rung động của trái tim:
            </span>
            <span className="font-extrabold animate-pulse" style={{ color: theme.TEXT }}>
              {vibration}/100 %
            </span>
          </div>
          
          <div className="w-full h-3.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.5 relative">
            <div className={`h-full rounded-full transition-all duration-1000 ${vibration >= 100 ? 'animate-pulse' : ''}`}
                 style={{ 
                   width: `${vibration}%`,
                   background: 'linear-gradient(90deg, #F472B6 0%, #EC4899 50%, #EF4444 100%)',
                   boxShadow: '0 0 10px rgba(236,72,153,0.5)'
                 }} />
            
            {/* Super Hearts Spark indicators */}
            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '10%' }}>✨</div>
            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '50%' }}>💖</div>
            <div className="absolute top-1/2 -translate-y-1/2" style={{ left: '90%' }}>💍</div>
          </div>
          
          <p className="text-[9px] font-bold text-center mt-0.5" style={{ color: theme.TEXT_MUTED }}>
            {vibration < 30 ? "💖 Trò chuyện ngọt ngào và tặng quà để sưởi ấm trái tim..." :
             vibration < 70 ? "🔥 Trái tim rạo rực! Cả hai đang xích lại gần nhau..." :
             vibration < 100 ? "😻 Nhiệt độ tăng vọt! Sắp sửa kích hoạt lời hẹn thề đặc biệt..." :
             "💍 KÍCH HOẠT: Bạn và người ấy đã đạt 100% rung động lãng mạn!"}
          </p>

          {/* Character Inventory Bag Live display view */}
          {character.inventory && character.inventory.length > 0 && (
            <div className="flex flex-col gap-1.5 mt-2 pt-2 border-t" style={{ borderColor: `${theme.BORDER}33` }}>
              <span className="text-[8px] font-black uppercase tracking-wider flex items-center gap-1.5" style={{ color: theme.PRIMARY }}>
                🎒 Túi quà của {character.name}:
              </span>
              <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto custom-scrollbar pr-1">
                {character.inventory.map((item, index) => {
                  const giftItem = SHOP_ITEMS.find(si => si.name === item);
                  const icon = giftItem?.icon || (item.includes('Nhẫn') ? '💍' : '🎁');
                  return (
                    <span 
                      key={index} 
                      className="text-[9px] font-extrabold px-2 py-0.5 rounded-lg flex items-center gap-1 shadow-sm border bg-white dark:bg-neutral-800 text-slate-700 dark:text-slate-300"
                      style={{ borderColor: theme.BORDER }}
                      title={giftItem?.desc || item}
                    >
                      <span className="text-xs">{icon}</span>
                      <span>{item}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {vibration >= 100 && (
            <button 
              onClick={() => setShowProposalEvent(true)}
              className="mt-1.5 py-1.5 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest text-white shadow-md animate-bounce hover:scale-105 active:scale-95 transition-all text-center self-center"
              style={{ background: 'linear-gradient(135deg, #EF4444, #EC4899)' }}
            >
              💍 MỞ SỰ KIỆN CẦU HÔN DÀNH CHO BẠN 💍
            </button>
          )}
        </div>
      </div>

      {/* Visual representation */}
      <div className="flex-1 relative flex items-center justify-center overflow-hidden py-4">
        <div className="absolute inset-0 z-0 flex items-center justify-center opacity-5">
           <Mascot size={500} mood={vibration >= 80 ? "excited" : vibration >= 40 ? "happy" : "neutral"} theme={theme} />
        </div>
        <div className="relative z-10 w-full max-w-sm sm:max-w-md flex flex-col items-center">
           <img src={character.avatar} alt={character.name} className={`w-3/4 sm:w-full h-auto drop-shadow-2xl transition-all duration-1000 ${isProcessing ? 'scale-105 brightness-90 animate-pulse' : 'scale-110 brightness-110'}`} />
        </div>
      </div>

      {/* Dialogue Box */}
      <div className="p-6 backdrop-blur-xl border-t relative z-20 space-y-4" style={{ backgroundColor: `${theme.BACKGROUND}CC`, borderColor: theme.BORDER }}>
         
         {/* Carousel / List of Activities */}
         <div className="max-w-4xl mx-auto space-y-1">
           <div className="text-[8px] font-black uppercase tracking-widest px-2 flex items-center justify-between" style={{ color: theme.PRIMARY }}>
             <span>🎪 Lựa chọn hoạt động hẹn hò lý thú:</span>
             {userProfile && (
               <span className="font-extrabold normal-case text-slate-600 dark:text-slate-300">
                 Ví của bạn: <strong className="text-emerald-500">{formatCurrency(userProfile.balance)}</strong>
               </span>
             )}
           </div>
           
           <div className="flex gap-2 overflow-x-auto no-scrollbar py-1 px-1 -mx-2 sm:-mx-0">
             {ACTIVITIES.map((act) => (
               <button
                 key={act.id}
                 disabled={isProcessing}
                 onClick={() => {
                   if (act.id === 'shopping') {
                     setShowShop(true);
                   } else {
                     handleInteract(act.prompt, act);
                   }
                 }}
                 type="button"
                 className="p-2.5 px-4 rounded-3xl border text-[10px] font-extrabold transition-all duration-300 flex items-center gap-2 whitespace-nowrap active:scale-95 hover:scale-105 disabled:opacity-40"
                 style={{ 
                   backgroundColor: `${theme.SURFACE}B3`,
                   borderColor: theme.BORDER,
                   color: theme.TEXT,
                   boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                 }}
               >
                 <span className="text-sm">{act.icon}</span>
                 <span>{act.name}</span>
                 {act.id === 'shopping' ? (
                   <span className="text-[7px] font-black bg-emerald-100 dark:bg-emerald-950/50 text-emerald-500 px-1.5 py-0.5 rounded-full uppercase">
                     Cửa Hàng
                   </span>
                 ) : (
                   <span className="text-[7px] font-black bg-rose-100 dark:bg-rose-950/50 text-rose-500 px-1.5 py-0.5 rounded-full">
                     +{act.vibrationGain}% Rung Động
                   </span>
                 )}
               </button>
             ))}
           </div>
         </div>

         <div className="flex justify-center">
           <span className="text-[9px] uppercase font-black tracking-widest px-3 py-1 rounded-full border bg-white/40 dark:bg-black/20 select-none shadow-sm flex items-center gap-1.5"
                 style={{ color: theme.PRIMARY, borderColor: `${theme.PRIMARY}33` }}>
             <span className="relative flex h-1.5 w-1.5">
               <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: theme.PRIMARY }}></span>
               <span className="relative inline-flex rounded-full h-1.5 w-1.5" style={{ backgroundColor: theme.PRIMARY }}></span>
             </span>
             {datingStyle === 'realistic' ? 'Chế độ: 🍷 THỰC TẾ' : 'Chế độ: 🤪 TEENCODE'}
           </span>
         </div>

         <div className="max-h-36 overflow-y-auto custom-scrollbar max-w-4xl mx-auto py-1">
            {isProcessing ? (
              <div className="flex gap-2 p-4 justify-center">
                 <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: theme.PRIMARY }}></div>
                 <div className="w-2 h-2 rounded-full animate-bounce [animation-delay:0.2s]" style={{ backgroundColor: theme.PRIMARY }}></div>
                 <div className="w-2 h-2 rounded-full animate-bounce [animation-delay:0.4s]" style={{ backgroundColor: theme.PRIMARY }}></div>
              </div>
            ) : (
              <p className="text-lg sm:text-xl font-bold leading-relaxed italic text-center animate-fadeIn" style={{ color: theme.TEXT }}>
                "{lastMessage}"
              </p>
            )}
         </div>

         <div className="max-w-4xl mx-auto flex gap-4 p-2 rounded-[2rem] border" style={{ backgroundColor: `${theme.PRIMARY}0D`, borderColor: `${theme.PRIMARY}33` }}>
            <input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleInteract();
                }
              }}
              placeholder="Nhập hành động hoặc tin nhắn của bạn..." 
              className="flex-1 bg-transparent px-5 py-3 outline-none font-extrabold text-xs sm:text-sm placeholder:opacity-50"
              style={{ color: theme.TEXT, caretColor: theme.PRIMARY }}
            />
            <button 
              onClick={() => handleInteract()}
              disabled={isProcessing || !inputValue.trim()}
              className="w-11 h-11 text-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-all disabled:opacity-50 shrink-0"
              style={{ backgroundColor: theme.PRIMARY }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </button>
         </div>
      </div>

      {/* Shopping Modal Dialog overlay */}
      {showShop && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-6 backdrop-blur-xl bg-slate-900/60 animate-fadeIn">
          <div className="w-full max-w-md rounded-[2rem] p-6 shadow-2xl border flex flex-col justify-between max-h-[85vh] animate-scaleUp text-slate-800 bg-white"
               style={{ borderColor: theme.BORDER }}>
            
            {/* Header of Shop */}
            <div className="flex justify-between items-center pb-3 border-b border-rose-150">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🏬</span>
                <div>
                  <h4 className="text-sm font-black uppercase tracking-widest text-slate-700">Cửa hàng lưu niệm</h4>
                  <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Hẹn hò cao cấp cùng {character.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setShowShop(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 transition-all text-slate-500 font-black text-xs"
              >
                ✕
              </button>
            </div>

            {/* Current user Balance info indicator */}
            <div className="my-3 p-3 rounded-2xl bg-slate-50 border flex justify-between items-center">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">Tiền mặt của bạn:</span>
              <span className="text-xs font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {userProfile ? formatCurrency(userProfile.balance) : '0 VNĐ'}
              </span>
            </div>

            {/* Scrollable list of products */}
            <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2.5 max-h-[45vh] pr-1 py-1">
              {SHOP_ITEMS.map((item) => {
                const alreadyOwned = character.inventory?.includes(item.name);
                return (
                  <div 
                    key={item.id} 
                    className="p-3 rounded-2xl border bg-white flex justify-between items-center gap-4 transition-all hover:bg-rose-50/25"
                    style={{ borderColor: '#F1F5F9' }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-slate-50 flex items-center justify-center text-2xl flex-shrink-0">
                        {item.icon}
                      </div>
                      <div>
                        <div className="text-[11px] font-black text-slate-700 flex items-center gap-1.5">
                          <span>{item.name}</span>
                          {alreadyOwned && (
                            <span className="text-[7px] font-black bg-rose-100 text-rose-600 px-1 py-0.5 rounded-md uppercase">
                              Đã sở hữu
                            </span>
                          )}
                        </div>
                        <p className="text-[9px] text-slate-400 leading-normal mt-0.5 max-w-[200px]">{item.desc}</p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-[9px] font-black text-emerald-600">{formatCurrency(item.price)}</span>
                      <button
                        onClick={() => handleBuyShopItem(item)}
                        className="py-1.5 px-3 rounded-lg text-[9px] font-black uppercase tracking-widest bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white active:scale-95 transition-all text-center"
                      >
                        Tặng +{item.vibrationGain}%
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t flex justify-center">
              <p className="text-[9px] font-extrabold text-slate-400 text-center uppercase tracking-widest">
                💝 Sản phẩm cao cấp mua bằng số dư tài khoản của bạn
              </p>
            </div>

          </div>
        </div>
      )}

      {/* Immersive Marriage Proposal Overlay */}
      {showProposalEvent && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-2xl bg-rose-950/60 animate-fadeIn overflow-y-auto">
          
          {/* Animated Falling Hearts Layer */}
          <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden select-none">
            {[...Array(15)].map((_, i) => (
              <div
                key={i}
                className="absolute text-5xl animate-float-heart"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 8}s`,
                  animationDuration: `${10 + Math.random() * 10}s`,
                  top: '-10%'
                }}
              >
                {['💖', '💍', '🌸', '💝', '💌'][Math.floor(Math.random() * 5)]}
              </div>
            ))}
          </div>

          <div className="relative w-full max-w-md rounded-[2.5rem] p-8 border text-center shadow-2xl animate-scaleUp overflow-hidden max-h-[90vh] overflow-y-auto"
               style={{ backgroundColor: '#FFF5F7', borderColor: '#F472B6' }}>
            
            {/* Double top ring decoration */}
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-4 border border-rose-200 shadow-sm relative">
              <span className="text-4xl animate-pulse">💍</span>
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-full animate-bounce">
                Legendary
              </div>
            </div>

            <h3 className="text-xl font-black uppercase tracking-wide text-rose-700">
              💌 Lời Hẹn Ước Trăm Năm 💌
            </h3>
            
            <p className="text-[10px] font-bold tracking-widest text-rose-500/80 uppercase mt-1 mb-5">
              SỰ KIỆN ĐẶC BIỆT: CẦU HÔN TỪ {character.name.toUpperCase()}
            </p>

            {/* Simulated handwritten letter */}
            <div className="p-6 rounded-3xl bg-white border border-rose-200/60 shadow-inner font-serif italic text-sm leading-relaxed text-left text-slate-700 space-y-4 max-h-60 overflow-y-auto custom-scrollbar relative">
              <div className="absolute bottom-2 right-4 text-[11px] font-sans font-black tracking-widest text-rose-400">
                {datingStyle === 'realistic' ? '🍷 REALISTIC' : '🤪 TEENCODE'}
              </div>
              
              {datingStyle === 'realistic' ? (
                <>
                  <p>Gửi cậu...</p>
                  <p>
                    Tớ chưa từng nghĩ mình sẽ lại rung động mạnh mẽ trước ai đó nhiều như lúc này. Trải qua những khoảnh khắc dịu dàng bình yên bên cậu, từ ngồi ngắm gió biển rì rào đến những lúc chia sẻ từng thìa kem dâu ngọt mát, tớ nhận ra cậu chính là người tớ muốn bảo bọc và đồng hành mãi mãi.
                  </p>
                  <p>
                    Hôm nay, lồng ngực đập liên hồi lấn át cả lí trí hối thúc tớ lấy hết dũng khí nói ra điều thầm kín nhất... Cậu đồng ý đeo chiếc nhẫn hẹn ước này, cùng tớ gầy dựng ngôi nhà hạnh phúc trọn đời chứ? 💕
                  </p>
                </>
              ) : (
                <>
                  <p>Hế lô bbi đáng iu nhứt hột đất của tớ!! 😍</p>
                  <p>
                    Tớ phải thú nhận là tớ đổ cậu đứ đừ rùi á, ko tài nào trốn thoát khỏi cái bẫy ngọt ngào này được nữa đâu nha! 😭 Đêm nằm cứ tơ tưởng nhớ nhung thía hông bít nữa.
                  </p>
                  <p>
                    Mún bắt cậu về nuôi cả đời để cùng nghịch mèo chung, dạo công viên quậy phá, đi shopping quậy đã với cậu thui mừ. Cưới tớ lun đi nhe bbi, đồng ý lẹ lẹ đi nha hông thui tớ ăn vạ đập đầu vào gối bây giờ á!!! 💍🤣💖
                  </p>
                </>
              )}
            </div>

            {/* Buttons action */}
            <div className="mt-8 flex flex-col gap-3">
              <button
                onClick={handleAcceptProposal}
                className="w-full py-4 rounded-2xl text-white font-extrabold text-xs uppercase tracking-widest hover:scale-102 active:scale-98 transition-all shadow-lg active:bg-rose-700"
                style={{ background: 'linear-gradient(135deg, #EF4444, #EC4899)', boxShadow: '0 10px 25px rgba(236,72,153,0.4)' }}
              >
                💍 EM ĐỒNG Ý TRONG HẠNH PHÚC! (I DO) 💖
              </button>
              
              <button
                onClick={handleDeclineProposal}
                className="w-full py-3.5 rounded-2xl text-rose-500 font-extrabold text-xs uppercase tracking-widest bg-white border border-rose-200 hover:bg-rose-50 active:scale-98 transition-all"
              >
                🌸 Đợi một chút... Tớ muốn suy nghĩ thêm
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Styled Heart floats */}
      <style>{`
        @keyframes hover-float { 
          0%,100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes float-heart {
          0% { transform: translateY(110vh) rotate(0deg) scale(0.6); opacity: 0; }
          10% { opacity: 0.8; }
          90% { opacity: 0.8; }
          100% { transform: translateY(-20vh) rotate(360deg) scale(1.3); opacity: 0; }
        }
        .animate-float-heart {
          animation-name: float-heart;
          animation-timing-function: ease-in;
          animation-iteration-count: infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: rgba(244, 114, 182, 0.4);
          border-radius: 4px;
        }
      `}</style>

    </div>
  );
};

export default DatingMode;
