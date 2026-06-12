import React, { useState, useEffect } from 'react';
import { Theme } from '../types';
import { usePetData, PetData } from '../hooks/usePetData';
import { ArrowLeft, Store, Heart, ShieldAlert, Droplets, Utensils, Activity, Stethoscope, Mail, Plus, Lock, Coins, Sparkles, Wind, X } from 'lucide-react';
import RicochetGame from './RicochetGame';
import MiniGames from './MiniGames';
import { PixelPet } from './PixelPet';

interface CozyHomeProps {
  characterId: string;
  characterName: string;
  balance: number;
  inventory: string[];
  onUpdateBalance: (amount: number) => void;
  onUpdateInventory: (inventory: string[]) => void;
  onBack: () => void;
  theme: Theme;
}

const getPetSpeech = (pet: PetData, characterName: string) => {
  if (pet.hunger < 30) {
    switch (pet.trait) {
      case 'cáu kỉnh': return `${characterName} là đồ con lợn, ${pet.name} sắp chớt đói rồi!`;
      case 'nhõng nhẽo': return `Chủ nhân ơiiii, ${pet.name} đói meo mốc rồi nè 🥺`;
      case 'lười biếng': return `Đói quá... lười nhai... đút ${pet.name} ăn đi...`;
      case 'tăng động': return `Đói! Đói! Đói! Cho ${pet.name} ăn mauuuu!`;
      case 'ngoan ngoãn': return `${characterName} ơi, ${pet.name} hơi đói bụng rồi ạ.`;
      default: return `${pet.name} đang rất đói!`;
    }
  }
  if (pet.happiness < 30) {
    switch (pet.trait) {
      case 'cáu kỉnh': return `Đừng có bơ ${pet.name}! Chơi với tôi mau!`;
      case 'nhõng nhẽo': return `${characterName} hết thương ${pet.name} rồi sao 😭`;
      case 'lười biếng': return `Chán quá... mà lười chơi...`;
      case 'tăng động': return `Chơi! Chơi! Quậy tung nhà lên nào!`;
      case 'ngoan ngoãn': return `${pet.name} muốn chơi cùng ${characterName} ạ.`;
      default: return `${pet.name} đang buồn chán.`;
    }
  }
  if (pet.hygiene < 30) {
    switch (pet.trait) {
      case 'cáu kỉnh': return `Hôi quá! Tắm cho ${pet.name} mau cái đồ ở dơ!`;
      case 'nhõng nhẽo': return `Eo ôi bẩn quá, ${characterName} tắm cho ${pet.name} đi 🥺`;
      case 'lười biếng': return `Bẩn tí cũng không sao... lười tắm lắm...`;
      case 'tăng động': return `Tắm! Nghịch nước! Bắn tung tóe!`;
      case 'ngoan ngoãn': return `${pet.name} bị bẩn rồi, ${characterName} tắm cho ${pet.name} nhé.`;
      default: return `${pet.name} đang rất bẩn!`;
    }
  }
  return null;
};

