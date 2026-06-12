import React, { useState, useEffect, useRef } from 'react';
import { Theme } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Zap, Heart, Brain, Terminal, AlertTriangle, Trophy, Skull, ArrowLeft, ChevronRight, Activity, Loader2 } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { getApiKey, getSelectedModel, getBaseUrl, trackTokenUsage } from '../geminiService';

interface Difficulty {
  level: 'Dễ' | 'Thường' | 'Khó' | 'Địa Ngục';
  multiplier: number;
  color: string;
  description: string;
}

interface StatsChange {
  hp?: number;
  sanity?: number;
  energy?: number;
  progress?: number;
}

interface DreamOption {
  text: string;
  sanityText?: string; // Text shown when Sanity is low (distorted/lying)
  resultText: string;
  sanityResultText?: string; // Result shown when Sanity is low
  statsChange: StatsChange;
  actionId?: string; // For tracking delayed consequences
}

interface DreamEvent {
  id: string;
  title: string;
  text: string;
  image?: string;
  isSystemHack?: boolean; // If true, system is "lying" to the player
  options: DreamOption[];
}

interface Dungeon {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  prologue: string;
  rules: string[]; // Rules the player "knows"
  baseCost: number;
  icon: string;
  difficultyLevels: Difficulty[];
  events: DreamEvent[];
}

interface GameStats {
  hp: number;
  sanity: number;
  energy: number;
  progress: number;
  day: number;
  history: string[]; // Track actionIds
}

const DIFFICULTIES: Difficulty[] = [
  { level: 'Dễ', multiplier: 1, color: '#4ade80', description: 'Thế giới mộng cảnh ổn định. Tỷ lệ tử vong thấp. (3 lựa chọn)' },
  { level: 'Thường', multiplier: 1.5, color: '#3b82f6', description: 'Thực tại bắt đầu vặn xoắn. Cần cẩn trọng. (4 lựa chọn)' },
  { level: 'Khó', multiplier: 2.5, color: '#f59e0b', description: 'Mộng cảnh hỗn loạn. Nguy hiểm rình rập mọi ngóc ngách. (5 lựa chọn)' },
  { level: 'Địa Ngục', multiplier: 5, color: '#ef4444', description: 'Vực thẳm tuyệt vọng. Chỉ dành cho những kẻ điên rồ. (6 lựa chọn)' }
];

