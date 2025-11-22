
import { Category } from './types';
import { Flag, BookOpen, Home, Globe, MessageCircle, Atom, Calculator, HelpCircle, Scroll, Trophy, Car, Activity, Cat, Tv, Palette, Apple, Landmark, Map, Zap, PenTool, Gamepad2, TrendingUp, Building2, MapPin, Utensils, Coffee, Hourglass } from 'lucide-react';

export const CATEGORY_ICONS: Record<Category, any> = {
  [Category.FLAGS]: Flag,
  [Category.GENERAL]: Globe,
  [Category.QURAN]: BookOpen,
  [Category.COMPLETE_QURAN]: Scroll,
  [Category.HADITH]: Scroll,
  [Category.HOUSE]: Home,
  [Category.CIVILIZATION]: Globe, 
  [Category.RIDDLES]: HelpCircle,
  [Category.DIALECTS]: MessageCircle,
  [Category.SCIENCE]: Atom,
  [Category.MATH]: Calculator,
  [Category.FOOTBALL]: Trophy,
  [Category.CARS]: Car,
  
  // New
  [Category.VIDEO_GAMES]: Gamepad2,
  [Category.FALCONS_ESPORTS]: Zap,
  [Category.TRENDS]: TrendingUp,
  [Category.CAPITALS]: Building2,
  [Category.MAPS]: MapPin,
  
  // Saudi Specials
  [Category.SAUDI_RESTAURANTS]: Utensils,
  [Category.SAUDI_SWEETS_COFFEE]: Coffee,
  [Category.OLD_GOOD_TIMES]: Hourglass,

  // Kids
  [Category.ANIMALS]: Cat,
  [Category.CARTOONS]: Tv,
  [Category.COLORS_SHAPES]: Palette,
  [Category.FRUITS_VEG]: Apple,

  // Students
  [Category.HISTORY]: Landmark,
  [Category.GEOGRAPHY]: Map,
  [Category.PHYSICS]: Zap,
  [Category.ARABIC]: PenTool,
};

export const TEAM_AVATARS = [
  '🦁', '🦅', '🐺', '🦂', '🐎', '🦈', '🐉', '🐪'
];

export const INITIAL_TEAMS_STATE = {
  A: { id: 'A', name: 'Team A', avatar: '🦁', members: [], totalScore: 0 },
  B: { id: 'B', name: 'Team B', avatar: '🦅', members: [], totalScore: 0 },
};

// High quality fallback images specific to each category
// Using reliable Unsplash IDs
export const CATEGORY_FALLBACKS: Record<Category, string> = {
  // Classic
  [Category.FLAGS]: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=800&q=80', 
  [Category.GENERAL]: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&q=80', 
  [Category.QURAN]: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=800&q=80', 
  [Category.COMPLETE_QURAN]: 'https://images.unsplash.com/photo-1585036156171-384164a8c675?w=800&q=80',
  [Category.HADITH]: 'https://images.unsplash.com/photo-1519817650390-b72a25d42c08?w=800&q=80', 
  [Category.HOUSE]: 'https://images.unsplash.com/photo-1484154218962-a1c00207099b?w=800&q=80', 
  [Category.CIVILIZATION]: 'https://images.unsplash.com/photo-1564399580075-5dfe19c205f3?w=800&q=80', 
  [Category.RIDDLES]: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800&q=80', 
  [Category.DIALECTS]: 'https://images.unsplash.com/photo-1555447405-4d726f687271?w=800&q=80', 
  [Category.SCIENCE]: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80', 
  [Category.MATH]: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=80', 
  [Category.FOOTBALL]: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80', 
  [Category.CARS]: 'https://images.unsplash.com/photo-1503376763036-066120622c74?w=800&q=80',
  
  // New & Saudi
  [Category.VIDEO_GAMES]: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&q=80',
  [Category.FALCONS_ESPORTS]: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&q=80',
  [Category.TRENDS]: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80',
  [Category.CAPITALS]: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&q=80',
  [Category.MAPS]: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80',
  [Category.SAUDI_RESTAURANTS]: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
  [Category.SAUDI_SWEETS_COFFEE]: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800&q=80', // Dallah/Coffee vibe
  [Category.OLD_GOOD_TIMES]: 'https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?w=800&q=80', // Retro TV/Vibe

  // Kids
  [Category.ANIMALS]: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=800&q=80',
  [Category.CARTOONS]: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=800&q=80',
  [Category.COLORS_SHAPES]: 'https://images.unsplash.com/photo-1500462918059-b1a0cb512f1d?w=800&q=80',
  [Category.FRUITS_VEG]: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=800&q=80',

  // Student
  [Category.HISTORY]: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=800&q=80',
  [Category.GEOGRAPHY]: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=800&q=80',
  [Category.PHYSICS]: 'https://images.unsplash.com/photo-1636466497217-26a8cbeaf0aa?w=800&q=80',
  [Category.ARABIC]: 'https://images.unsplash.com/photo-1523293836414-90ec834c1740?w=800&q=80',
};

export const getQuestionImageUrl = (imageUrl?: string): string => {
  if (imageUrl && (imageUrl.startsWith('http') || imageUrl.startsWith('data:'))) {
    return imageUrl;
  }
  return '';
};

// --- Category Lists per Mode ---

export const KIDS_CATEGORIES = [
  Category.QURAN,
  Category.ANIMALS,
  Category.CARTOONS,
  Category.COLORS_SHAPES,
  Category.FRUITS_VEG,
  Category.GENERAL,
  Category.FOOTBALL,
  Category.CARS,
];

export const STUDENT_CATEGORIES = [
  Category.QURAN,
  Category.COMPLETE_QURAN,
  Category.HISTORY,
  Category.GEOGRAPHY,
  Category.CAPITALS,
  Category.MAPS,
  Category.PHYSICS,
  Category.SCIENCE,
  Category.MATH,
  Category.ARABIC,
  Category.FLAGS,
  Category.GENERAL,
  Category.CIVILIZATION,
];

export const CLASSIC_CATEGORIES = [
  Category.FLAGS,
  Category.GENERAL,
  Category.QURAN,
  Category.COMPLETE_QURAN,
  Category.HADITH,
  Category.HOUSE,
  Category.CIVILIZATION,
  Category.RIDDLES,
  Category.DIALECTS,
  Category.SCIENCE,
  Category.MATH,
  Category.FOOTBALL,
  Category.CARS,
  Category.VIDEO_GAMES,
  Category.FALCONS_ESPORTS,
  Category.TRENDS,
  Category.CAPITALS,
  Category.MAPS,
  Category.SAUDI_RESTAURANTS,
  Category.SAUDI_SWEETS_COFFEE,
  Category.OLD_GOOD_TIMES,
];