const CozyHome: React.FC<CozyHomeProps> = ({ characterId, characterName, balance, inventory, onUpdateBalance, onUpdateInventory, onBack, theme }) => {
  const { pets, updatePet, addPet, removePet } = usePetData(characterId);
  const [notification, setNotification] = useState<string | null>(null);
  const [selectedPet, setSelectedPet] = useState<PetData | null>(null);
  const [bathingPetId, setBathingPetId] = useState<string | null>(null);
  const [happyPetId, setHappyPetId] = useState<string | null>(null);
  const [playingPetId, setPlayingPetId] = useState<string | null>(null);
  const [feedingPetId, setFeedingPetId] = useState<string | null>(null);
  const MAX_BEDS = 5;
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPetType, setSelectedPetType] = useState<string | null>(null);
  const [newPetName, setNewPetName] = useState('');
  const [showMiniGame, setShowMiniGame] = useState<'feed' | 'play' | 'bath' | null>(null);
  const [miniGameState, setMiniGameState] = useState<'instructions' | 'countdown' | 'playing' | 'gameover'>('instructions');
  const [countdown, setCountdown] = useState(3);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const [miniGameScore, setMiniGameScore] = useState(0);
  const [autoCareStatus, setAutoCareStatus] = useState<string | null>(null);
  const [isAutoCareActive, setIsAutoCareActive] = useState(true);

  const safeInventory = inventory || [];

  // Calculate total beds
  const totalBeds = 1 + safeInventory.filter(item => item === 'Ổ thú cưng').length;
  
  // Available pets in inventory
  const availablePets = safeInventory.filter(item => ['Chó Corgi', 'Mèo Anh Lông Ngắn', 'Thỏ Trắng', 'Phượng Hoàng Băng', 'Rồng Lửa Nhỏ'].includes(item));

  // Autonomous pet care interval by Character
  useEffect(() => {
    if (!isAutoCareActive || pets.length === 0 || showMiniGame !== null) return;

    // Check every 10 seconds for possible autonomous care actions
    const interval = setInterval(() => {
      // 55% chance to run an automatic action to make it dynamic but not overly heavy
      if (Math.random() > 0.55) return;

      const validPets = pets.filter((p): p is PetData => p !== null && p !== undefined);
      if (validPets.length === 0) return;

      // Prioritize the pet that has the lowest average stats
      const sortedByNeed = [...validPets].sort((a, b) => {
        const avgA = (a.hunger + a.happiness + a.hygiene) / 3;
        const avgB = (b.hunger + b.happiness + b.hygiene) / 3;
        return avgA - avgB;
      });

      const targetPet = sortedByNeed[0];

      // If sick, prioritize healing
      if (targetPet.isSick) {
        setAutoCareStatus(`${characterName} lo lắng chườm khăn ấm, bôi dầu ấm giữ nhiệt giúp ${targetPet.name} hồi phục sức khỏe! 🩺❤️`);
        setHappyPetId(targetPet.id);
        
        updatePet(targetPet.id, { 
          health: 100, 
          isSick: false, 
          happiness: Math.min(100, targetPet.happiness + 20) 
        });

        setTimeout(() => {
          setHappyPetId(null);
          setAutoCareStatus(null);
        }, 4000);
        return;
      }

      // Choose which stat needs care the most
      const stats = [
        { name: 'hunger', val: targetPet.hunger },
        { name: 'hygiene', val: targetPet.hygiene },
        { name: 'happiness', val: targetPet.happiness },
      ];
      stats.sort((a, b) => a.val - b.val);
      const lowestStat = stats[0];

      if (lowestStat.name === 'hunger') {
        const feedMessages = [
          `${characterName} đã làm một bát pate gà thơm nức mũi và mớm cho ${targetPet.name} ăn ngon lành! 🍲😋`,
          `Thấy ${targetPet.name} kêu đói, ${characterName} liền lấy bánh thưởng cao cấp dỗ dành bé ăn no căng bụng! 🥖✨`,
          `${characterName} tỉ mẩn pha sữa lắc dinh dưỡng cho ${targetPet.name} uống rột rột siêu cưng! 🍼💖`
        ];
        setAutoCareStatus(feedMessages[Math.floor(Math.random() * feedMessages.length)]);
        setFeedingPetId(targetPet.id);

        setTimeout(() => {
          setFeedingPetId(null);
          updatePet(targetPet.id, { 
            hunger: Math.min(100, targetPet.hunger + 35), 
            happiness: Math.min(100, targetPet.happiness + 10) 
          });
          setHappyPetId(targetPet.id);

          setTimeout(() => {
            setHappyPetId(null);
            setAutoCareStatus(null);
          }, 2000);
        }, 4000);

      } else if (lowestStat.name === 'hygiene') {
        const bathMessages = [
          `${characterName} pha nước ấm, dùng sữa tắm dâu tây tạo bọt xà bông siêu mịn massage tắm cho ${targetPet.name}! 🧼🚿`,
          `Thấy lông ${targetPet.name} hơi lấm bẩn, ${characterName} chu đáo lau người bằng khăn mềm ẩm cực thơm! 🧴✨`,
          `${characterName} đang hăng hái chải rác và sấy lông xốp mịn, xịt dầu thơm hoa hồng cho ${targetPet.name}! 🎀💨`
        ];
        setAutoCareStatus(bathMessages[Math.floor(Math.random() * bathMessages.length)]);
        setBathingPetId(targetPet.id);

        setTimeout(() => {
          setBathingPetId(null);
          updatePet(targetPet.id, { 
            hygiene: Math.min(100, targetPet.hygiene + 40), 
            happiness: Math.min(100, targetPet.happiness + 8) 
          });
          setHappyPetId(targetPet.id);

          setTimeout(() => {
            setHappyPetId(null);
            setAutoCareStatus(null);
          }, 2000);
        }, 4000);

      } else {
        const playMessages = [
          `${characterName} lấy cuộn len sắc màu ra trêu đùa, vuốt cằm dắt díu ${targetPet.name} lăn lộn cực kì quấn quýt! 🧶❤️`,
          `${characterName} hào hứng chơi trò ném bóng dẹt, tung tăng đuổi bắt rôm rả xung quanh tổ ấm cùng ${targetPet.name}! 🥎🐾`,
          `Nằm dài trên sàn, ${characterName} nhẹ nhàng ôm ấp và gãi tai cho ${targetPet.name} lim dim tận hưởng! 🤗💞`
        ];
        setAutoCareStatus(playMessages[Math.floor(Math.random() * playMessages.length)]);
        setPlayingPetId(targetPet.id);

        setTimeout(() => {
          setPlayingPetId(null);
          updatePet(targetPet.id, { 
            happiness: Math.min(100, targetPet.happiness + 35) 
          });
          setHappyPetId(targetPet.id);

          setTimeout(() => {
            setHappyPetId(null);
            setAutoCareStatus(null);
          }, 2000);
        }, 4000);
      }
    }, 15000);

    return () => clearInterval(interval);
  }, [isAutoCareActive, pets, showMiniGame, characterName]);

  useEffect(() => {
    // Random event: NPC fed the pets
    let fedAny = false;
    pets.forEach(pet => {
      if (!pet) return;
      const now = Date.now();
      const timeDiff = now - pet.lastUpdated;
      if (timeDiff > 3600000 && Math.random() < 0.3) {
        updatePet(pet.id, { hunger: Math.min(100, pet.hunger + 40), hygiene: Math.max(0, pet.hygiene - 10) });
        fedAny = true;
      } else if (timeDiff > 3600000) {
        const hoursPassed = Math.floor(timeDiff / 3600000);
        
        let newHunger = Math.max(0, pet.hunger - hoursPassed * 5);
        let newHappiness = Math.max(0, pet.happiness - hoursPassed * 3);
        let newHygiene = Math.max(0, pet.hygiene - hoursPassed * 4);
        let newHealth = pet.health;
        let newIsSick = pet.isSick;

        // Death by hunger
        if (newHunger === 0) {
          setNotification(`Thú cưng của bạn ${pet.name} đã rời đi vì quá đói...`);
          removePet(pet.id);
          return;
        }

        // Run away by loneliness
        if (newHappiness === 0) {
          setNotification(`Thú cưng của bạn ${pet.name} đã bỏ nhà đi vì quá cô đơn...`);
          removePet(pet.id);
          return;
        }
        
        // Sickness logic
        if (newHygiene === 0 && !pet.isSick) {
          newIsSick = true;
          setNotification(`Hệ thống: ${pet.name} đã mắc bệnh do quá bẩn!`);
        } else if (pet.isSick) {
          newHealth = Math.max(0, pet.health - hoursPassed * 10);
          if (newHealth === 0) {
            setNotification(`Thú cưng của bạn ${pet.name} đã không qua khỏi vì bệnh tật...`);
            removePet(pet.id);
            return;
          }
        }

        // Random sickness (10% chance per hour if not already sick)
        if (!newIsSick && Math.random() < 0.1) {
           newIsSick = true;
           setNotification(`Hệ thống: ${pet.name} đã mắc bệnh!`);
        }

        updatePet(pet.id, {
          hunger: newHunger,
          happiness: newHappiness,
          hygiene: newHygiene,
          health: newHealth,
          isSick: newIsSick
        });
      }
    });

    if (fedAny) {
      const messages = [
        "Nay rảnh nên tôi cho mấy đứa ăn rồi, nghỉ ngơi đi nhé.",
        "Mấy bé đói quá nên mình cho ăn giùm rồi đó!",
        "Thấy tụi nhỏ kêu la nên tớ đã cho ăn rồi, đừng lo nha.",
        "Tôi đã chăm sóc tụi nhỏ giúp bạn rồi đấy.",
        "Mấy đứa nhỏ ăn no nê rồi, bạn cứ yên tâm làm việc đi.",
        "Mình vừa cho tụi nhỏ ăn xong, nhìn cưng xỉu luôn!",
        "Đã cho mấy bé ăn rồi nha, bạn nợ tôi một chầu đó!",
        "Tụi nhỏ ngoan lắm, tôi cho ăn xong hết rồi."
      ];
      const randomMsg = messages[Math.floor(Math.random() * messages.length)];
      setNotification(`${randomMsg} - ${characterName}`);
    }
  }, []);

  useEffect(() => {
    if (miniGameState === 'countdown') {
      if (countdown >= 0) {
        const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        setMiniGameState('playing');
      }
    }
  }, [miniGameState, countdown]);

  const handleFeed = (pet: PetData) => {
    if (balance >= 5) {
      onUpdateBalance(-5);
      setShowMiniGame('feed');
      setMiniGameScore(0);
      setFeedingPetId(pet.id);
      setMiniGameState('instructions');
      setShowQuitConfirm(false);
    }
  };

  const handlePlay = (pet: PetData) => {
    if (balance >= 5) {
      onUpdateBalance(-5);
      setShowMiniGame('play');
      setMiniGameScore(0);
      setPlayingPetId(pet.id);
      setMiniGameState('instructions');
      setShowQuitConfirm(false);
    }
  };

  const handleHeal = (pet: PetData) => {
    if (balance >= 50 && pet.isSick) {
      onUpdateBalance(-50);
      updatePet(pet.id, { health: 100, isSick: false, happiness: Math.min(100, pet.happiness + 10) });
      setHappyPetId(pet.id);
      setTimeout(() => setHappyPetId(null), 2000);
      setNotification(`Đã chữa bệnh cho ${pet.name} thành công!`);
    } else if (!pet.isSick) {
      setNotification(`${pet.name} đang khỏe mạnh, không cần chữa bệnh!`);
    } else {
      setNotification(`Không đủ socola để chữa bệnh (Cần 50 Socola)`);
    }
  };

  const handleBath = (pet: PetData) => {
    if (balance >= 5) {
      onUpdateBalance(-5);
      setShowMiniGame('bath');
      setMiniGameScore(0);
      setBathingPetId(pet.id);
      setMiniGameState('instructions');
      setShowQuitConfirm(false);
    }
  };
  
  const handleGameOver = (finalScore: number) => {
    setMiniGameScore(finalScore);
    setMiniGameState('gameover');
  };

  const finishMiniGame = (type: 'feed' | 'play' | 'bath', petId: string, score: number) => {
    const pet = pets.find(p => p.id === petId);
    if (!pet) return;
    
    if (type === 'feed') {
      const bonus = Math.floor(score / 2);
      updatePet(petId, { hunger: Math.min(100, pet.hunger + 20 + bonus), happiness: Math.min(100, pet.happiness + 5), hygiene: Math.max(0, pet.hygiene - 5) });
      setFeedingPetId(null);
    } else if (type === 'play') {
      const bonus = Math.floor(score / 2);
      updatePet(petId, { happiness: Math.min(100, pet.happiness + 20 + bonus), hunger: Math.max(0, pet.hunger - 5), hygiene: Math.max(0, pet.hygiene - 10) });
      setPlayingPetId(null);
    } else if (type === 'bath') {
      const bonus = Math.floor(score / 2);
      updatePet(petId, { hygiene: Math.min(100, pet.hygiene + 50 + bonus), happiness: Math.min(100, pet.happiness + 10) });
      setBathingPetId(null);
    }
    
    // Fragment drop chance based on score
    if (score >= 30) {
      const dropChance = score / 200; // Max 50% chance at 100 score
      if (Math.random() < dropChance) {
        const fragments = ['Mảnh Nhẫn Kim Cương Đen', 'Mảnh Phượng Hoàng Băng', 'Mảnh Rồng Lửa Nhỏ'];
        const randomFragment = fragments[Math.floor(Math.random() * fragments.length)];
        onUpdateInventory([...safeInventory, randomFragment]);
        setNotification(`Tuyệt vời! Bạn nhận được 1x ${randomFragment} từ trò chơi!`);
      }
    }

    setHappyPetId(petId);
    setTimeout(() => setHappyPetId(null), 2000);
    setShowMiniGame(null);
    
    // Update selected pet to reflect new stats
    const updatedPet = pets.find(p => p.id === petId);
    if (updatedPet) setSelectedPet(updatedPet);
  };

  const handlePlacePet = () => {
    if (selectedPetType && newPetName.trim()) {
      const traits = ['cáu kỉnh', 'nhõng nhẽo', 'lười biếng', 'tăng động', 'ngoan ngoãn'];
      const randomTrait = traits[Math.floor(Math.random() * traits.length)];
      
      const newPet: PetData = {
        id: `pet_${Date.now()}`,
        name: newPetName.trim(),
        type: selectedPetType,
        image: selectedPetType === 'Chó Corgi' ? 'pixel-dog' : (selectedPetType === 'Mèo Anh Lông Ngắn' ? 'pixel-cat' : 'pixel-rabbit'),
        hunger: 50,
        happiness: 50,
        health: 100,
        hygiene: 100,
        trait: randomTrait,
        lastUpdated: Date.now()
      };
      addPet(newPet);
      
      // Remove one instance of this pet from inventory
      const newInventory = [...safeInventory];
      const index = newInventory.indexOf(selectedPetType);
      if (index > -1) {
        newInventory.splice(index, 1);
        onUpdateInventory(newInventory);
      }
      
      setShowAddModal(false);
      setSelectedPetType(null);
      setNewPetName('');
    }
  };

  const renderPetModal = () => {
    if (!selectedPet) return null;
    const pet = selectedPet;

    return (
      <div className="absolute inset-0 z-50 flex flex-col justify-end bg-black/60 backdrop-blur-sm animate-fadeIn" onClick={() => setSelectedPet(null)}>
        <div className="w-full bg-white rounded-t-[2rem] p-6 shadow-2xl flex flex-col items-center animate-slideUp" style={{ backgroundColor: theme.BACKGROUND, borderTop: `1px solid ${theme.BORDER}` }} onClick={e => e.stopPropagation()}>
          <div className="w-full flex justify-between items-center mb-4">
            <button onClick={() => setSelectedPet(null)} className="p-2 rounded-full transition-all active:scale-95" style={{ color: theme.TEXT, backgroundColor: `${theme.CARD_BG}80` }}>
              <ArrowLeft size={24} />
            </button>
            <div className="w-12 h-1.5 rounded-full opacity-20" style={{ backgroundColor: theme.TEXT }}></div>
            <div className="w-10"></div> {/* Spacer for centering */}
          </div>
          
          {/* Pet Image */}
          <div className="relative z-10 w-32 h-32 flex items-center justify-center rounded-[2rem] mb-4 mt-4" style={{ backgroundColor: `${theme.PRIMARY}1A`, border: `2px solid ${theme.PRIMARY}` }}>
            {getPetSpeech(pet, characterName) && (
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-black text-[10px] px-3 py-2 rounded-xl z-30 shadow-lg animate-bounce pointer-events-none max-w-[200px] text-center font-bold leading-tight">
                {getPetSpeech(pet, characterName)}
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
              </div>
            )}
            <PixelPet 
              type={pet.image} 
              size={8} 
              isStinky={pet.hygiene < 30} 
              isSparkly={pet.hygiene > 90} 
              isBathing={bathingPetId === pet.id}
              isHappy={happyPetId === pet.id}
            />
          </div>
          
          <div className="flex flex-col items-center mb-6">
            <span className="font-black text-2xl tracking-widest uppercase" style={{ color: theme.TEXT }}>{pet.name}</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-bold opacity-70 uppercase" style={{ color: theme.TEXT }}>{pet.type}</span>
              {pet.trait && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider" style={{ backgroundColor: theme.PRIMARY, color: '#fff' }}>
                  {pet.trait}
                </span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="w-full max-w-md space-y-4 mb-8 px-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-widest w-20 text-right" style={{ color: theme.TEXT }}>No bụng</span>
              <div className="flex-1 h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.BORDER }}>
                <div className="h-full transition-all duration-500" style={{ width: `${pet.hunger}%`, backgroundColor: pet.hunger > 30 ? theme.PRIMARY : theme.TEXT }}></div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-widest w-20 text-right" style={{ color: theme.TEXT }}>Vui vẻ</span>
              <div className="flex-1 h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.BORDER }}>
                <div className="h-full transition-all duration-500" style={{ width: `${pet.happiness}%`, backgroundColor: pet.happiness > 30 ? theme.PRIMARY : theme.TEXT }}></div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-widest w-20 text-right" style={{ color: theme.TEXT }}>Sạch sẽ</span>
              <div className="flex-1 h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.BORDER }}>
                <div className="h-full transition-all duration-500" style={{ width: `${pet.hygiene}%`, backgroundColor: pet.hygiene > 30 ? theme.PRIMARY : theme.TEXT }}></div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-xs font-bold uppercase tracking-widest w-20 text-right" style={{ color: theme.TEXT }}>Sức khỏe</span>
              <div className="flex-1 h-4 rounded-full overflow-hidden" style={{ backgroundColor: theme.BORDER }}>
                <div className="h-full transition-all duration-500" style={{ width: `${pet.health}%`, backgroundColor: pet.health > 50 ? theme.PRIMARY : theme.TEXT }}></div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-4 w-full max-w-md px-4 mb-4">
            <button onClick={() => { handleFeed(pet); }} disabled={balance < 5} className="p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50" style={{ backgroundColor: theme.CARD_BG, border: `2px solid ${theme.BORDER}` }}>
              <span className="font-black text-sm uppercase tracking-widest" style={{ color: theme.TEXT }}>Cho ăn</span>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold" style={{ color: theme.PRIMARY }}>-5</span>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-700 border border-amber-900"></div>
              </div>
            </button>
            <button onClick={() => { handlePlay(pet); }} disabled={balance < 5} className="p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50" style={{ backgroundColor: theme.CARD_BG, border: `2px solid ${theme.BORDER}` }}>
              <span className="font-black text-sm uppercase tracking-widest" style={{ color: theme.TEXT }}>Chơi đùa</span>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold" style={{ color: theme.PRIMARY }}>-5</span>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-700 border border-amber-900"></div>
              </div>
            </button>
            <button onClick={() => { handleBath(pet); }} disabled={balance < 5} className="p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50" style={{ backgroundColor: theme.CARD_BG, border: `2px solid ${theme.BORDER}` }}>
              <span className="font-black text-sm uppercase tracking-widest" style={{ color: theme.TEXT }}>Tắm rửa</span>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold" style={{ color: theme.PRIMARY }}>-5</span>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-700 border border-amber-900"></div>
              </div>
            </button>
            <button onClick={() => { handleHeal(pet); }} disabled={balance < 50 || !pet.isSick} className="p-4 rounded-2xl flex flex-col items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50" style={{ backgroundColor: theme.CARD_BG, border: `2px solid ${theme.BORDER}` }}>
              <span className="font-black text-sm uppercase tracking-widest" style={{ color: theme.TEXT }}>Bác sĩ</span>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-bold" style={{ color: theme.PRIMARY }}>-50</span>
                <div className="w-2.5 h-2.5 rounded-full bg-amber-700 border border-amber-900"></div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const currentMiniGamePetId = showMiniGame === 'feed' ? feedingPetId : showMiniGame === 'play' ? playingPetId : bathingPetId;
  const currentMiniGamePet = pets.find(p => p.id === currentMiniGamePetId);

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn relative" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 w-full px-6 flex items-center justify-between border-b backdrop-blur-md z-20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem', backgroundColor: `${theme.BACKGROUND}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>Tổ ấm</h2>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: `${theme.PRIMARY}33` }}>
          <img src="https://cdn-icons-png.flaticon.com/512/2553/2553691.png" alt="Chocolate" className="w-5 h-5 object-contain" />
          <span className="font-black" style={{ color: theme.PRIMARY }}>{balance}</span>
        </div>
      </header>

      {/* Modern Pet Room UI */}
      <div className="flex-1 overflow-y-auto custom-scrollbar relative p-6">
        <style>{`
          @keyframes hop {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-10px); }
          }
          .animate-hop {
            animation: hop 2s infinite ease-in-out;
          }
        `}</style>
        
        <div className="max-w-md mx-auto">
          {notification && (
            <div className="w-full p-4 mb-6 rounded-2xl text-sm font-bold shadow-sm animate-bounce z-20 flex items-center gap-3" style={{ backgroundColor: theme.CARD_BG, border: `1px solid ${theme.PRIMARY}`, color: theme.TEXT }}>
              <Mail size={20} className="shrink-0" style={{ color: theme.PRIMARY }} />
              <span>{notification}</span>
            </div>
          )}

          {autoCareStatus && (
            <div className="w-full p-4 mb-6 rounded-[1.5rem] text-xs font-bold shadow-md bg-pink-50/80 border border-pink-200/60 dark:bg-pink-950/20 dark:border-pink-900/30 text-[#8A6F7B] dark:text-pink-200 animate-fadeIn flex items-center gap-3">
              <Sparkles className="shrink-0 text-pink-400 animate-spin" size={18} />
              <div className="flex-1">
                <span className="block text-[8px] font-black uppercase tracking-wider text-pink-400 mb-0.5">🐾 Hoạt động tự động từ {characterName}</span>
                <span className="leading-relaxed font-bold">{autoCareStatus}</span>
              </div>
            </div>
          )}

          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h3 className="text-2xl font-black tracking-tight" style={{ color: theme.TEXT }}>Thú cưng của bạn</h3>
              <p className="text-sm opacity-70 mt-1" style={{ color: theme.TEXT }}>Chăm sóc và chơi đùa cùng các bé mỗi ngày.</p>
            </div>
            {/* Auto care toggle button */}
            <div className="flex items-center gap-2 p-2 bg-white/50 dark:bg-black/20 backdrop-blur-sm rounded-2xl border self-start sm:self-center" style={{ borderColor: theme.BORDER }}>
              <div className="relative inline-flex items-center cursor-pointer" onClick={() => setIsAutoCareActive(!isAutoCareActive)}>
                <div className={`w-10 h-6 rounded-full transition-colors flex items-center p-0.5 ${isAutoCareActive ? 'bg-[#F8C8DC]' : 'bg-gray-300'}`} style={{ backgroundColor: isAutoCareActive ? theme.PRIMARY : undefined }}>
                  <div className={`bg-white w-5 h-5 rounded-full shadow-md transform transition-transform ${isAutoCareActive ? 'translate-x-4' : 'translate-x-0'}`}></div>
                </div>
              </div>
              <div className="flex flex-col select-none">
                <span className="text-[10px] font-black uppercase tracking-wider" style={{ color: theme.TEXT }}>Tự quản</span>
                <span className="text-[9px] opacity-60 font-bold" style={{ color: theme.TEXT }}>{characterName} tự chăm</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: MAX_BEDS }).map((_, idx) => {
              const isLocked = idx >= totalBeds;
              const pet = pets[idx];
              const isEmpty = !isLocked && !pet;

              return (
                <div 
                  key={idx} 
                  className="relative aspect-square w-full transition-all duration-300 cursor-pointer group hover:-translate-y-2"
                  style={{ opacity: isLocked ? 0.6 : 1 }}
                  onClick={() => {
                    if (isLocked) {
                      setNotification('Bạn cần mua thêm Ổ thú cưng trong Cửa hàng!');
                      setTimeout(() => setNotification(null), 3000);
                    } else if (isEmpty) {
                      setShowAddModal(true);
                    } else if (pet) {
                      setSelectedPet(pet);
                    }
                  }}
                >
                  {/* House SVG Background */}
                  <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full drop-shadow-xl transition-all duration-300 group-hover:drop-shadow-2xl">
                    {/* Main House Body */}
                    <rect x="15" y="40" width="70" height="55" rx="8" fill={isLocked ? theme.BACKGROUND : theme.CARD_BG} stroke={isLocked ? theme.BORDER : theme.PRIMARY} strokeWidth="4" />
                    
                    {/* Awning / Roof */}
                    <path 
                      d="M 5 40 L 50 10 L 95 40 Z" 
                      fill={isLocked ? theme.BACKGROUND : theme.PRIMARY} 
                      stroke={isLocked ? theme.BORDER : theme.PRIMARY} 
                      strokeWidth="4" 
                      strokeLinejoin="round" 
                    />
                    
                    {/* Awning Shadow/Depth */}
                    <path 
                      d="M 15 40 L 50 18 L 85 40 Z" 
                      fill="rgba(0,0,0,0.1)" 
                    />

                    {/* Door Arch */}
                    {!isLocked && (
                      <path 
                        d="M 35 95 L 35 60 C 35 45, 65 45, 65 60 L 65 95 Z" 
                        fill={pet ? `${theme.PRIMARY}22` : theme.BACKGROUND} 
                        stroke={isLocked ? theme.BORDER : theme.PRIMARY}
                        strokeWidth="3"
                      />
                    )}
                  </svg>

                  {/* Content inside the house */}
                  <div className="absolute inset-0 flex flex-col items-center justify-end pb-6">
                    {isLocked ? (
                      <div className="flex flex-col items-center mb-10">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2 border-2" style={{ borderColor: theme.BORDER, backgroundColor: theme.BACKGROUND }}>
                          <div className="w-4 h-5 border-2 rounded-t-md relative" style={{ borderColor: theme.TEXT }}>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-5 h-4 rounded-sm" style={{ backgroundColor: theme.TEXT }}></div>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-50" style={{ color: theme.TEXT }}>Khóa</span>
                      </div>
                    ) : isEmpty ? (
                      <div className="flex flex-col items-center mb-10">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center mb-2 border-2 border-dashed transition-transform group-hover:scale-110" style={{ borderColor: theme.TEXT, opacity: 0.3 }}>
                          <Plus size={20} style={{ color: theme.TEXT }} />
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest opacity-50" style={{ color: theme.TEXT }}>Thêm bé</span>
                      </div>
                    ) : (
                      <>
                        <div className="relative z-10 animate-hop mb-2">
                          {getPetSpeech(pet, characterName) && (
                            <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white text-black text-[8px] sm:text-[10px] px-2 py-1 rounded-lg z-30 shadow-md animate-bounce pointer-events-none max-w-[150px] text-center font-medium leading-tight">
                              {getPetSpeech(pet, characterName)}
                              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-4 border-transparent border-t-white"></div>
                            </div>
                          )}
                          <PixelPet 
                            type={pet.image} 
                            size={4} 
                            isStinky={pet.hygiene < 30} 
                            isSparkly={pet.hygiene > 90} 
                            isBathing={bathingPetId === pet.id}
                            isHappy={happyPetId === pet.id}
                          />
                        </div>

                        <div className="absolute bottom-2 left-0 w-full flex justify-center z-20">
                          <div className="px-3 py-1 rounded-full shadow-sm flex items-center gap-1 backdrop-blur-md" style={{ backgroundColor: `${theme.CARD_BG}CC`, border: `1px solid ${theme.BORDER}` }}>
                            {pet.isSick && <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>}
                            <span className="text-[10px] font-black uppercase tracking-tight" style={{ color: theme.TEXT }}>{pet.name}</span>
                          </div>
                        </div>

                        {/* Status indicators (CSS dots instead of emojis) */}
                        <div className="absolute top-1/2 right-4 -translate-y-1/2 flex flex-col gap-2">
                          {pet.hunger < 30 && <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse shadow-[0_0_5px_rgba(249,115,22,0.8)]" title="Đói"></div>}
                          {pet.happiness < 30 && <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_5px_rgba(59,130,246,0.8)]" title="Buồn"></div>}
                          {pet.hygiene < 30 && <div className="w-2.5 h-2.5 rounded-full bg-amber-800 animate-pulse shadow-[0_0_5px_rgba(146,64,14,0.8)]" title="Bẩn"></div>}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

    {renderPetModal()}

      {/* Add Pet Modal */}
      {showAddModal && (
        <div className="absolute inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm rounded-[2rem] p-6 shadow-2xl flex flex-col" style={{ backgroundColor: theme.BACKGROUND, border: `1px solid ${theme.BORDER}` }}>
            <h3 className="text-2xl font-black uppercase tracking-tighter mb-2" style={{ color: theme.TEXT }}>Thêm thú cưng</h3>
            
            {availablePets.length === 0 ? (
              <div className="py-8 text-center flex flex-col items-center">
                <Store size={48} className="mb-4 opacity-50" style={{ color: theme.TEXT }} />
                <p className="text-sm opacity-70 mb-6" style={{ color: theme.TEXT }}>Bạn chưa có thú cưng nào trong túi đồ. Hãy mua ở Cửa hàng nhé!</p>
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="w-full py-3 rounded-xl font-bold uppercase tracking-widest text-sm"
                  style={{ backgroundColor: theme.CARD_BG, color: theme.TEXT, border: `1px solid ${theme.BORDER}` }}
                >
                  Đóng
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4 mt-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase tracking-widest opacity-70" style={{ color: theme.TEXT }}>Chọn thú cưng</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                    {Array.from(new Set(availablePets)).map(petType => (
                      <button
                        key={petType}
                        onClick={() => setSelectedPetType(petType)}
                        className="shrink-0 px-4 py-3 rounded-xl border-2 transition-all flex flex-col items-center gap-2"
                        style={{ 
                          borderColor: selectedPetType === petType ? theme.PRIMARY : theme.BORDER,
                          backgroundColor: selectedPetType === petType ? `${theme.PRIMARY}1A` : theme.CARD_BG
                        }}
                      >
                        <div className="w-12 h-12 flex items-center justify-center">
                          <PixelPet 
                            type={petType === 'Chó Corgi' ? 'pixel-dog' : (petType === 'Mèo Anh Lông Ngắn' ? 'pixel-cat' : 'pixel-rabbit')} 
                            size={2} 
                          />
                        </div>
                        <span className="text-[10px] font-bold" style={{ color: theme.TEXT }}>{petType}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedPetType && (
                  <div className="flex flex-col gap-2 animate-fadeIn">
                    <label className="text-xs font-bold uppercase tracking-widest opacity-70" style={{ color: theme.TEXT }}>Đặt tên cho bé</label>
                    <input 
                      type="text" 
                      value={newPetName}
                      onChange={(e) => setNewPetName(e.target.value)}
                      placeholder="Ví dụ: Bông, Milu..."
                      className="w-full px-4 py-3 rounded-xl border outline-none font-bold"
                      style={{ backgroundColor: theme.CARD_BG, borderColor: theme.BORDER, color: theme.TEXT }}
                    />
                  </div>
                )}

                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 py-3 rounded-xl font-bold uppercase tracking-widest text-sm"
                    style={{ backgroundColor: theme.CARD_BG, color: theme.TEXT, border: `1px solid ${theme.BORDER}` }}
                  >
                    Hủy
                  </button>
                  <button 
                    onClick={handlePlacePet}
                    disabled={!selectedPetType || !newPetName.trim()}
                    className="flex-1 py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all disabled:opacity-50"
                    style={{ backgroundColor: theme.PRIMARY, color: '#fff' }}
                  >
                    Xác nhận
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mini Games */}
      {showMiniGame && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm animate-fadeIn p-0 md:p-6">
          {miniGameState !== 'playing' && miniGameState !== 'countdown' && (
            <button onClick={() => { 
              if (miniGameState === 'instructions') onUpdateBalance(5);
              setShowMiniGame(null); 
            }} className="absolute top-6 left-6 p-2 rounded-full transition-all active:scale-95 z-50" style={{ color: theme.TEXT, backgroundColor: `${theme.CARD_BG}80` }}>
              <ArrowLeft size={24} />
            </button>
          )}
          <div className="w-full h-full md:h-[85vh] max-w-md bg-white rounded-none md:rounded-[2rem] p-6 flex flex-col items-center relative overflow-hidden" style={{ backgroundColor: theme.BACKGROUND, border: `2px solid ${theme.PRIMARY}` }}>
            <h3 className="text-2xl font-black uppercase tracking-tighter mb-4 text-center mt-12 md:mt-0" style={{ color: theme.TEXT }}>
              {showMiniGame === 'feed' ? 'Bắt Thức Ăn!' : showMiniGame === 'play' ? 'Bắt Bóng!' : 'Khủng Long Nhảy!'}
            </h3>
            
            <div className="w-full flex-1 rounded-3xl relative overflow-hidden mb-6 flex flex-col items-center justify-center transition-all" style={{ backgroundColor: `${theme.PRIMARY}1A`, border: `2px dashed ${theme.PRIMARY}` }}>
              
              {miniGameState === 'instructions' && (
                <div className="p-6 text-center flex flex-col items-center justify-center h-full">
                  <p className="text-lg font-medium mb-4" style={{ color: theme.TEXT }}>
                    {showMiniGame === 'feed' && "Dùng phím mũi tên hoặc nút điều khiển để di chuyển rắn ăn mồi."}
                    {showMiniGame === 'play' && "Chạm và kéo để di chuyển thanh trượt đỡ bóng."}
                    {showMiniGame === 'bath' && "Nhấn vào màn hình để khủng long nhảy qua xương rồng."}
                  </p>
                  <button 
                    onClick={() => {
                      setCountdown(3);
                      setMiniGameState('countdown');
                    }}
                    className="px-8 py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all active:scale-95"
                    style={{ backgroundColor: theme.PRIMARY, color: '#fff' }}
                  >
                    Bắt đầu
                  </button>
                </div>
              )}

              {miniGameState === 'countdown' && (
                <div className="flex items-center justify-center h-full">
                  <span className="text-6xl font-black animate-pulse" style={{ color: theme.PRIMARY }}>
                    {countdown > 0 ? countdown : 'BẮT ĐẦU!'}
                  </span>
                </div>
              )}

              {miniGameState === 'playing' && (
                <>
                  {showMiniGame === 'feed' && (
                    <MiniGames theme={theme} onScore={setMiniGameScore} onGameOver={handleGameOver} gameType="snake" isPaused={showQuitConfirm} petType={currentMiniGamePet?.image} />
                  )}
                  {showMiniGame === 'play' && (
                    <MiniGames theme={theme} onScore={setMiniGameScore} onGameOver={handleGameOver} gameType="pong" isPaused={showQuitConfirm} petType={currentMiniGamePet?.image} />
                  )}
                  {showMiniGame === 'bath' && (
                    <MiniGames theme={theme} onScore={setMiniGameScore} onGameOver={handleGameOver} gameType="trex" isPaused={showQuitConfirm} petType={currentMiniGamePet?.image} />
                  )}
                  
                  <div className="absolute top-4 left-4 right-4 flex items-center gap-3 z-10 pointer-events-none">
                    <div className="px-3 py-1 rounded-full font-black text-sm backdrop-blur-md shrink-0" style={{ backgroundColor: `${theme.CARD_BG}CC`, color: theme.PRIMARY, border: `1px solid ${theme.BORDER}` }}>
                      Điểm: {miniGameScore}
                    </div>
                    <div className="flex-1 h-3 rounded-full overflow-hidden backdrop-blur-md" style={{ backgroundColor: `${theme.CARD_BG}80`, border: `1px solid ${theme.BORDER}` }}>
                      <div className="h-full transition-all duration-300" style={{ width: `${Math.min(100, miniGameScore)}%`, backgroundColor: theme.PRIMARY }}></div>
                    </div>
                    <button 
                      onClick={() => setShowQuitConfirm(true)}
                      className="w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md pointer-events-auto transition-transform active:scale-95"
                      style={{ backgroundColor: `${theme.CARD_BG}CC`, color: theme.TEXT, border: `1px solid ${theme.BORDER}` }}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </>
              )}

              {miniGameState === 'gameover' && (
                <div className="flex flex-col items-center justify-center h-full p-6 text-center">
                  <h4 className="text-2xl font-black mb-2" style={{ color: theme.PRIMARY }}>Trò chơi kết thúc!</h4>
                  <p className="text-lg font-medium" style={{ color: theme.TEXT }}>
                    Điểm của bạn: <span className="font-black text-xl">{miniGameScore}</span>
                  </p>
                </div>
              )}
            </div>
            
            {miniGameState === 'playing' && showQuitConfirm && (
              <div className="w-full flex flex-col gap-3 mt-4">
                <p className="text-sm text-center font-medium text-red-500">Xác nhận bỏ cuộc? Dữ liệu sẽ không được lưu.</p>
                <div className="flex gap-3">
                  <button 
                    onClick={() => setShowQuitConfirm(false)}
                    className="flex-1 py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all"
                    style={{ backgroundColor: theme.CARD_BG, color: theme.TEXT, border: `1px solid ${theme.BORDER}` }}
                  >
                    Tiếp tục
                  </button>
                  <button 
                    onClick={() => {
                      onUpdateBalance(5); // Hoàn lại socola
                      setShowMiniGame(null);
                    }}
                    className="flex-1 py-3 rounded-xl font-bold uppercase tracking-widest text-sm transition-all bg-red-500 text-white"
                  >
                    Đồng ý
                  </button>
                </div>
              </div>
            )}

            {miniGameState === 'gameover' && (
              <button 
                onClick={() => finishMiniGame(showMiniGame, showMiniGame === 'feed' ? feedingPetId! : showMiniGame === 'play' ? playingPetId! : bathingPetId!, miniGameScore)}
                className="w-full py-4 rounded-xl font-black uppercase tracking-widest text-lg transition-all active:scale-95"
                style={{ backgroundColor: theme.PRIMARY, color: '#fff' }}
              >
                Trở về
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CozyHome;
