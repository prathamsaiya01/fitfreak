import type { Challenge, LeaderboardUser, Reward, Badge, WeeklyData } from '@/types';

export const mockChallenges: Challenge[] = [
  {
    id: 'c1',
    title: 'Walk 5,000 Steps',
    description: 'Hit your daily step goal and keep the streak alive.',
    icon: 'Footprints',
    target: 5000,
    unit: 'steps',
    progress: 3842,
    rewardXp: 150,
    rewardCoins: 50,
    completed: false,
    category: 'steps',
  },
  {
    id: 'c2',
    title: 'Drink 2L Water',
    description: 'Stay hydrated throughout the day for better recovery.',
    icon: 'Droplets',
    target: 2000,
    unit: 'ml',
    progress: 1400,
    rewardXp: 80,
    rewardCoins: 30,
    completed: false,
    category: 'water',
  },
  {
    id: 'c3',
    title: 'Run 3 km',
    description: 'Push your pace and log a 3-kilometer run.',
    icon: 'Activity',
    target: 3,
    unit: 'km',
    progress: 1.8,
    rewardXp: 200,
    rewardCoins: 75,
    completed: false,
    category: 'running',
  },
  {
    id: 'c4',
    title: '30 Squats',
    description: 'Build lower-body strength with 30 squats.',
    icon: 'Dumbbell',
    target: 30,
    unit: 'reps',
    progress: 18,
    rewardXp: 120,
    rewardCoins: 40,
    completed: false,
    category: 'workout',
  },
  {
    id: 'c5',
    title: 'Burn 400 Calories',
    description: 'Get moving and torch 400 calories today.',
    icon: 'Flame',
    target: 400,
    unit: 'kcal',
    progress: 400,
    rewardXp: 180,
    rewardCoins: 60,
    completed: true,
    category: 'workout',
  },
  {
    id: 'c6',
    title: 'Eat 5 Portions of Fruit & Veg',
    description: 'Fuel your body with colorful nutrients today.',
    icon: 'Apple',
    target: 5,
    unit: 'portions',
    progress: 3,
    rewardXp: 100,
    rewardCoins: 35,
    completed: false,
    category: 'nutrition',
  },
];

export const mockLeaderboard: LeaderboardUser[] = [
  { id: 'u1', username: 'AlexRunner', avatar: '🦅', level: 42, steps: 18420, xp: 24800, coins: 5400, badges: ['🏆', '🔥', '⚡'], rank: 1 },
  { id: 'u2', username: 'ZoeFit', avatar: '🦋', level: 39, steps: 16980, xp: 22100, coins: 4900, badges: ['🏆', '🔥', '💧'], rank: 2 },
  { id: 'u3', username: 'MaxPower', avatar: '🦁', level: 37, steps: 15640, xp: 20300, coins: 4600, badges: ['🏆', '💪', '⚡'], rank: 3 },
  { id: 'u4', username: 'SwiftSam', avatar: '🐆', level: 34, steps: 14210, xp: 18500, coins: 4100, badges: ['🔥', '⚡', '🏃'], rank: 4 },
  { id: 'u5', username: 'LunaLift', avatar: '🦄', level: 31, steps: 13180, xp: 16900, coins: 3800, badges: ['💪', '💧', '🏃'], rank: 5 },
  { id: 'u6', username: 'DashDan', avatar: '🐬', level: 28, steps: 12050, xp: 15200, coins: 3400, badges: ['🔥', '🏃'], rank: 6 },
  { id: 'u7', username: 'NinaNova', avatar: '🌟', level: 26, steps: 11340, xp: 14100, coins: 3100, badges: ['💧', '⚡'], rank: 7 },
  { id: 'u8', username: 'PacePia', avatar: '🦊', level: 24, steps: 10580, xp: 12800, coins: 2800, badges: ['🏃', '🔥'], rank: 8 },
  { id: 'u9', username: 'IronIvy', avatar: '🌸', level: 22, steps: 9870, xp: 11600, coins: 2600, badges: ['💪', '💧'], rank: 9 },
  { id: 'u10', username: 'BoltBen', avatar: '⚡', level: 20, steps: 9240, xp: 10400, coins: 2300, badges: ['⚡', '🏃'], rank: 10 },
];

