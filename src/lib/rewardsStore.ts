const STORAGE_KEY = 'fitfreak-unlocked-rewards';

export interface UnlockedReward {
  id: string;
  title: string;
  description: string;
  claimed: boolean;
  unlockedAt: string;
}

export function getUnlockedRewards(): UnlockedReward[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UnlockedReward[];
  } catch {
    return [];
  }
}

export function saveUnlockedRewards(rewards: UnlockedReward[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(rewards));
}

export function unlockReward(reward: Omit<UnlockedReward, 'claimed' | 'unlockedAt'>) {
  const existing = getUnlockedRewards();
  if (existing.some((entry) => entry.id === reward.id)) return existing;

  const next = [
    {
      ...reward,
      claimed: false,
      unlockedAt: new Date().toISOString(),
    },
    ...existing,
  ];

  saveUnlockedRewards(next);
  return next;
}

export function claimUnlockedReward(id: string) {
  const next = getUnlockedRewards().map((reward) =>
    reward.id === id ? { ...reward, claimed: true } : reward
  );
  saveUnlockedRewards(next);
  return next;
}
