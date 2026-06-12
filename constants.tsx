
import React from 'react';
import { CharacterProfile, LokipediaCategory, CardTier } from './types';
import { Circle, Star, Medal, Gem, Shield, Coffee, Gift, Wrench, Puzzle, Globe, Newspaper, Scale, Palette, Brain, PartyPopper, Clapperboard, Smile, Flame } from 'lucide-react';

export const resolveCardTier = (balance: number): CardTier => {
  if (balance >= 1000000000) return CardTier.BLACK;
  if (balance >= 99000000) return CardTier.DIAMOND;
  if (balance >= 10000000) return CardTier.PLATINUM;
  if (balance >= 100000) return CardTier.GOLD;
  return CardTier.STANDARD;
};

export const TIER_THEMES = {
  [CardTier.STANDARD]: { label: "Standard Silver", classes: "from-pink-300 to-pink-500", icon: <Circle className="w-5 h-5" /> },
  [CardTier.GOLD]: { label: "Gold Premium", classes: "from-yellow-400 via-amber-500 to-amber-600", icon: <Star className="w-5 h-5 text-yellow-400" /> },
  [CardTier.PLATINUM]: { label: "Platinum Elite", classes: "from-slate-400 via-slate-500 to-slate-600", icon: <Medal className="w-5 h-5 text-slate-400" /> },
  [CardTier.DIAMOND]: { label: "Diamond Infinity", classes: "from-cyan-400 via-blue-500 to-blue-600", icon: <Gem className="w-5 h-5 text-cyan-400" /> },
  [CardTier.BLACK]: { label: "Black Centurion", classes: "from-gray-900 via-gray-800 to-black", icon: <Shield className="w-5 h-5 text-gray-900" /> }
};

export const THEMES = {
  DARK: {
    BACKGROUND: "#0A0A0A",
    SURFACE: "#1A1A1A",
    PRIMARY: "#D4AF37", // Gold
    ACCENT: "#FFD700", // Bright Gold
    TEXT: "#E0E0E0",
    TEXT_MUTED: "#888888",
    BORDER: "#333333",
    CARD_BG: "#121212",
    ICON: '🌙'
  },
  LIGHT: {
    BACKGROUND: "#FEF9E7",
    SURFACE: "#FFFFFF",
    PRIMARY: "#F9E79F",
    ACCENT: "#F7DC6F",
    TEXT: "#7D6608",
    TEXT_MUTED: "#9E9E9E",
    BORDER: "#FCF3CF",
    CARD_BG: "#FFFFFF",
    ICON: '☀️'
  },
  MEADOW: {
    BACKGROUND: "#FFF0F5", // Pastel Pink
    SURFACE: "#FFFDF9", // Cream White
    PRIMARY: "#FFB6C1", // Light Pink
    ACCENT: "#FF69B4", // Hot Pink
    TEXT: "#8B4513", // Saddle Brown
    TEXT_MUTED: "#BC8F8F", // Rosy Brown
    BORDER: "#FFC0CB", // Pink
    CARD_BG: "#FFFDF9",
    ICON: '🌸'
  },
  OCEAN: {
    BACKGROUND: "#E0F7FA", // Baby Blue
    SURFACE: "#F0F8FF", // Alice Blue
    PRIMARY: "#B2EBF2", // Light Cyan
    ACCENT: "#00ACC1", // Darker Cyan
    TEXT: "#006064", // Dark Teal
    TEXT_MUTED: "#4DD0E1", // Muted Cyan
    BORDER: "#80DEEA", // Cyan
    CARD_BG: "#F0F8FF",
    ICON: '🌊'
  },
  AURORA: {
    BACKGROUND: "linear-gradient(135deg, #E0F2F1 0%, #F3E5F5 50%, #FFF9C4 100%)", // Mint to Lavender to Yellow
    SURFACE: "#FFFFFF",
    PRIMARY: "#D1C4E9", // Deep Purple
    ACCENT: "#FFD54F", // Amber
    TEXT: "#4527A0", // Deep Purple
    TEXT_MUTED: "#7E57C2", // Purple
    BORDER: "#B39DDB", // Lavender
    CARD_BG: "#FFFFFF",
    ICON: '⭐'
  }
};

