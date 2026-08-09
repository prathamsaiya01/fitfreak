export interface UserProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  level: number;
  xp: number;
  coins: number;
  total_steps: number;
  total_calories: number;
  total_distance: number;
  streak: number;
  height: number | null;
  weight: number | null;
  created_at: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  unit: string;
  progress: number;
  rewardXp: number;
  rewardCoins: number;
  completed: boolean;
  category: 'steps' | 'water' | 'workout' | 'running' | 'nutrition';
}

export interface LeaderboardUser {
  id: string;
  username: string;
  avatar: string;
  level: number;
  steps: number;
  xp: number;
  coins: number;
  badges: string[];
  rank: number;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  icon: string;
  cost: number;
  category: 'giftcard' | 'coupon' | 'membership' | 'discount';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  color: string;
}

export interface WeeklyData {
  day: string;
  steps: number;
  calories: number;
  distance: number;
  xp: number;
}