export const mockRewards: Reward[] = [
  { id: 'r1', title: 'Amazon Gift Card', description: '$10 Amazon gift card to spend on fitness gear.', icon: 'Gift', cost: 2000, category: 'giftcard', rarity: 'rare' },
  { id: 'r2', title: 'Nike 20% Off Coupon', description: 'Exclusive discount on Nike running shoes.', icon: 'Ticket', cost: 800, category: 'coupon', rarity: 'common' },
  { id: 'r3', title: 'FitFreak Premium', description: '1 month of premium membership with advanced analytics.', icon: 'Crown', cost: 3500, category: 'membership', rarity: 'epic' },
  { id: 'r4', title: 'MyProtein Discount', description: '25% off protein powder and supplements.', icon: 'Percent', cost: 1200, category: 'discount', rarity: 'rare' },
  { id: 'r5', title: 'Spotify Premium', description: '3 months of ad-free music for your workouts.', icon: 'Music', cost: 2800, category: 'giftcard', rarity: 'epic' },
  { id: 'r6', title: 'Gym Pass Day', description: 'Free day pass to a partner gym near you.', icon: 'Dumbbell', cost: 600, category: 'coupon', rarity: 'common' },
  { id: 'r7', title: 'FitFreak Legend Skin', description: 'Exclusive legendary avatar skin and profile frame.', icon: 'Sparkles', cost: 6000, category: 'membership', rarity: 'legendary' },
  { id: 'r8', title: 'HealthyMeal Coupon', description: 'Buy-one-get-one free on healthy meal plans.', icon: 'Salad', cost: 1500, category: 'coupon', rarity: 'rare' },
];

export const mockBadges: Badge[] = [
  { id: 'b1', name: 'First Steps', description: 'Walked your first 1,000 steps.', icon: 'Footprints', unlocked: true, color: '#32FF7E' },
  { id: 'b2', name: 'Fire Starter', description: 'Maintained a 3-day streak.', icon: 'Flame', unlocked: true, color: '#FF6B35' },
  { id: 'b3', name: 'Hydration Hero', description: 'Drank 2L water for 7 days.', icon: 'Droplets', unlocked: true, color: '#3B82F6' },
  { id: 'b4', name: 'Century Club', description: 'Reached level 10.', icon: 'Trophy', unlocked: true, color: '#FFD700' },
  { id: 'b5', name: 'Marathon Mind', description: 'Ran a total of 42 km.', icon: 'Activity', unlocked: false, color: '#A855F7' },
  { id: 'b6', name: 'Iron Will', description: 'Completed 100 workouts.', icon: 'Dumbbell', unlocked: false, color: '#EC4899' },
  { id: 'b7', name: 'Early Bird', description: 'Worked out before 7 AM for 5 days.', icon: 'Sunrise', unlocked: true, color: '#FBBF24' },
  { id: 'b8', name: 'Legend', description: 'Reached level 50.', icon: 'Crown', unlocked: false, color: '#FFD700' },
];

export const mockWeeklyData: WeeklyData[] = [
  { day: 'Mon', steps: 8200, calories: 320, distance: 6.2, xp: 120 },
  { day: 'Tue', steps: 11500, calories: 450, distance: 8.1, xp: 200 },
  { day: 'Wed', steps: 7400, calories: 280, distance: 5.5, xp: 90 },
  { day: 'Thu', steps: 13200, calories: 510, distance: 9.8, xp: 240 },
  { day: 'Fri', steps: 9800, calories: 380, distance: 7.3, xp: 150 },
  { day: 'Sat', steps: 15600, calories: 620, distance: 11.2, xp: 300 },
  { day: 'Sun', steps: 3842, calories: 142, distance: 2.9, xp: 45 },
];

export const dailyQuotes = [
  'The body achieves what the mind believes.',
  'Push harder than yesterday if you want a different tomorrow.',
  'Your only limit is the one you set yourself.',
  'Sweat is just fat crying.',
  'Take care of your body. It’s the only place you have to live.',
  'The pain you feel today will be the strength you feel tomorrow.',
  'Don’t stop when you’re tired. Stop when you’re done.',
];

export const spinWheelRewards = [
  { label: '50 Coins', value: 50, type: 'coins', color: '#32FF7E' },
  { label: '100 XP', value: 100, type: 'xp', color: '#3B82F6' },
  { label: '200 Coins', value: 200, type: 'coins', color: '#A855F7' },
  { label: 'Try Again', value: 0, type: 'none', color: '#6B7280' },
  { label: '150 XP', value: 150, type: 'xp', color: '#EC4899' },
  { label: '500 Coins', value: 500, type: 'coins', color: '#FFD700' },
  { label: '300 XP', value: 300, type: 'xp', color: '#06B6D4' },
  { label: '1000 Coins', value: 1000, type: 'coins', color: '#F97316' },
];

export function xpForLevel(level: number): number {
  return level * 100;
}

export function getLevelFromXp(xp: number): number {
  return Math.floor(xp / 100) + 1;
}