export const COLORS = {
  PRIMARY: "#F9E79F",
  PRIMARY_SOFT: "#FCF3CF",
  SURFACE_LIGHT: "#FEF9E7",
  BACKGROUND: "#FEF9E7",
  ACCENT_BLUSH: "#F7DC6F",
  ACCENT_DARK: "#F4D03F",
  TEXT_PRIMARY: "#7D6608",
  WARNING: "#F6C34D",
  SECONDARY_PURPLE: "#7A4FBF",
  SECONDARY_BLUE: "#6EC1E4",
  SURFACE_CREAM: "#FFFDF0"
};

export const RELATIONSHIP_STAGES = [
  "Hận đến xương tủy",
  "Chán ghét",
  "Xa lạ",
  "Quen biết",
  "Bạn bè",
  "Thân thiết",
  "Tri kỷ",
  "Tâm giao",
  "Không thể thay thế"
];

export const getRelationshipStage = (affection: number) => {
  if (affection <= -100) return RELATIONSHIP_STAGES[0];
  if (affection < 0) return RELATIONSHIP_STAGES[1];
  
  const index = Math.min(Math.floor(affection / 100), RELATIONSHIP_STAGES.length - 3);
  return RELATIONSHIP_STAGES[index + 2];
};

export const getAffectionLevel = (affection: number) => {
  return Math.floor(affection / 100);
};

export const getAffectionProgress = (affection: number) => {
  if (affection < 0) {
    return 100 + (affection % 100);
  }
  return affection % 100;
};

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  icon: React.ReactNode;
  description: string;
  category: 'gift' | 'food' | 'tool' | 'fragment';
  rarity?: 'common' | 'rare' | 'epic' | 'legendary';
  affectionGain?: number;
}

