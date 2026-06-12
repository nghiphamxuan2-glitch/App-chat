import { useState, useEffect } from 'react';

export interface PetData {
  id: string;
  name: string;
  type: string;
  image: string;
  hunger: number;
  happiness: number;
  health: number;
  hygiene: number;
  isSick?: boolean;
  trait?: string;
  lastUpdated: number;
}

export const usePetData = (characterId: string) => {
  const key = `aetheria_pets_${characterId}`;
  
  const [pets, setPets] = useState<PetData[]>(() => {
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const traits = ['cáu kỉnh', 'nhõng nhẽo', 'lười biếng', 'tăng động', 'ngoan ngoãn'];
          return parsed.map(p => ({
            ...p,
            trait: p.trait || traits[Math.floor(Math.random() * traits.length)]
          }));
        }
      } catch (e) {
        return [];
      }
    }
    return []; // Default is empty, no pets initially
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(pets));
  }, [pets, key]);

  const updatePet = (petId: string, updates: Partial<PetData>) => {
    setPets(prev => prev.map(p => p.id === petId ? { ...p, ...updates, lastUpdated: Date.now() } : p));
  };

  const addPet = (pet: PetData) => {
    setPets(prev => [...prev, pet]);
  };

  const removePet = (petId: string) => {
    setPets(prev => prev.filter(p => p.id !== petId));
  };

  return { pets, updatePet, addPet, removePet };
};
