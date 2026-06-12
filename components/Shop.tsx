
import React, { useState } from 'react';
import { COLORS, SHOP_ITEMS, ShopItem } from '../constants';
import { Theme } from '../types';
import { ConfirmModal } from './ConfirmModal';

interface ShopProps {
  balance: number;
  inventory: string[];
  onBuy: (item: ShopItem) => void;
  onCraft: (resultItemName: string, consumedFragments: string[]) => void;
  onBack: () => void;
  theme: Theme;
}

const Shop: React.FC<ShopProps> = ({ balance, inventory, onBuy, onCraft, onBack, theme }) => {
  const safeInventory = inventory || [];
  const [pendingItem, setPendingItem] = useState<ShopItem | null>(null);
  const [activeTab, setActiveTab] = useState<'buy' | 'craft'>('buy');

  const handleBuyClick = (item: ShopItem) => {
    if (balance >= item.price) {
      setPendingItem(item);
    }
  };

  const confirmPurchase = () => {
    if (pendingItem) {
      onBuy(pendingItem);
      setPendingItem(null);
    }
  };

  return (
    <div className="w-full h-full flex flex-col overflow-hidden animate-fadeIn" style={{ backgroundColor: theme.BACKGROUND }}>
      <header className="shrink-0 w-full px-6 flex items-center justify-between border-b backdrop-blur-md z-20" style={{ paddingTop: 'calc(env(safe-area-inset-top) + 1.25rem)', paddingBottom: '1.25rem', backgroundColor: `${theme.BACKGROUND}B3`, borderColor: theme.BORDER }}>
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full transition-all" style={{ color: theme.PRIMARY, backgroundColor: `${theme.PRIMARY}1A` }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex flex-col">
            <h2 className="text-2xl font-black tracking-tighter uppercase" style={{ color: theme.TEXT }}>Cửa hàng</h2>
            <div className="flex gap-4 mt-1">
              <button 
                onClick={() => setActiveTab('buy')}
                className={`text-[10px] font-black uppercase tracking-widest transition-colors ${activeTab === 'buy' ? 'opacity-100' : 'opacity-40'}`}
                style={{ color: theme.PRIMARY }}
              >
                Mua sắm
              </button>
              <button 
                onClick={() => setActiveTab('craft')}
                className={`text-[10px] font-black uppercase tracking-widest transition-colors ${activeTab === 'craft' ? 'opacity-100' : 'opacity-40'}`}
                style={{ color: theme.PRIMARY }}
              >
                Ghép mảnh
              </button>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl border" style={{ backgroundColor: `${theme.PRIMARY}1A`, borderColor: `${theme.PRIMARY}33` }}>
          <img src="https://cdn-icons-png.flaticon.com/512/2553/2553691.png" alt="Chocolate" className="w-5 h-5 object-contain" />
          <span className="font-black" style={{ color: theme.PRIMARY }}>{balance}</span>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto flex flex-col gap-10">
          {activeTab === 'buy' && (['food', 'gift', 'tool', 'fragment'] as const).map(category => {
            const categoryItems = SHOP_ITEMS.filter(i => i.category === category);
            if (categoryItems.length === 0) return null;

            const title = category === 'food' ? 'Thực phẩm' : (category === 'gift' ? 'Quà tặng' : (category === 'tool' ? 'Công cụ' : 'Mảnh ghép'));

            return (
              <div key={category}>
                <h3 className="text-sm font-black uppercase tracking-widest mb-6" style={{ color: theme.PRIMARY }}>{title}</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {categoryItems.map((item) => {
                    let rarityColor = theme.BORDER;
                    let rarityLabel = '';
                    if (item.rarity === 'rare') { rarityColor = '#3B82F6'; rarityLabel = 'Hiếm'; }
                    else if (item.rarity === 'epic') { rarityColor = '#A855F7'; rarityLabel = 'Sử thi'; }
                    else if (item.rarity === 'legendary') { rarityColor = '#F59E0B'; rarityLabel = 'Truyền thuyết'; }

                    return (
                      <div key={item.id} className="p-4 rounded-3xl border-2 transition-all hover:shadow-lg flex flex-col items-center text-center group relative overflow-hidden" style={{ backgroundColor: theme.CARD_BG, borderColor: rarityColor }}>
                        {item.rarity && item.rarity !== 'common' && (
                          <div className="absolute top-0 right-0 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-white rounded-bl-lg z-10" style={{ backgroundColor: rarityColor }}>
                            {rarityLabel}
                          </div>
                        )}
                        <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-3 group-hover:scale-110 transition-transform relative z-10" style={{ backgroundColor: `${theme.PRIMARY}1A` }}>
                          {item.icon}
                        </div>
                        <h3 className="font-black text-sm mb-1 relative z-10" style={{ color: theme.TEXT }}>{item.name}</h3>
                        <p className="text-[10px] mb-3 h-8 overflow-hidden opacity-70 relative z-10" style={{ color: theme.TEXT }}>{item.description}</p>
                        <button 
                          onClick={() => handleBuyClick(item)}
                          disabled={balance < item.price}
                          className="w-full py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all relative z-10 flex items-center justify-center gap-1"
                          style={{ 
                            backgroundColor: balance >= item.price ? theme.PRIMARY : theme.SURFACE,
                            color: balance >= item.price ? '#FFFFFF' : theme.TEXT_MUTED,
                            border: `1px solid ${balance >= item.price ? theme.PRIMARY : theme.BORDER}`
                          }}
                        >
                          {item.price} <img src="https://cdn-icons-png.flaticon.com/512/2553/2553691.png" alt="Chocolate" className="w-3 h-3 object-contain" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {activeTab === 'craft' && (
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest mb-6" style={{ color: theme.PRIMARY }}>Xưởng ghép mảnh</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SHOP_ITEMS.filter(i => i.category === 'fragment').map((frag) => {
                  // Find the target item name (e.g., "Mảnh Nhẫn Kim Cương Đen" -> "Nhẫn Kim Cương Đen")
                  const targetName = frag.name.replace('Mảnh ', '');
                  const targetItem = SHOP_ITEMS.find(i => i.name === targetName);
                  if (!targetItem) return null;

                  const ownedCount = safeInventory.filter(item => item === frag.name).length;
                  const requiredCount = 10;
                  const canCraft = ownedCount >= requiredCount;

                  let rarityColor = theme.BORDER;
                  let rarityLabel = '';
                  if (targetItem.rarity === 'rare') { rarityColor = '#3B82F6'; rarityLabel = 'Hiếm'; }
                  else if (targetItem.rarity === 'epic') { rarityColor = '#A855F7'; rarityLabel = 'Sử thi'; }
                  else if (targetItem.rarity === 'legendary') { rarityColor = '#F59E0B'; rarityLabel = 'Truyền thuyết'; }

                  return (
                    <div key={`craft_${frag.id}`} className="p-4 rounded-3xl border-2 transition-all flex flex-col items-center text-center relative overflow-hidden" style={{ backgroundColor: theme.CARD_BG, borderColor: rarityColor }}>
                      {targetItem.rarity && targetItem.rarity !== 'common' && (
                        <div className="absolute top-0 right-0 px-2 py-1 text-[8px] font-black uppercase tracking-wider text-white rounded-bl-lg z-10" style={{ backgroundColor: rarityColor }}>
                          {rarityLabel}
                        </div>
                      )}
                      <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-3 relative z-10" style={{ backgroundColor: `${theme.PRIMARY}1A` }}>
                        {targetItem.icon}
                      </div>
                      <h3 className="font-black text-sm mb-1 relative z-10" style={{ color: theme.TEXT }}>{targetItem.name}</h3>
                      <p className="text-[10px] mb-3 opacity-70 relative z-10" style={{ color: theme.TEXT }}>Tiến độ: {ownedCount}/{requiredCount} mảnh</p>
                      
                      <div className="w-full bg-black/10 rounded-full h-2 mb-4 overflow-hidden">
                        <div className="h-full transition-all duration-500" style={{ width: `${Math.min(100, (ownedCount / requiredCount) * 100)}%`, backgroundColor: rarityColor }}></div>
                      </div>

                      <button 
                        onClick={() => {
                          if (canCraft) {
                            onCraft(targetItem.name, Array(requiredCount).fill(frag.name));
                          }
                        }}
                        disabled={!canCraft}
                        className="w-full py-2 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all relative z-10"
                        style={{ 
                          backgroundColor: canCraft ? rarityColor : theme.SURFACE,
                          color: canCraft ? '#FFFFFF' : theme.TEXT_MUTED,
                          border: `1px solid ${canCraft ? rarityColor : theme.BORDER}`
                        }}
                      >
                        {canCraft ? 'Ghép ngay' : 'Chưa đủ mảnh'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmModal 
        isOpen={!!pendingItem}
        onClose={() => setPendingItem(null)}
        onConfirm={confirmPurchase}
        title="Xác nhận mua hàng?"
        message={`Bạn có chắc chắn muốn mua "${pendingItem?.name}" với giá ${pendingItem?.price} Chocolate không?`}
        confirmLabel="Mua ngay"
        type="success"
        theme={theme}
      />
    </div>
  );
};

export default Shop;
