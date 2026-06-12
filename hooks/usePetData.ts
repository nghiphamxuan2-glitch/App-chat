import { useState, useEffect } from 'react';

export interface PetData {
  id: string;
  name: string;
  fullName?: string;
  title?: string;
  type?: string;
  image?: string;
  description?: string;
  hunger?: number;
  happiness?: number;
  health?: number;
  hygiene?: number;
  isSick?: boolean;
  trait?: string;
  lastUpdated?: number;
  [key: string]: any;
}

// Danh sách 3 nhân vật mẫu mặc định (Ai vào web cũng sẽ thấy ngay)
const DEFAULT_CHARACTERS: PetData[] = [
  {
    id: "aetheria_default",
    name: "Aetheria",
    fullName: "Aetheria",
    title: "Nhân vật mặc định",
    image: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe", // Bạn có thể thay đổi link ảnh tùy ý nhen
    description: "Nhân vật hệ thống của ứng dụng Aetheria.",
    trait: "Thông minh, bí ẩn, nghiêm túc"
  },
  {
    id: "thanh_sang_default",
    name: "Sang",
    fullName: "Nguyễn Thanh Sang",
    title: "Nhân vật mẫu",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d", // Bạn có thể thay đổi link ảnh tùy ý nhen
    description: "Một nhân vật đầy cá tính và thú vị trong hệ thống.",
    trait: "Vui vẻ, hòa đồng, năng động"
  },
  {
    id: "diem_ly_default",
    name: "Ly",
    fullName: "Hồ Diễm Ly",
    title: "Thanh mai trúc mã",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb",
    description: "Thanh mai trúc mã đem lòng yêu thầm user nhiều năm, quyết chinh phục và ở bên mãi.",
    trait: "Thông minh, bá đạo thiên tài, kiêu ngạo, diễm lệ, ngây thơ, đáng yêu, yêu thầm, dịu dàng"
  }
];

export const usePetData = (characterId?: string) => {
  const key = 'aetheria_pets_';

  // Lấy dữ liệu từ localStorage, nếu trống thì tự động nạp cả 3 nhân vật mặc định
  const [pets, setPets] = useState<PetData[]>(() => {
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch (e) {
        console.error(e);
      }
    }
    return DEFAULT_CHARACTERS; // Nạp 3 nhân vật mẫu
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(pets));
  }, [pets]);

  const updatePet = (petId: string, updates: Partial<PetData>) => {
    setPets((prev) => prev.map((p) => (p.id === petId ? { ...p, ...updates, lastUpdated: Date.now() } : p)));
  };

  const addPet = (petData: PetData) => {
    setPets((prev) => [...prev, { ...petData, lastUpdated: Date.now() }]);
  };

  const removePet = (petId: string) => {
    setPets((prev) => prev.filter((p) => p.id !== petId));
  };

  return { pets, updatePet, addPet, removePet };
};