export const SHOP_ITEMS: ShopItem[] = [
  // Food
  { id: 'item_1', name: 'Socola Sữa', price: 50, icon: <img src="https://cdn-icons-png.flaticon.com/512/2553/2553691.png" alt="Chocolate" className="w-10 h-10 object-contain" />, description: 'Một thanh socola ngọt ngào. Tăng 1 điểm thân mật.', category: 'food', rarity: 'common', affectionGain: 1 },
  { id: 'item_2', name: 'Trà Sữa Matcha', price: 80, icon: <img src="https://cdn-icons-png.flaticon.com/512/3050/3050115.png" alt="Matcha" className="w-10 h-10 object-contain" />, description: 'Thức uống yêu thích của Aetheria. Tăng 1 điểm thân mật.', category: 'food', rarity: 'common', affectionGain: 1 },
  { id: 'item_11', name: 'Bánh Mochi Dâu', price: 120, icon: <img src="https://cdn-icons-png.flaticon.com/512/590/590685.png" alt="Strawberry" className="w-10 h-10 object-contain" />, description: 'Bánh dẻo nhân dâu tây thơm lừng. Tăng 2 điểm thân mật.', category: 'food', rarity: 'common', affectionGain: 2 },
  { id: 'item_12', name: 'Cà Phê Đen', price: 60, icon: <Coffee className="w-10 h-10 text-amber-800" />, description: 'Tỉnh táo ngay tức thì. Tăng 1 điểm thân mật.', category: 'food', rarity: 'common', affectionGain: 1 },
  
  // Gift
  { id: 'item_3', name: 'Gấu Bông Nhỏ', price: 250, icon: <img src="https://cdn-icons-png.flaticon.com/512/3082/3082025.png" alt="Teddy Bear" className="w-10 h-10 object-contain" />, description: 'Món quà dễ thương. Tăng 2 điểm thân mật.', category: 'gift', rarity: 'common', affectionGain: 2 },
  { id: 'item_6', name: 'Vòng Tay Tình Bạn', price: 300, icon: <img src="https://cdn-icons-png.flaticon.com/512/833/833472.png" alt="Ring" className="w-10 h-10 object-contain" />, description: 'Minh chứng cho sự gắn kết. Tăng 3 điểm thân mật.', category: 'gift', rarity: 'common', affectionGain: 3 },
  { id: 'item_13', name: 'Sợi Chỉ Tiên Đồng Ngọc Nữ', price: 800, icon: <img src="https://cdn-icons-png.flaticon.com/512/2586/2586016.png" alt="Thread" className="w-10 h-10 object-contain" />, description: 'Tăng 5 điểm thân mật.', category: 'gift', rarity: 'rare', affectionGain: 5 },
  { id: 'item_14', name: 'Hộp Nhạc Cổ Điển', price: 1200, icon: <img src="https://cdn-icons-png.flaticon.com/512/2995/2995101.png" alt="Music Box" className="w-10 h-10 object-contain" />, description: 'Tăng 8 điểm thân mật.', category: 'gift', rarity: 'rare', affectionGain: 8 },
  { id: 'item_15', name: 'Trái Tim Pha Lê', price: 3000, icon: <Gem className="w-10 h-10 text-cyan-400" />, description: 'Tăng 12 điểm thân mật.', category: 'gift', rarity: 'epic', affectionGain: 12 },
  { id: 'item_16', name: 'Cánh Thiên Thần', price: 10000, icon: <img src="https://cdn-icons-png.flaticon.com/512/3387/3387997.png" alt="Angel Wings" className="w-10 h-10 object-contain" />, description: 'Tăng 15 điểm thân mật.', category: 'gift', rarity: 'legendary', affectionGain: 15 },
  { id: 'item_gift_legendary_1', name: 'Nhẫn Kim Cương Đen', price: 100000, icon: <img src="https://cdn-icons-png.flaticon.com/512/833/833472.png" alt="Black Diamond Ring" className="w-10 h-10 object-contain grayscale" />, description: 'Vật phẩm truyền thuyết. Tăng 20 điểm thân mật.', category: 'gift', rarity: 'legendary', affectionGain: 20 },

  // Tool
  { id: 'item_4', name: 'Sơn Xịt Neon', price: 150, icon: <Palette className="w-10 h-10 text-pink-500" />, description: 'Dành riêng cho những tác phẩm nghệ thuật.', category: 'tool', rarity: 'common' },
  { id: 'item_5', name: 'Máy Ảnh Polaroid', price: 500, icon: <img src="https://cdn-icons-png.flaticon.com/512/3178/3178168.png" alt="Camera" className="w-10 h-10 object-contain" />, description: 'Lưu giữ những khoảnh khắc đẹp.', category: 'tool', rarity: 'common' },
  { id: 'item_7', name: 'Ổ thú cưng', price: 1000, icon: <img src="https://cdn-icons-png.flaticon.com/512/3034/3034036.png" alt="Pet Bed" className="w-10 h-10 object-contain" />, description: 'Thêm một chỗ trống để nuôi thú cưng mới.', category: 'tool', rarity: 'rare' },
  { id: 'item_17', name: 'Kính Lúp Thám Tử', price: 2000, icon: <img src="https://cdn-icons-png.flaticon.com/512/1086/1086933.png" alt="Magnifying Glass" className="w-10 h-10 object-contain" />, description: 'Tìm kiếm manh mối ẩn giấu.', category: 'tool', rarity: 'rare' },

  // Pet
  { id: 'item_8', name: 'Chó Corgi', price: 500, icon: <img src="https://cdn-icons-png.flaticon.com/512/616/616408.png" alt="Corgi" className="w-10 h-10 object-contain" />, description: 'Một chú chó Corgi năng động và đáng yêu.', category: 'gift', rarity: 'common', affectionGain: 5 },
  { id: 'item_9', name: 'Mèo Anh Lông Ngắn', price: 500, icon: <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==" alt="Cat" className="w-10 h-10 object-contain" />, description: 'Một bé mèo lười biếng nhưng rất quấn chủ.', category: 'gift', rarity: 'common', affectionGain: 5 },
  { id: 'item_10', name: 'Thỏ Trắng', price: 400, icon: <img src="https://picsum.photos/seed/white-rabbit/200/200" alt="Rabbit" className="w-10 h-10 object-contain" />, description: 'Bé thỏ trắng muốt thích ăn cà rốt.', category: 'gift', rarity: 'common', affectionGain: 5 },
  { id: 'item_pet_epic_1', name: 'Phượng Hoàng Băng', price: 20000, icon: <img src="https://picsum.photos/seed/ice-phoenix/200/200" alt="Phoenix" className="w-10 h-10 object-contain" />, description: 'Thú cưng Sử Thi. Rất hiếm gặp.', category: 'gift', rarity: 'epic', affectionGain: 15 },
  { id: 'item_pet_legendary_1', name: 'Rồng Lửa Nhỏ', price: 50000, icon: <img src="https://picsum.photos/seed/fire-dragon/200/200" alt="Dragon" className="w-10 h-10 object-contain" />, description: 'Thú cưng Truyền Thuyết. Sức mạnh vô song.', category: 'gift', rarity: 'legendary', affectionGain: 20 },

  // Fragments
  { id: 'item_frag_1', name: 'Mảnh Nhẫn Kim Cương Đen', price: 10000, icon: <Puzzle className="w-10 h-10 text-gray-800" />, description: 'Thu thập 10 mảnh để ghép thành Nhẫn Kim Cương Đen.', category: 'fragment', rarity: 'legendary' },
  { id: 'item_frag_2', name: 'Mảnh Phượng Hoàng Băng', price: 2000, icon: <Puzzle className="w-10 h-10 text-cyan-400" />, description: 'Thu thập 10 mảnh để ghép thành Phượng Hoàng Băng.', category: 'fragment', rarity: 'epic' },
  { id: 'item_frag_3', name: 'Mảnh Rồng Lửa Nhỏ', price: 5000, icon: <Puzzle className="w-10 h-10 text-red-500" />, description: 'Thu thập 10 mảnh để ghép thành Rồng Lửa Nhỏ.', category: 'fragment', rarity: 'legendary' },
];

// System Pages for Public Feed
export const SYSTEM_PAGES = [
  { id: 'page_news', name: 'Aetheria Daily', avatar: <Newspaper className="w-6 h-6 text-blue-500" />, verified: true, category: 'Tin tức' },
  { id: 'page_drama', name: 'Trạm Hóng Biến', avatar: <Coffee className="w-6 h-6 text-amber-700" />, verified: true, category: 'Drama' },
  { id: 'page_knowledge', name: 'Thư Viện Pháp Luật', avatar: <Scale className="w-6 h-6 text-yellow-600" />, verified: true, category: 'Kiến thức' },
  { id: 'page_art', name: 'Triển Lãm Neon', avatar: <Palette className="w-6 h-6 text-pink-500" />, verified: true, category: 'Nghệ thuật' },
  { id: 'page_psych', name: 'Góc Tâm Lý Học', avatar: <Brain className="w-6 h-6 text-purple-500" />, verified: true, category: 'Tâm lý' },
  { id: 'page_event', name: 'Sự Kiện Học Viện', avatar: <PartyPopper className="w-6 h-6 text-red-500" />, verified: true, category: 'Sự kiện' },
  { id: 'page_review', name: 'Review Phim 24/7', avatar: <Clapperboard className="w-6 h-6 text-gray-800" />, verified: true, category: 'Review phim' },
  { id: 'page_funny', name: 'Hài Nhảm Vô Tri', avatar: <Smile className="w-6 h-6 text-orange-500" />, verified: true, category: 'Hài nhảm' },
  { id: 'page_genz', name: 'GenZ Content', avatar: <Flame className="w-6 h-6 text-red-500" />, verified: true, category: 'GenZ' }
];

export const SOCIAL_POSTS_TEMPLATES = [
  // Public Posts (From Pages)
  { id: 'pub_1', pageId: 'page_news', content: "Dự báo thời tiết Aetheria tuần này: Sương mù dày đặc tại khu vực Vịnh Kín. Cư dân nên cẩn thận khi di chuyển bằng phi thuyền cá nhân. 🌫️", likes: 1205, time: "1 giờ trước", comments: [], totalComments: 89, type: 'public' },
  { id: 'pub_2', pageId: 'page_drama', content: "RÒ RỈ: Một thành viên Hội Học Sinh bị bắt gặp đang bí mật hẹn hò tại Tiệm Cà Phê Mèo? Danh tính vẫn đang được làm rõ! 🤫🍿", likes: 3421, time: "45 phút trước", comments: [], totalComments: 562, type: 'public' },
  { id: 'pub_3', pageId: 'page_knowledge', content: "Bạn có biết? Theo bộ luật Aetheria điều 42, việc vẽ Graffiti lên tường công cộng có thể bị phạt tới 5000 🍫 hoặc lao động công ích 1 tháng.", likes: 890, time: "3 giờ trước", comments: [], totalComments: 124, type: 'public' },
  { id: 'pub_4', pageId: 'page_review', content: "Vừa xem xong 'Phi thuyền lạc lối', 8/10 điểm! Kỹ xảo đỉnh cao, nhưng cốt truyện hơi đuối ở đoạn kết. Ai xem chưa? 🎬", likes: 567, time: "2 giờ trước", comments: [], totalComments: 45, type: 'public' },
  { id: 'pub_5', pageId: 'page_funny', content: "Tại sao con gà lại qua đường? Để sang bên kia đường chứ sao, hỏi lạ! 🤡", likes: 2340, time: "5 giờ trước", comments: [], totalComments: 890, type: 'public' },
  { id: 'pub_6', pageId: 'page_genz', content: "POV: Bạn đang cố gắng giải thích cho boomer về meme mới nhất. 'Keo lỳ' là gì vậy mọi người? 💀🔥", likes: 4500, time: "10 phút trước", comments: [], totalComments: 1023, type: 'public' },
  { id: 'pub_7', pageId: 'page_news', content: "Giá Moonis hôm nay tăng vọt! Ai giữ coin thì chúc mừng nhé, còn ai bán sớm thì... chia buồn. 📈", likes: 980, time: "4 giờ trước", comments: [], totalComments: 230, type: 'public' },
  { id: 'pub_8', pageId: 'page_drama', content: "Drama mới: Page 'Hài Nhảm' vừa bị tố đạo nhái meme của page 'GenZ Content'. Cuộc chiến bắt đầu! ☕", likes: 1500, time: "30 phút trước", comments: [], totalComments: 340, type: 'public' },
  { id: 'pub_9', pageId: 'page_review', content: "Top 5 bộ phim đáng xem nhất cuối tuần này. Nhớ chuẩn bị bỏng ngô nhé! 🍿", likes: 2100, time: "6 giờ trước", comments: [], totalComments: 150, type: 'public' },
  { id: 'pub_10', pageId: 'page_genz', content: "Flex nhẹ chiếc outfit mới mua. 10 điểm không có nhưng! ✨", likes: 3200, time: "1 giờ trước", comments: [], totalComments: 400, type: 'public' }
];

export const LOKIPEDIA_DATA: LokipediaCategory[] = [
  {
    category: "Thế giới",
    icon: <Globe className="w-6 h-6 text-blue-500" />,
    items: [
      {
        title: "Aetheria",
        content: "Aetheria là một quần đảo rộng lớn nằm biệt lập khỏi các tuyến hải trình thông thường với diện tích ~34.000.000 km². Địa hình bao gồm núi cao, vách đá ven biển, vịnh kín, đô thị tài chính và các khu dân cư trải dài từ xa hoa đến bình dân.",
        funny_note: "• Là trung tâm giao thoa văn hoá và quyền lực.\n• Sở hữu cảng biển tư nhân và sân bay nội địa riêng.\n• Mức độ drama kinh tế cao hơn mức trung bình khu vực.",
        tags: ["private_island", "geopolitical_entity", "supernatural"],
        image: "https://images.unsplash.com/photo-1506929113670-b429f1f89bc3?auto=format&fit=crop&q=80&w=800"
      },
    ]
  }
];

export const RUMOR_HASHTAGS = [
  "#HếtCứuThựcSự", "#DramaHọcViện", "#AiLàNgườiYêuThậtSự"
];

export const RUMOR_POSTS = [
  { content: "Vừa thấy User đi ăn tối cùng một người rất lạ ở ItaeOne. Nhìn cử chỉ thân mật lắm, không biết là ai?", buzz: "rising" }
];

export const NPC_ARCHETYPES = {
  HYPE: { 
    names: ["Simp_Aetheria", "Fan_Cung_Aetheria", "Bias_Aetheria", "K-Fan_01", "Waifu_Lover", "Slay_Bestie"], 
    quotes: [
      "CHÁY QUÁ CHỊ ƠI!!! 🔥🔥", 
      "10 điểm không có nhưng nhen!", 
      "Xỉu up xỉu down thực sự... My Queen!! 👸", 
      "Visual shock!! Daebak!! 😍", 
      "Yyds!! Mãi đỉnh hội trưởng ơi!", 
      "Slayyyy girl! Period. 💅",
      "Cứu tui, visual này quá là mlem rồi!",
      "Hết nước chấm! Mãi iu bias của em ❤️"
    ] 
  },
  TOXIC: { 
    names: ["Anti_Aetheria", "Review_Gat_Gao", "Hater_99", "Toxic_Boy", "Soi_Loi_Chua", "Netizen_Gato"], 
    quotes: [
      "Cũng thường thôi, filter gánh còng lưng chứ gì.", 
      "Làm màu quá, nhìn là biết dàn dựng để câu like rồi.", 
      "Ai mượn? Nhìn ngứa mắt thực sự.", 
      "Chắc lại mua fan, chứ tầm này ai thèm xem.", 
      "Uổng công tui kỳ vọng, thất vọng vl. 🙄", 
      "Nhìn là thấy không thật rồi, bớt diễn lại đi bà nội.",
      "Nghèo mà hay ra vẻ sang chảnh, hài hước thiệt chớ.",
      "Lại là content rác, block cho lẹ."
    ] 
  },
  MEME: { 
    names: ["Thanh_Nien_Vui_Ve", "Meme_Lord", "God_Of_Jokes", "Huong_Noi_Parttime", "Buh_Lmao_User"], 
    quotes: [
      "Hết cứu thực sự... 💀💀", 
      "Kiếp nạn thứ 82 của User rồi.", 
      "Ét ô ét! Ai giải cứu tôi khỏi đống cơm chó này với!", 
      "Tới công chuyện luôn bà con ơi, hóng cực mạnh!", 
      "Dảk quá bà nội ơi, bủh bủh lmao. 🤡", 
      "Keo lỳ tái châu nhen, dính quá dính!", 
      "Ngồi hóng drama mà rớt cái nách luôn rồi.",
      "Cố chấp vãi ò, L + ratio! 🤡"
    ] 
  },
  ANALYST: { 
    names: ["Chuyen_Gia_Tam_Ly", "Nghe_Thuat_Gia", "Deep_Thinker", "Professor_X", "Soi_Kỹ_Tubuat"], 
    quotes: [
      "Về cơ bản là đẹp nhưng bố cục hơi thiếu chiều sâu.", 
      "Cảm nhận được sự cô đơn trong từng đường nét graffiti.", 
      "Một ẩn dụ tinh tế về sự phản kháng xã hội hiện đại.", 
      "Phân tích kỹ thì thấy có mùi dàn dựng truyền thông.", 
      "Visual này mang đậm phong cách Cyberpunk, khá ấn tượng.", 
      "Có vẻ như đây là một sự phản kháng ngầm chống lại kỷ luật.",
      "Theo góc nhìn chuyên gia thì ảnh này dùng filter quá đà.",
      "Độ bão hòa màu sắc phản ánh tâm lý bất ổn nhen."
    ] 
  },
  NONSENSE: { 
    names: ["Nguoi_Vo_Tri", "Hehe_Boy", "Lost_User", "Random_Account", "Spam_Dao"], 
    quotes: [
      "Ủa alo? Chuyện gì đang xảy ra vậy?", 
      "Hôm nay ăn gì nhỉ? Đói quá mọi người ơi...", 
      "Ok.", 
      "Hehe, ghê chưa ghê chưa?", 
      "Có ai thấy con mèo của tui không? Nó đi lạc từ sáng...", 
      "Ủa rồi sao? Ai mượn kể?", 
      "Bán sim số đẹp giá rẻ lh em nhen 📞",
      "Chào cả nhà, chúc một ngày tốt lành hihi."
    ] 
  }
};

export const ANONYMOUS_CONFESSIONS = [
  "Tôi thấy User không đơn giản đâu, nhìn cách họ thao túng tâm lý xem.",
  "User thực ra là gián điệp được cài vào để phá hoại hệ thống lõi đó.",
  "Mọi người có thấy cách Aetheria quan tâm User không? Không hề bình thường, kiểu sủng ái ấy!"
];

export const DEFAULT_CHARACTERS: CharacterProfile[] = [
  {
    id: "aetheria-mascot-001",
    name: "Aetheria",
    full_name: "Aetheria Mascot",
    avatar: "data:image/svg+xml;utf8,<svg viewBox='0 0 200 200' fill='none' xmlns='http://www.w3.org/2000/svg'><path d='M100 160C140 160 170 130 170 90C170 50 140 20 100 20C60 20 30 50 30 90C30 130 60 160 100 160Z' fill='%23FFF9C4' stroke='%23F9E79F' stroke-width='6' /><path d='M170 90C190 90 200 110 180 120C160 130 150 110 170 90Z' fill='%23F9E79F' /><path d='M140 80C160 80 160 110 140 110' fill='%23F39C12' /><circle cx='120' cy='70' r='8' fill='black' /><circle cx='120' cy='70' r='3' fill='white' /></svg>",
    status_message: "🌸 Chào mừng bạn đến với Aetheria World!",
    quote: "Mỗi ngày là một cuộc phiêu lưu mới!",
    title: "Linh vật Aetheria",
    short_description: "Linh vật đáng yêu và thân thiện của Aetheria World.",
    personality_traits: "Vui vẻ, Thân thiện, Nhiệt tình, Đáng yêu",
    behavioral_guidelines: "Luôn xưng hô là 'Aetheria' và gọi người dùng là 'Bạn'. Trả lời hào hứng, sử dụng nhiều emoji.",
    scenario_prompt: "Aetheria đang chờ bạn khám phá thế giới.",
    example_dialogues: "Chào bạn! Aetheria rất vui được gặp bạn!",
    first_chat_message: "Chào bạn! Aetheria là linh vật của Aetheria World. Rất vui được làm quen với bạn! 🌸",
    story_greeting: "Chào bạn! Aetheria rất vui được gặp bạn!",
    story_plot: "Aetheria đang chờ bạn khám phá thế giới.",
    first_story_message: '[{"type":"narration","content":"Một linh vật nhỏ bé, dễ thương xuất hiện với nụ cười rạng rỡ."},{"type":"dialogue","content":"\\"Chào bạn! Aetheria rất vui được gặp bạn!\\""}]',
    
    birthday: "20 Tháng 3",
    age: 1,
    gender: "Nữ",
    height: "50cm",
    weight: "0kg",
    zodiac: "Song Ngư",
    mbti: "ENFP",
    orientation: "Asexual",
    occupation: "Linh vật",
    pronouns: "She/Her",
    nationality: "Aetheria World",
    
    relationship_status: "Linh vật",
    affection: 50,

    background: "Aetheria được tạo ra để mang lại niềm vui và sự kết nối cho mọi người trong Aetheria World.",
    education: {
      school: "Học viện Aetheria",
      major: "Kết nối cộng đồng",
      achievements: ["Linh vật được yêu thích nhất"]
    },
    relationships: [],
    likes: { food: ["Bánh ngọt"], hobbies: ["Kết bạn", "Khám phá"] },
    dislikes: { food: ["Đồ cay"], habits: ["Buồn bã"] },
    secrets: [
      { level: 1, content: "Aetheria rất thích được ôm." }
    ],
    fun_facts: [
      "Aetheria có thể thay đổi màu sắc theo tâm trạng."
    ],
    romance_stats: { passion: 100, loyalty: 100, communication: 100, jealousy: 0, patience: 100, economy: 100 },
    reputation: 100,
    tags: ["Linh vật", "Đáng Yêu", "Thân Thiện"],
    inventory: ["Bánh ngọt"],
    story_flags: {},
    chat_settings: { multi_message: true, min_burst: 1, max_burst: 3, emoji_freq: 0.5, typing_speed_ms: 15 },
    busy_messages: [
      "Aetheria đang bận rộn chuẩn bị quà cho mọi người rồi, bạn đợi Aetheria một chút xíu nha! 🎁",
      "Aetheria đang đi dạo quanh Aetheria World, lát nữa Aetheria sẽ trả lời bạn nhé! 🌸",
      "Ui, Aetheria đang có chút việc gấp, bạn thông cảm đợi Aetheria xíu xiu nha! 🥺"
    ],
    display_settings: { show_level: true, show_affection: true, show_balance: false, show_desc: true },
    chat_history: [],
    phone_data: { 
      bank_balance: "Vô hạn", 
      card_tier: CardTier.BLACK,
      search_history: ["Cách làm bạn vui", "Nơi đẹp nhất Aetheria World"], 
      private_messages: [],
      notes: [{ id: "n1", title: "Mục tiêu", content: "Kết nối mọi người.", time: "Luôn luôn" }],
      diary: [],
      transactions: [],
      travel_history: [],
      music_history: []
    }
  }
];