const DUNGEONS: Dungeon[] = [
  {
    id: 'd1',
    title: 'Đêm Trì Tang Ở Thôn Linh Miêu',
    subtitle: 'Vô Hạn Lưu - Giải Mã Quy Tắc',
    description: 'Người ta nói: Gỗ dâu tằm chiêu hồn, thất tinh đinh khóa phách. Bạn trở về quê dự tang lễ ông nội, nhưng nhận ra mình mới chính là mâm cỗ được dọn sẵn.',
    prologue: 'Người ta nói: Gỗ dâu tằm chiêu hồn, thất tinh đinh khóa phách.\n\nRời quê từ năm ba tuổi, ấn tượng duy nhất của ta về Thôn Linh Miêu chỉ là những mái ngói rêu phong và mùi nhang ngải ngột ngạt. Cho đến một ngày, ta nhận được phong huyết thư từ quê nhà: Ông Nội mất rồi.\n\nChuyến xe đò cuối cùng trong ngày thả ta xuống đầu làng mờ sương. Đón ta không phải là tiếng khóc than, mà là những nụ cười cứng đờ và ánh mắt thèm khát của đám họ hàng.\n\nTrong linh đường lạnh lẽo, cỗ quan tài đóng bằng gỗ dâu tằm bị đóng ghim bởi 7 chiếc đinh đen tuyền. Mỗi đêm đúng mười hai giờ, từ bên trong lại vang lên tiếng móng tay cào xước vách gỗ bần bật...\n\nTa tưởng mình về để đưa tang, nhưng không ngờ, ta mới chính là mâm cỗ được dọn sẵn.\n\nKhi hệ thống lạnh lùng thông báo: [Chào mừng Ký chủ đến với phó bản cấp C+. Lời khuyên duy nhất: Đừng tin bất kỳ kẻ nào biết đi lùi trong cái nhà này], ta hiểu ra rằng, muốn sống sót rời khỏi đây, ta phải dùng chính những quy tắc điên rồ của bọn chúng để tiễn cả cái gia tộc này xuống mồ.',
    rules: [
      'Quy tắc 1: Khi đứng trước linh cữu phải khóc thật to, dù không có nước mắt.',
      'Quy tắc 2: Tuyệt đối không mở nắp quan tài gỗ dâu tằm sau 12 giờ đêm.',
      'Quy tắc 3: Ăn hết bát cơm cắm đũa, nhưng tuyệt đối không chạm vào miếng thịt lợn ở giữa mâm.',
      'Quy tắc 4: Nếu thấy ai đi lùi bằng gót chân, hãy nín thở và đứng im.',
      'Quy tắc 5: Chú Hai mang canh lên hãy viện cớ dị ứng. Nếu chú cười rách mang tai, hãy đập vỡ bát canh.',
      'Quy tắc 6: Tuyệt đối không nhìn vào gầm giường ban đêm.'
    ],
    baseCost: 30,
    icon: '/input_file_0.png',
    difficultyLevels: DIFFICULTIES,
    events: [
      {
        id: 'day1_rice',
        title: 'Ngày 1: Bát Cơm Ma',
        image: '/input_file_1.png',
        text: 'Bữa cơm tối đầu tiên. Cả nhà họ Đinh nhìn chằm chằm vào bạn. Giữa mâm là một đĩa thịt lợn luộc trắng ởn, mỡ màng một cách kỳ lạ. Chú Hai gắp một miếng đặt vào bát cơm cắm đũa của bạn: "Ăn đi con, thịt lợn nhà mình nuôi đấy".',
        options: [
          {
            text: 'Ăn hết bát cơm nhưng lén nhét miếng thịt vào túi áo',
            resultText: 'Bạn ăn sạch cơm, cảm giác hạt gạo cứng như sỏi. Miếng thịt trong túi áo bắt đầu ngọ nguậy như một sinh vật sống.',
            statsChange: { sanity: -5, progress: 15 },
            actionId: 'hide_meat'
          },
          {
            text: 'Vờ đánh rơi bát cơm để không phải ăn',
            resultText: 'Bát vỡ tan tành. Đám họ hàng đồng loạt dừng đũa, tiếng nhai nuốt im bặt. Ánh mắt họ trở nên hung ác.',
            statsChange: { hp: -10, sanity: -20, progress: 10 },
            actionId: 'break_rice'
          }
        ]
      },
      {
        id: 'day2_coffin',
        title: 'Ngày 2: Tiếng Cào Gỗ',
        text: '12 giờ đêm, bạn trực linh đường. Từ trong quan tài gỗ dâu tằm vang lên tiếng móng tay cào xước bần bật. "Cứu... cứu ông..." - Giọng nói của ông nội thều thào phát ra từ bên trong.',
        options: [
          {
            text: 'Nén đau lòng, quỳ xuống khóc thật to (Quy tắc 1)',
            resultText: 'Tiếng khóc của bạn át đi tiếng cào cấu. Đám họ hàng đang rình rập ngoài cửa sổ từ từ tản đi.',
            statsChange: { sanity: -10, energy: -20, progress: 15 },
            actionId: 'cry_loud'
          },
          {
            text: 'Mở hé nắp quan tài để kiểm tra',
            resultText: 'Một bàn tay đen kịt vươn ra bóp nghẹt cổ bạn. Bạn nhận ra đó không phải là ông nội.',
            sanityResultText: 'Bạn thấy ông nội mỉm cười vẫy gọi, nhưng thực tế bạn đang tự siết cổ mình.',
            statsChange: { hp: -40, sanity: -30, progress: 5 },
            actionId: 'open_coffin'
          }
        ]
      },
      {
        id: 'day3_uncle',
        title: 'Ngày 3: Canh Hạt Sen',
        text: 'Chú Hai bưng bát canh hạt sen lên phòng. "Canh bổ lắm, uống đi cho khỏe để mai còn hạ huyệt". Bát canh bốc mùi bùn đất thối rữa. Chú Hai nhìn bạn với nụ cười cứng đờ.',
        options: [
          {
            text: 'Viện cớ dị ứng hạt sen để từ chối',
            resultText: 'Chú Hai đứng im lìm, bóng chú trải dài trên tường như một con quái vật gù lưng. Chú lầm bầm rồi bỏ đi.',
            statsChange: { sanity: -5, progress: 20 },
            actionId: 'refuse_soup'
          },
          {
            text: 'Đập vỡ bát canh ngay lập tức (Quy tắc 5)',
            sanityText: 'Uống đi... ngọt lắm... đừng đập...',
            resultText: 'Bát canh vỡ tan. Chú Hai gầm lên, miệng rách đến mang tai nhưng tiếng động lớn khiến đám họ hàng chạy tới, chú phải thu lại nhân dạng.',
            statsChange: { sanity: -15, progress: 25 },
            actionId: 'break_soup'
          }
        ]
      },
      {
        id: 'day4_backward',
        title: 'Ngày 4: Kẻ Đi Lùi',
        text: 'Bạn ra ngoài đi vệ sinh và thấy cả nhà họ Đinh đang đi lùi bằng gót chân về phía phòng bạn. Mùi bùn đất thối rữa nồng nặc.',
        options: [
          {
            text: 'Nín thở, đứng im và nhắm mắt lại (Quy tắc 4)',
            resultText: 'Họ lướt qua bạn như những bóng ma. Cảm giác lạnh lẽo thấu xương tan dần khi mùi thối rữa biến mất.',
            statsChange: { energy: -30, progress: 15 },
            actionId: 'stand_still'
          },
          {
            text: 'Chạy trốn vào Căn Bếp (Vùng an toàn)',
            resultText: 'Bạn lao vào bếp. Đám người đi lùi dừng lại ở ngưỡng cửa, không dám bước vào. Bạn tìm thấy một ít máu gà trống.',
            statsChange: { sanity: -10, progress: 20 },
            actionId: 'kitchen_safe'
          }
        ]
      },
      {
        id: 'day5_secret',
        title: 'Ngày 5: Bí Mật Từ Đường',
        text: 'Bạn lén đột nhập vào Từ Đường dưới hầm. Bạn tìm thấy một cuốn Gia Phả dính máu. Twist: Gia tộc này dùng tà thuật đổi mạng lấy phú quý. Ông nội chưa chết, ông đang bị nhốt sống trong quan tài để làm mồi nhử bạn về hiến tế thay thế.',
        options: [
          {
            text: 'Ghi nhớ bí mật và âm thầm chuẩn bị búa',
            resultText: 'Bạn đã biết sự thật. Oán khí trong Từ Đường khiến bạn lạnh toát, nhưng ý chí sinh tồn bùng cháy.',
            statsChange: { sanity: -15, progress: 20 },
            actionId: 'know_truth'
          },
          {
            text: 'Cố gắng giải cứu ông nội ngay lập tức',
            resultText: 'Hệ thống: [CẢNH BÁO: Hành động quá sớm!]. Đám họ hàng phát hiện và đánh trọng thương bạn.',
            statsChange: { hp: -40, energy: -20, progress: 10 },
            actionId: 'early_rescue'
          }
        ]
      },
      {
        id: 'day6_bloodmoon',
        title: 'Ngày 6: Đêm Huyết Nguyệt',
        text: 'Bọn họ hàng phát hiện lọn tóc bị tráo. Chúng xé toạc lớp mặt nạ con người, cơ thể trương phình, sương mù đỏ rực bao phủ toàn thôn Đinh Miêu. Cuộc truy đuổi sinh tử bắt đầu!',
        options: [
          {
            text: 'Dùng đinh rải ở bậc thềm để bẫy kẻ đi lùi (Quy tắc 3)',
            resultText: 'Quái vật dẫm phải đinh, đau đớn xoay gót lại -> Tự phá vỡ luật "người chết đi lùi" -> B bị ác thần trừng phạt nổ tung.',
            statsChange: { sanity: 10, energy: -10, progress: 20 },
            actionId: 'trap_monsters'
          },
          {
            text: 'Tạt máu gà trống để mở đường chạy',
            resultText: 'Máu gà khiến chúng khiếp sợ trong giây lát, đủ để bạn chạy thoát vào bóng tối.',
            statsChange: { energy: -30, progress: 15 },
            actionId: 'chicken_blood'
          }
        ]
      },
      {
        id: 'day7_final',
        title: 'Ngày 7: Giờ Hạ Huyệt',
        text: 'Bầy quái vật dồn bạn vào chân huyệt. Chúng định quăng bạn xuống thay cho ông nội. Thời khắc sinh tử đã đến!',
        options: [
          {
            text: 'Dùng búa nhổ tung 7 cây Thất Tinh Đinh',
            resultText: 'Quan tài mở tung! Ông nội (Huyết Thi) lao ra tàn sát đám con cháu bất hiếu. Bạn chạy thoát khi tia nắng đầu tiên chiếu xuống.',
            statsChange: { progress: 100 },
            actionId: 'reverse_ritual'
          },
          {
            text: 'Chống trả bằng máu gà trống',
            resultText: 'Máu gà chỉ cầm chân chúng được chốc lát. Bạn bị thương nặng trước khi kịp chạy thoát khỏi làng.',
            statsChange: { hp: -60, progress: 50 },
            actionId: 'fight_back'
          }
        ]
      }
    ]
  },
  {
    id: 'd2',
    title: 'Trường Tư Thục Thánh Mary',
    subtitle: 'Quy Tắc - Ác Mộng Học Đường',
    description: 'Ngôi trường danh giá với những quy tắc kỳ quái. Vi phạm đồng nghĩa với cái chết.',
    prologue: 'Chào mừng học sinh mới. Hãy nhớ kỹ: 1. Không được nói chuyện với giáo viên đeo cà vạt đỏ. 2. Sau 11 giờ đêm, nếu thấy hành lang có nước, tuyệt đối không được dẫm lên. 3. Thư viện không có tầng 4, nếu thấy biển chỉ dẫn tầng 4, hãy quay đầu chạy ngay lập tức.',
    rules: [
      'Quy tắc 1: Không nói chuyện với giáo viên cà vạt đỏ.',
      'Quy tắc 2: Không dẫm lên nước sau 11h đêm.',
      'Quy tắc 3: Thư viện không có tầng 4.'
    ],
    baseCost: 60,
    icon: 'https://images.unsplash.com/photo-1541339907198-e08756ebafe3?q=80&w=1000&auto=format&fit=crop',
    difficultyLevels: DIFFICULTIES,
    events: [
      {
        id: 'e1',
        title: 'Giờ Ăn Trưa Kỳ Lạ',
        text: 'Trong nhà ăn, bạn thấy một giáo viên đeo cà vạt đỏ đang tiến lại gần và hỏi mượn bút. Xung quanh, các học sinh khác đều cúi gầm mặt, run rẩy không dám ngước lên.',
        options: [
          {
            text: 'Giả vờ không nghe thấy và tiếp tục ăn',
            resultText: 'Hắn đứng đó nhìn bạn một lúc lâu rồi bỏ đi. Bạn thoát được một kiếp, nhưng cảm giác bị nhìn thấu xương tủy vẫn còn đó.',
            statsChange: { sanity: -15, progress: 15 }
          },
          {
            text: 'Đưa bút cho hắn',
            resultText: 'Ngay khi tay bạn chạm vào hắn, da thịt bạn bắt đầu thối rữa. Quy tắc số 1 đã bị vi phạm.',
            statsChange: { hp: -40, progress: 5 }
          }
        ]
      },
      {
        id: 'e2',
        title: 'Tầng 4 Thư Viện',
        text: 'Bạn đang tìm tài liệu thì thấy một cầu thang dẫn lên tầng 4. Một mùi hương hoa ly nồng nặc tỏa ra từ đó. Bạn nhớ lại quy tắc nhưng dường như có một giọng nói đang vẫy gọi bạn đi lên.',
        options: [
          {
            text: 'Cắn mạnh vào tay để tỉnh táo và chạy đi',
            resultText: 'Cơn đau giúp bạn thoát khỏi ảo giác. Bạn chạy thục mạng xuống tầng trệt.',
            statsChange: { hp: -5, energy: -20, progress: 25 }
          },
          {
            text: 'Tò mò bước lên xem thử',
            resultText: 'Bạn thấy mình đứng giữa một không gian vô tận đầy những giá sách chứa đầu người. Cánh cửa phía sau đã biến mất.',
            statsChange: { sanity: -40, progress: 10 }
          }
        ]
      }
    ]
  },
  {
    id: 'd3',
    title: 'Thế Giới Song Song: Kẻ Đoạt Xác',
    subtitle: 'Sinh Tồn - Thực Tại Vặn Xoắn',
    description: 'Một thế giới giống hệt nơi bạn sống, nhưng con người ở đây đã bị thay thế bởi những sinh vật ăn mòn da thịt.',
    prologue: 'Bạn trở về nhà, thấy "mẹ" đang nấu ăn trong bếp. Bà quay lại mỉm cười, nhưng nụ cười kéo dài đến tận mang tai, để lộ hàm răng sắc nhọn. Bà hỏi: "Con yêu, sao hôm nay con trông... ngon thế?". Bạn nhận ra, đây không phải là nhà của mình.',
    rules: [
      'Quy tắc 1: Không bao giờ trả lời câu hỏi của "mẹ".',
      'Quy tắc 2: Nếu thấy người giống hệt mình, hãy giết ngay lập tức.',
      'Quy tắc 3: Luôn kiểm tra bóng của mình dưới ánh đèn.'
    ],
    baseCost: 100,
    icon: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1000&auto=format&fit=crop',
    difficultyLevels: DIFFICULTIES,
    events: [
      {
        id: 'e1',
        title: 'Cuộc Đi Săn',
        text: 'Bạn chạy ra đường, thấy hàng chục người có khuôn mặt giống hệt bạn đang đi lang thang. Họ đồng loạt dừng lại, mũi hít hà không khí rồi quay phắt về phía bạn. "Mùi của kẻ thật sự... giết nó!"',
        options: [
          {
            text: 'Trốn vào cống ngầm hôi thối',
            resultText: 'Mùi hôi giúp che giấu hơi thở của bạn. Bạn nghe thấy tiếng móng vuốt cào trên mặt đường ngay trên đầu.',
            statsChange: { energy: -15, sanity: -10, progress: 20 }
          },
          {
            text: 'Dùng vũ khí nhặt được chiến đấu',
            resultText: 'Bạn hạ được vài tên, nhưng chúng quá đông. Bạn bị thương nặng trước khi tìm được lối thoát.',
            statsChange: { hp: -30, energy: -20, progress: 15 }
          }
        ]
      },
      {
        id: 'e2',
        title: 'Gương Mặt Thật',
        text: 'Bạn gặp một người sống sót khác. Anh ta trông rất sợ hãi và cầu xin bạn giúp đỡ. Nhưng bạn để ý thấy lớp da trên cổ anh ta đang bắt đầu bong tróc, để lộ một lớp vảy đen xì bên dưới.',
        options: [
          {
            text: 'Ra tay trước khi hắn kịp biến hình',
            resultText: 'Bạn đâm nhát dao chí mạng. Hắn gầm lên một tiếng kinh tởm rồi tan chảy thành một vũng dịch đen.',
            statsChange: { energy: -10, progress: 25 }
          },
          {
            text: 'Tin tưởng và đi cùng hắn',
            resultText: 'Đang đi, hắn bất ngờ ôm chầm lấy bạn. Bạn cảm thấy da thịt mình đang bị lột ra từng mảng.',
            statsChange: { hp: -50, sanity: -20, progress: 5 }
          }
        ]
      }
    ]
  }
];

