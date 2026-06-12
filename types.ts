
import React from 'react';

export enum MessageType {
  TEXT = "text",
  IMAGE = "image",
  EMOJI = "emoji",
  SYSTEM = "system",
  GIFT = "gift",
  STICKER = "sticker"
}

export enum CardTier {
  STANDARD = "STANDARD",
  GOLD = "GOLD",
  PLATINUM = "PLATINUM",
  DIAMOND = "DIAMOND",
  BLACK = "BLACK"
}

export type StoryPartType = 'narration' | 'dialogue' | 'dialogue_user';

export interface StoryPart {
  type: StoryPartType;
  content: string;
}

export interface Message {
  id: string;
  sender: 'user' | string; // character_id
  role: 'user' | 'bot';    // added for easier mapping
  type: MessageType;
  content: string;
  timestamp: number;
  metadata?: Record<string, any>;
  versions?: string[]; // For regeneration support
  currentVersionIndex?: number;
}

export interface ChatSession {
  id: string;
  characterId: string;
  type: 'chat' | 'story'; 
  title: string;
  createdAt: number;
  lastUpdatedAt: number;
  pinned: boolean;
  messages: Message[];
  suggestions?: string[]; 
  metadata?: Record<string, any>;
}

export interface PhoneNote {
  id: string;
  title: string;
  content: string;
  time: string;
}

export interface PhoneIntention {
  id: string;
  title: string;
  content: string;
  time: string; // Thời gian hoặc điều kiện dự kiến để thực hiện
}

export interface Transaction {
  id: string;
  name: string;
  amount: string;
  type: 'plus' | 'minus';
  time: string;
}

export interface TravelHistory {
  location: string;
  time: string;
  status: 'arrived' | 'current';
}

export interface PhonePrivateMessage {
  threadId: string;
  sender: string;
  content: string;
  time: string;
  avatar?: string;
  isMe?: boolean;
}

export interface MusicItem {
  id: string;
  title: string;
  artist: string;
  cover: string;
  duration: string;
  playedAt: string;
}

export interface PhoneData {
  bank_balance: string;
  card_tier: CardTier;
  search_history: string[];
  private_messages: PhonePrivateMessage[];
  notes: PhoneNote[];
  diary: PhoneNote[];
  intentions?: PhoneIntention[];
  transactions: Transaction[];
  travel_history: TravelHistory[];
  music_history: MusicItem[];
  last_updated?: number; // Time of last AI refresh
}

export interface RomanceStats {
  passion: number;
  loyalty: number;
  communication: number;
  jealousy: number;
  patience: number;
  economy: number;
}

export interface Relationship {
  name: string;
  role: string;
  avatar?: string;
  description?: string;
}

export interface UserProfile {
  id: string;
  display_name: string;
  avatar: string;
  pronouns: string;
  bio: string;
  personality: string;
  background: string;
  goals: string;
  hobbies: string;
  role: string;
  strengths: string;
  weaknesses: string;
  secrets: string;
  relationships_note: string;
  balance: number;
  appearance?: string;
  age?: number | string;
  dislikes?: string;
}

export interface Secret {
  level: number;
  content: string;
}

export interface LokipediaItem {
  title: string;
  content: string;
  image: string;
  funny_note?: string;
  tags?: string[];
}

export interface LokipediaCategory {
  category: string;
  icon: React.ReactNode;
  items: LokipediaItem[];
}

export interface PhoneUIState {
  lastApp: string | null;
  lastThreadId: string | null;
}

export interface Theme {
  BACKGROUND: string;
  SURFACE: string;
  PRIMARY: string;
  ACCENT: string;
  TEXT: string;
  TEXT_MUTED: string;
  BORDER: string;
  CARD_BG: string;
}

export interface CharacterProfile {
  id: string;
  visibility?: 'public' | 'unlisted' | 'private';
  name: string;
  full_name: string;
  title?: string;
  avatar: string;
  status_message: string;
  quote: string;
  short_description: string;
  personality_traits: string;
  behavioral_guidelines: string;
  scenario_prompt: string;
  example_dialogues: string;
  first_story_message: string;
  first_chat_message: string; 
  story_greeting: string;
  story_plot: string;
  birthday: string;
  age: number;
  gender: string;
  height: string;
  weight: string;
  zodiac: string;
  mbti: string;
  orientation: string;
  occupation: string;
  pronouns: string;
  nationality: string;
  relationship_status: string; 
  affection: number; 
  vibration?: number; 
  background: string;
  followers?: number;
  messages?: number;
  education: {
    school: string;
    major: string;
    achievements: string[];
  };
  relationships: Relationship[];
  likes: { food: string[]; hobbies: string[] };
  dislikes: { food: string[]; habits: string[] };
  secrets: Secret[];
  fun_facts: string[];
  romance_stats: RomanceStats;
  reputation: number;
  tags: string[];
  inventory: string[];
  story_flags: Record<string, boolean>;
  chat_settings: {
    multi_message: boolean;
    min_burst: number;
    max_burst: number;
    emoji_freq: number;
    typing_speed_ms: number;
  };
  busy_messages?: string[];
  display_settings: {
    show_level: boolean;
    show_affection: boolean;
    show_balance: boolean;
    show_desc: boolean;
    show_age?: boolean;
    show_height?: boolean;
    show_gender?: boolean;
    show_occupation?: boolean;
    show_zodiac?: boolean;
    show_mbti?: boolean;
    show_reputation?: boolean;
  };
  chat_history: Message[]; 
  phone_data: PhoneData;
  phone_ui_state?: PhoneUIState; // Persistence for Phone navigation
}