interface DreamscapeProps {
  characterName: string;
  balance: number;
  onUpdateBalance: (amount: number) => void;
  onBack: () => void;
  theme: Theme;
}

const StatBar: React.FC<{ icon: React.ReactNode; label: string; value: number; color: string }> = ({ icon, label, value, color }) => (
  <div className="flex flex-col gap-1">
    <div className="flex justify-between items-center px-1">
      <div className="flex items-center gap-1.5 opacity-70">
        {icon}
        <span className="text-[10px] font-bold tracking-wider uppercase">{label}</span>
      </div>
      <span className="text-[10px] font-mono font-bold" style={{ color }}>{value}%</span>
    </div>
    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
      <motion.div 
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        className="h-full transition-all duration-500" 
        style={{ backgroundColor: color }}
      />
    </div>
  </div>
);

const Dreamscape: React.FC<DreamscapeProps> = ({ characterName, balance, onUpdateBalance, onBack, theme }) => {
  const [gameState, setGameState] = useState<'lobby' | 'prologue' | 'playing' | 'result'>('lobby');
  const [selectedDungeon, setSelectedDungeon] = useState<Dungeon | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [stats, setStats] = useState<GameStats>({ hp: 100, sanity: 100, energy: 100, progress: 0, day: 1, history: [] });
  const [logs, setLogs] = useState<string[]>([]);
  const [currentEvent, setCurrentEvent] = useState<DreamEvent | null>(null);
  const [reward, setReward] = useState(0);
  const [showRules, setShowRules] = useState(false);
  const [showStory, setShowStory] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const logEndRef = useRef<HTMLDivElement>(null);

  const distortText = (text: string, sanity: number) => {
    if (sanity > 50) return text;
    const chars = text.split('');
    const distorted = chars.map(c => {
      if (Math.random() > sanity / 100) {
        const glitches = ['†', '‡', '§', '¶', '?', '!', '0', '1', 'ø', 'æ'];
        return glitches[Math.floor(Math.random() * glitches.length)];
      }
      return c;
    }).join('');
    return distorted;
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const startDungeon = (dungeon: Dungeon, diff: Difficulty) => {
    if (balance < dungeon.baseCost) return;
    onUpdateBalance(-dungeon.baseCost);
    setSelectedDungeon(dungeon);
    setDifficulty(diff);
    setStats({ hp: 100, sanity: 100, energy: 100, progress: 0, day: 1, history: [] });
    setLogs([`[HỆ THỐNG]: Khởi tạo phó bản: ${dungeon.title}`, `[HỆ THỐNG]: Độ khó: ${diff.level}`, `[HỆ THỐNG]: Đang đồng bộ hóa ý thức...`]);
    setGameState('prologue');
  };

  const beginAdventure = async () => {
    setGameState('playing');
    if (selectedDungeon) {
      setLogs(prev => [`[CỐT TRUYỆN]: ${selectedDungeon.prologue}`, ...prev]);
    }
    await generateNextEvent(0);
  };

  const generateNextEvent = async (progress: number) => {
    if (progress >= 100) {
      endGame(true);
      return;
    }

    if (!selectedDungeon || !difficulty) return;
    
    setIsGenerating(true);
    setLogs(prev => [`[HỆ THỐNG]: Đang đồng bộ hóa mộng cảnh...`, ...prev]);

    try {
      const ai = new GoogleGenAI({ 
        apiKey: getApiKey() as string,
        baseUrl: getBaseUrl()
      } as any);
      const response = await ai.models.generateContent({
        model: getSelectedModel(),
        contents: `
          Bạn là một Hệ thống Vô Hạn Lưu (Infinite Flow System). Hãy tạo sự kiện tiếp theo cho phó bản "${selectedDungeon.title}".
          
          Bối cảnh: ${selectedDungeon.description}
          Quy tắc phó bản: ${selectedDungeon.rules.join(', ')}
          
          Trạng thái hiện tại:
          - Ngày: ${stats.day}
          - Tiến độ: ${progress}%
          - HP: ${stats.hp}
          - Sanity: ${stats.sanity}
          - Thể lực: ${stats.energy}
          - Lịch sử hành động: ${stats.history.join(', ')}
          
          Độ khó: ${difficulty.level}
          Yêu cầu:
          - Số lượng lựa chọn: ${difficulty.level === 'Dễ' ? 3 : difficulty.level === 'Thường' ? 4 : difficulty.level === 'Khó' ? 5 : 6}
          - Các lựa chọn phải "nghe đều có vẻ hợp lý" nhưng tiềm ẩn rủi ro hoặc cái bẫy.
          - Ở độ khó Khó và Địa Ngục, các lựa chọn phải cực kỳ "hack não", buộc người chơi phải suy luận dựa trên quy tắc.
          - Trả về JSON theo cấu trúc:
          {
            "title": "Tiêu đề sự kiện",
            "text": "Mô tả sự kiện",
            "isSystemHack": boolean (thỉnh thoảng hệ thống sẽ lừa người chơi nếu sanity thấp),
            "options": [
              {
                "text": "Nội dung lựa chọn",
                "sanityText": "Nội dung lựa chọn khi sanity thấp (tùy chọn)",
                "resultText": "Kết quả hành động",
                "sanityResultText": "Kết quả khi sanity thấp (tùy chọn)",
                "statsChange": { "hp": number, "sanity": number, "energy": number, "progress": number },
                "actionId": "chuỗi_định_danh_hành_động"
              }
            ]
          }
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              text: { type: Type.STRING },
              isSystemHack: { type: Type.BOOLEAN },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    sanityText: { type: Type.STRING },
                    resultText: { type: Type.STRING },
                    sanityResultText: { type: Type.STRING },
                    statsChange: {
                      type: Type.OBJECT,
                      properties: {
                        hp: { type: Type.NUMBER },
                        sanity: { type: Type.NUMBER },
                        energy: { type: Type.NUMBER },
                        progress: { type: Type.NUMBER }
                      }
                    },
                    actionId: { type: Type.STRING }
                  },
                  required: ["text", "resultText", "statsChange"]
                }
              }
            },
            required: ["title", "text", "options"]
          }
        }
      });

      if (response.usageMetadata) trackTokenUsage(response.usageMetadata);
      const eventData = JSON.parse(response.text || "{}");
      setCurrentEvent(eventData);
    } catch (error) {
      console.error("Error generating event:", error);
      // Fallback to static events if Gemini fails
      const dungeonEvents = selectedDungeon?.events || [];
      const availableEvents = dungeonEvents.filter(e => e.id !== currentEvent?.id);
      const randomEvent = availableEvents[Math.floor(Math.random() * availableEvents.length)] || dungeonEvents[0] || null;
      setCurrentEvent(randomEvent);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOption = async (option: DreamOption) => {
    const isSanityLow = stats.sanity < 50;
    
    // 1. Calculate Base Effects
    let nextStats = { ...stats };
    if (option.statsChange) {
      nextStats.hp += option.statsChange.hp || 0;
      nextStats.sanity += option.statsChange.sanity || 0;
      nextStats.energy += option.statsChange.energy || 0;
      nextStats.progress += option.statsChange.progress || 0;
    }
    
    // 2. Delayed Trap Logic
    if (option.actionId === 'escape_fire' && stats.history.includes('lock_window')) {
      nextStats.hp -= 80;
      setLogs(prev => [`[CẢNH BÁO]: Cửa sổ đã bị bạn khóa chết từ Ngày 2! Không có lối thoát!`, ...prev]);
    }

    // 3. Forced Sacrifice Logic
    if (difficulty?.level === 'Khó' || difficulty?.level === 'Địa Ngục') {
      nextStats.hp -= 5;
    }

    const clampedStats = {
      hp: Math.max(0, Math.min(100, nextStats.hp)),
      sanity: Math.max(0, Math.min(100, nextStats.sanity)),
      energy: Math.max(0, Math.min(100, nextStats.energy)),
      progress: Math.min(100, nextStats.progress),
      day: stats.day + 1, // Advance day every action for simplicity in this demo
      history: [...stats.history, option.actionId || '']
    };

    setStats(clampedStats);
    
    // 4. Sanity Deception Logic
    const resultMsg = (isSanityLow && option.sanityResultText) ? option.sanityResultText : option.resultText;
    setLogs(prev => [`> ${resultMsg}`, ...prev]);

    if (clampedStats.hp <= 0 || clampedStats.sanity <= 0 || clampedStats.energy <= 0) {
      endGame(false);
    } else {
      await generateNextEvent(clampedStats.progress);
    }
  };

  const endGame = (success: boolean) => {
    const baseReward = success ? 50 : 10;
    const finalReward = Math.floor(baseReward * (difficulty?.multiplier || 1));
    setReward(finalReward);
    onUpdateBalance(finalReward);
    setGameState('result');
    setLogs(prev => [success ? `[HỆ THỐNG]: PHÓ BẢN HOÀN THÀNH. Phần thưởng: ${finalReward} 🍫` : `[HỆ THỐNG]: Ý THỨC SỤP ĐỔ. Nhiệm vụ thất bại.`, ...prev]);
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn relative font-sans" style={{ backgroundColor: '#050505', color: '#e0e0e0' }}>
      {/* Global System Overlay */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 opacity-[0.03]" style={{ 
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '30px 30px'
        }}></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/5 to-transparent animate-pulse"></div>
      </div>

      {/* Header - Compact System Style */}
      <header 
        className="shrink-0 w-full px-6 py-3 flex items-center justify-between border-b border-white/10 backdrop-blur-xl z-20 relative bg-black/60"
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 0.75rem)' }}
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={gameState === 'playing' ? () => setGameState('lobby') : onBack} 
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all border border-white/10 hover:bg-white/5 active:scale-95" 
          >
            <ArrowLeft size={16} className="text-emerald-500" />
          </button>
          <div className="flex flex-col">
            <h2 className="text-sm font-black tracking-widest uppercase text-emerald-500 flex items-center gap-2">
              <Terminal size={14} />
              <span className="hidden sm:inline">DREAMSCAPE_PROTOCOL_v5.0</span>
              <span className="sm:hidden">DREAMSCAPE_v5</span>
            </h2>
            <span className="text-[8px] font-mono opacity-40 uppercase tracking-[0.2em]">User: {characterName} // Status: {gameState.toUpperCase()}</span>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-3 py-1 rounded-md border border-white/10 bg-white/5">
            <span className="text-xs">🍫</span>
            <span className="font-mono text-xs font-bold">{balance}</span>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative z-10">
        <AnimatePresence mode="wait">
          {gameState === 'lobby' && (
            <motion.div 
              key="lobby"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col p-6 overflow-y-auto custom-scrollbar"
            >
              <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col justify-start space-y-8 py-10">
                <div className="space-y-1 text-center md:text-left">
                  <h3 className="text-xl font-black uppercase tracking-tighter text-white">Lựa Chọn Phó Bản</h3>
                  <p className="text-[10px] font-mono opacity-40 uppercase tracking-widest">Hệ thống đã quét thấy 3 vùng mộng cảnh không ổn định...</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {DUNGEONS.map(dungeon => (
                  <motion.div 
                    key={dungeon.id} 
                    whileHover={{ y: -5 }}
                    onClick={() => {
                      setSelectedDungeon(dungeon);
                      setGameState('difficulty');
                    }}
                    className="group relative aspect-[3/4] rounded-2xl border border-white/10 overflow-hidden cursor-pointer shadow-2xl"
                  >
                    <img 
                      src={dungeon.icon} 
                      alt={dungeon.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent"></div>
                    
                    <div className="absolute bottom-0 left-0 right-0 p-6 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-1 h-4 bg-emerald-500"></div>
                        <h4 className="text-lg font-black uppercase italic leading-none">{dungeon.title}</h4>
                      </div>
                      <p className="text-[9px] font-bold text-emerald-400 uppercase tracking-widest">{dungeon.subtitle}</p>
                      <p className="text-[11px] leading-relaxed opacity-70 line-clamp-3 font-medium">{dungeon.description}</p>
                      
                      <div className="pt-4 flex justify-between items-center">
                        <span className="text-xs font-black">{dungeon.baseCost} 🍫</span>
                        <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-emerald-500 group-hover:border-emerald-500 transition-all">
                          <ChevronRight size={16} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

          {gameState === 'difficulty' && selectedDungeon && (
            <motion.div 
              key="difficulty"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              className="h-full overflow-y-auto custom-scrollbar"
            >
              <div className="min-h-full flex flex-col items-center justify-start p-6 py-20 space-y-8 max-w-2xl mx-auto">
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-black uppercase tracking-tighter text-white">Xác Lập Độ Khó</h3>
                <p className="text-xs font-mono opacity-40 uppercase tracking-widest">Phó bản: {selectedDungeon.title}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                {DIFFICULTIES.map(diff => (
                  <button
                    key={diff.level}
                    onClick={() => startDungeon(selectedDungeon, diff)}
                    disabled={balance < selectedDungeon.baseCost}
                    className="p-5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all text-left space-y-2 group disabled:opacity-30"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-black uppercase tracking-widest" style={{ color: diff.color }}>{diff.level}</span>
                      <span className="text-[10px] font-mono opacity-40">x{diff.multiplier} REWARD</span>
                    </div>
                    <p className="text-[11px] opacity-60 leading-relaxed">{diff.description}</p>
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setGameState('lobby')}
                className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40 hover:opacity-100 transition-opacity"
              >
                Quay lại lựa chọn phó bản
              </button>
            </div>
          </motion.div>
          )}

          {gameState === 'prologue' && selectedDungeon && (
            <motion.div 
              key="prologue"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full relative overflow-hidden"
            >
              <img 
                src={selectedDungeon.icon} 
                className="absolute inset-0 w-full h-full object-cover opacity-30"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black"></div>
              
              <div className="relative h-full overflow-y-auto custom-scrollbar">
                <div className="min-h-full flex flex-col items-center justify-start py-20 px-8 max-w-3xl mx-auto text-center space-y-10">
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="inline-block px-3 py-1 border border-emerald-500/30 bg-emerald-500/10 rounded text-[10px] text-emerald-400 font-mono uppercase tracking-[0.3em]">
                      Dẫn Nhập Truyện
                    </div>
                    <h3 className="text-4xl font-black uppercase italic tracking-tighter text-white">{selectedDungeon.title}</h3>
                    <div className="h-0.5 w-16 bg-emerald-500 mx-auto"></div>
                    <p className="text-sm md:text-base font-serif italic leading-relaxed text-white/80 whitespace-pre-wrap">
                      {selectedDungeon.prologue}
                    </p>
                  </motion.div>

                  <motion.button 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    onClick={beginAdventure}
                    className="px-12 py-4 bg-emerald-500 text-black font-black text-xs uppercase tracking-[0.4em] hover:bg-emerald-400 transition-all shadow-[0_0_20px_rgba(16,185,129,0.3)] shrink-0"
                  >
                    Bắt Đầu Hành Trình
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {gameState === 'playing' && currentEvent && (
            <motion.div 
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col"
            >
              {/* Immersive Background for Playing State */}
              <div className="absolute inset-0 z-0">
                <img 
                  src={selectedDungeon?.icon} 
                  className="w-full h-full object-cover opacity-10 grayscale"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/80"></div>
              </div>

              <div className="relative z-10 flex-1 flex flex-col overflow-hidden">
                {/* HUD Top - Compact */}
                <div className={`p-4 grid grid-cols-2 md:grid-cols-5 gap-4 border-b border-white/5 backdrop-blur-md transition-colors duration-500 ${currentEvent.isSystemHack ? 'bg-red-950/40' : 'bg-black/40'}`}>
                  <StatBar icon={<Heart size={10} />} label="Sinh Mệnh" value={stats.hp} color="#ef4444" />
                  <StatBar icon={<Brain size={10} />} label="Tâm Trí" value={stats.sanity} color="#a855f7" />
                  <StatBar icon={<Zap size={10} />} label="Thể Lực" value={stats.energy} color="#3b82f6" />
                  <StatBar icon={<Activity size={10} />} label="Tiến Độ" value={stats.progress} color="#4ade80" />
                  <div className="flex flex-col items-center justify-center border-l border-white/10 pl-4">
                    <span className="text-[8px] font-black uppercase tracking-tighter text-white/40">Thời Gian</span>
                    <span className="text-sm font-mono font-bold text-white">NGÀY {stats.day}</span>
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                  {/* Event Display */}
                  <div className="flex-[2] overflow-y-auto p-6 md:p-12 custom-scrollbar relative">
                    <div className="min-h-full flex flex-col justify-start py-12">
                      {currentEvent.isSystemHack && (
                        <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none"></div>
                      )}
                      
                      {isGenerating ? (
                        <div className="flex flex-col items-center justify-center py-20 space-y-4">
                          <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                          <div className="text-center">
                            <p className="text-xs font-mono text-emerald-500 uppercase tracking-widest animate-pulse">Đang đồng bộ hóa mộng cảnh...</p>
                            <p className="text-[10px] font-mono text-white/20 uppercase mt-2">Đang tải dữ liệu từ hệ thống Gemini...</p>
                          </div>
                        </div>
                      ) : (
                        <motion.div
                          key={currentEvent.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="max-w-2xl mx-auto w-full space-y-8 py-10"
                        >
                        <div className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className={`text-[10px] font-mono uppercase tracking-widest ${currentEvent.isSystemHack ? 'text-red-500 animate-bounce' : 'text-emerald-500'}`}>
                              {currentEvent.isSystemHack ? '!!! CẢNH BÁO HỆ THỐNG BỊ XÂM NHẬP !!!' : 'Sự Kiện Hiện Tại'}
                            </span>
                            <div className="flex items-center gap-4">
                              <button 
                                onClick={() => setShowStory(!showStory)}
                                className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                              >
                                [ Xem Cốt Truyện ]
                              </button>
                              <button 
                                onClick={() => setShowRules(!showRules)}
                                className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors"
                              >
                                [ Xem Quy Tắc ]
                              </button>
                            </div>
                          </div>
                          <h4 className={`text-2xl font-black uppercase italic tracking-tight ${currentEvent.isSystemHack ? 'text-red-500' : 'text-white'}`}>
                            {distortText(currentEvent.title, stats.sanity)}
                          </h4>
                        </div>

                        {currentEvent.image && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mb-8 rounded-2xl overflow-hidden border border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.5)] aspect-video relative group"
                          >
                            <img 
                              src={currentEvent.image} 
                              alt={currentEvent.title} 
                              className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                              referrerPolicy="no-referrer" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                          </motion.div>
                        )}
                        
                        <div className={`p-6 bg-white/5 border-l-2 backdrop-blur-sm ${currentEvent.isSystemHack ? 'border-red-500' : 'border-emerald-500/50'}`}>
                          <p className={`text-sm md:text-base leading-relaxed font-serif italic ${stats.sanity < 30 ? 'blur-[0.5px]' : ''}`}>
                            {distortText(currentEvent.text, stats.sanity)}
                          </p>
                        </div>

                        {showRules && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2"
                          >
                            <p className="text-[10px] font-black uppercase text-emerald-500">Ghi chép quy tắc:</p>
                            {selectedDungeon?.rules.map((rule, idx) => (
                              <p key={idx} className="text-[11px] font-serif italic opacity-80">• {rule}</p>
                            ))}
                          </motion.div>
                        )}

                        {showStory && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl space-y-2"
                          >
                            <p className="text-[10px] font-black uppercase text-blue-500">Cốt truyện phó bản:</p>
                            <p className="text-[11px] font-serif italic opacity-80 whitespace-pre-wrap leading-relaxed">
                              {selectedDungeon?.prologue}
                            </p>
                          </motion.div>
                        )}

                        <div className="grid grid-cols-1 gap-3 pt-4">
                          {currentEvent.options.map((opt, i) => {
                            const isSanityLow = stats.sanity < 50;
                            const displayText = (isSanityLow && opt.sanityText) ? opt.sanityText : opt.text;
                            
                            return (
                              <motion.button
                                key={i}
                                whileHover={{ x: 10, backgroundColor: 'rgba(255,255,255,0.08)' }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => handleOption(opt)}
                                className={`group w-full p-4 rounded-xl border text-left transition-all flex items-center gap-4 ${currentEvent.isSystemHack ? 'border-red-500/30 bg-red-500/5' : 'border-white/10 bg-white/5'}`}
                              >
                                <span className={`w-8 h-8 rounded-lg border flex items-center justify-center font-mono text-xs transition-all ${currentEvent.isSystemHack ? 'border-red-500/30 text-red-500 group-hover:bg-red-500 group-hover:text-white' : 'border-emerald-500/30 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-black'}`}>{i + 1}</span>
                                <span className={`text-xs font-bold opacity-80 group-hover:opacity-100 ${isSanityLow ? 'italic' : ''}`}>
                                  {distortText(displayText, stats.sanity)}
                                </span>
                              </motion.button>
                            );
                          })}
                        </div>
                      </motion.div>
                      )}
                  </div>
                </div>

                  {/* Sidebar Logs - Terminal Style */}
                  <div className="flex-1 border-l border-white/5 bg-black/60 backdrop-blur-xl flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500/70">System_Logs</span>
                      </div>
                      <div className="text-[8px] font-mono opacity-30">DIFF: {difficulty?.level.toUpperCase()}</div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-[10px] leading-relaxed custom-scrollbar">
                      {logs.map((log, i) => (
                        <motion.div 
                          key={i} 
                          initial={{ opacity: 0, x: 10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className={`pl-2 border-l border-white/10 ${log.startsWith('[HỆ THỐNG]') ? 'text-emerald-400/80' : log.startsWith('>') ? 'text-blue-400/80' : 'text-white/40'}`}
                        >
                          <span className="opacity-20 mr-2">[{new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                          {log}
                        </motion.div>
                      ))}
                      <div ref={logEndRef} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {gameState === 'result' && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              className="h-full overflow-y-auto custom-scrollbar"
            >
              <div className="min-h-full flex flex-col items-center justify-start p-8 py-20 space-y-10 text-center">
              <div className="relative">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-[-40px] rounded-full border border-dashed border-emerald-500/20"
                ></motion.div>
                <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center text-5xl shadow-[0_0_50px_rgba(0,0,0,0.5)] relative z-10 bg-black`} style={{ borderColor: reward > 10 ? '#10b981' : '#ef4444' }}>
                  {reward > 10 ? <Trophy size={48} className="text-emerald-500" /> : <Skull size={48} className="text-red-500" />}
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-5xl font-black uppercase italic tracking-tighter" style={{ color: reward > 10 ? '#10b981' : '#ef4444' }}>
                  {reward > 10 ? 'HOÀN THÀNH' : 'THẤT BẠI'}
                </h3>
                <p className="text-[10px] font-mono opacity-40 uppercase tracking-[0.5em]">Phó bản: {selectedDungeon?.title}</p>
              </div>
              
              <div className="w-full max-w-md p-8 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl space-y-6 shadow-2xl">
                <div className="flex justify-between items-center border-b border-white/10 pb-4">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-40">Phần thưởng kết tinh</span>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-black text-emerald-500">{reward}</span>
                    <span className="text-xl">🍫</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <div className="text-left space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-30">Tỷ lệ đồng bộ</span>
                    <div className="text-xl font-black">{stats.progress}%</div>
                  </div>
                  <div className="text-right space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-30">Hệ số mộng cảnh</span>
                    <div className="text-xl font-black text-emerald-500">x{difficulty?.multiplier}</div>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setGameState('lobby')}
                className="px-12 py-4 bg-white text-black font-black text-xs uppercase tracking-[0.5em] hover:bg-emerald-500 transition-all shrink-0"
              >
                Trở Về Hệ Thống
              </button>
            </div>
          </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* System Footer - Compact */}
      <footer className="shrink-0 px-6 py-2 border-t border-white/5 bg-black/80 z-20">
        <div className="flex items-center justify-between text-[8px] font-mono opacity-30 uppercase tracking-[0.2em]">
          <div className="flex items-center gap-4">
            <span>OS: DREAMSCAPE_TERMINAL_v5.0.1</span>
            <span>STABILITY: {stats.sanity}%</span>
          </div>
          <div className="flex items-center gap-4">
            <span>SYNC_RATE: {stats.progress}%</span>
            <span>LATENCY: 14ms</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dreamscape;
