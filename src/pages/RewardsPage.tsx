import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { mockRewards, spinWheelRewards } from '@/data/mockData';
import { fireConfetti } from '@/lib/confetti';
import { claimUnlockedReward, getUnlockedRewards } from '@/lib/rewardsStore';
import type { Reward } from '@/types';

const rarityColors: Record<string, { border: string; glow: string; label: string }> = {
  common: { border: '#6B7280', glow: 'rgba(107, 114, 128, 0.3)', label: 'Common' },
  rare: { border: '#3B82F6', glow: 'rgba(59, 130, 246, 0.3)', label: 'Rare' },
  epic: { border: '#A855F7', glow: 'rgba(168, 85, 247, 0.3)', label: 'Epic' },
  legendary: { border: '#FFD700', glow: 'rgba(255, 215, 0, 0.3)', label: 'Legendary' },
};

export function RewardsPage() {
  const { toast } = useToast();
  const { profile, updateProfile } = useAuth();
  const [coinBalance, setCoinBalance] = useState(profile?.coins ?? 1850);
  const coins = coinBalance;
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [unlockedRewards, setUnlockedRewards] = useState(() => getUnlockedRewards());

  useEffect(() => {
    if (profile) setCoinBalance(profile.coins);
  }, [profile]);

  const handleRedeem = async (reward: Reward) => {
    if (coins < reward.cost) {
      toast('Not enough coins. Complete more challenges!', 'error');
      return;
    }
    const remainingCoins = coins - reward.cost;
    setCoinBalance(remainingCoins);
    if (profile) {
      const { error } = await updateProfile({ coins: remainingCoins });
      if (error) {
        setCoinBalance(coins);
        toast(`Could not redeem ${reward.title}: ${error}`, 'error');
        return;
      }
    }
    fireConfetti();
    toast(`Redeemed: ${reward.title}!`, 'reward');
  };

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    const segmentAngle = 360 / spinWheelRewards.length;
    const winningIndex = Math.floor(Math.random() * spinWheelRewards.length);
    // conic-gradient begins at 3 o'clock, while the pointer is at 12 o'clock.
    // Add full turns to the existing rotation so every result lands under the pointer.
    const winningCenter = winningIndex * segmentAngle + segmentAngle / 2;
    const pointerAngle = 270;
    const rotationOffset = (pointerAngle - winningCenter + 360) % 360;
    setRotation((current) => current + 360 * 5 + ((rotationOffset - (current % 360) + 360) % 360));

    setTimeout(() => {
      const reward = spinWheelRewards[winningIndex];
      setSpinning(false);
      if (reward.type === 'none') {
        toast('No luck this time. Spin again tomorrow!', 'info');
      } else {
        if (reward.type === 'coins') {
          const updatedCoins = coins + reward.value;
          setCoinBalance(updatedCoins);
          if (profile) {
            void updateProfile({ coins: updatedCoins }).then(({ error }) => {
              if (error) {
                setCoinBalance(coins);
                toast(`Could not add your prize: ${error}`, 'error');
              }
            });
          }
        } else if (profile) {
          void updateProfile({ xp: profile.xp + reward.value });
        }
        fireConfetti();
        toast(`You won ${reward.label}!`, 'reward');
      }
    }, 4500);
  };

  const handleClaimUnlocked = (id: string) => {
    claimUnlockedReward(id);
    setUnlockedRewards(getUnlockedRewards());
    fireConfetti();
    toast('Virtual reward claimed!', 'reward');
  };

  return (
    <PageWrapper title="Rewards Store" subtitle="Redeem your hard-earned coins for real-world rewards and exclusive perks.">
      {/* Coin balance + Spin wheel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 flex flex-col items-center justify-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-yellow-400/20 flex items-center justify-center mb-3">
            <Icons.Coins className="w-8 h-8 text-yellow-400" />
          </div>
          <div className="text-4xl font-extrabold text-yellow-400">{coins.toLocaleString()}</div>
          <p className="text-white/50 text-sm mt-1">Your coin balance</p>
        </motion.div>

        {/* Spin wheel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 flex flex-col items-center justify-center lg:col-span-2"
        >
          <h3 className="text-lg font-semibold mb-4">Daily Spin Wheel</h3>
          <div className="relative w-48 h-48 sm:w-56 sm:h-56">
            {/* Pointer */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-neon-green" />
            <motion.div
              animate={{ rotate: rotation }}
              transition={{ duration: 4.5, ease: [0.2, 0.8, 0.2, 1] }}
              className="w-full h-full rounded-full relative overflow-hidden"
              style={{
                background: `conic-gradient(${spinWheelRewards.map((r, i) => {
                  const angle = 360 / spinWheelRewards.length;
                  return `${r.color} ${i * angle}deg ${(i + 1) * angle}deg`;
                }).join(', ')})`,
              }}
            >
              {spinWheelRewards.map((reward, i) => {
                const angle = (360 / spinWheelRewards.length) * i + (360 / spinWheelRewards.length) / 2;
                return (
                  <div
                    key={i}
                    className="absolute top-1/2 left-1/2 text-xs font-bold text-white"
                    style={{
                      transform: `rotate(${angle}deg) translateY(-72px) rotate(${-angle}deg) translateX(-50%)`,
                      transformOrigin: '0 0',
                      textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                    }}
                  >
                    {reward.label}
                  </div>
                );
              })}
            </motion.div>
          </div>
          <button
            onClick={spin}
            disabled={spinning}
            className="btn-neon mt-5 disabled:opacity-50"
          >
            {spinning ? 'Spinning...' : 'Spin to Win'}
          </button>
        </motion.div>
      </div>

      {unlockedRewards.length > 0 && (
        <div className="mb-10">
          <h2 className="text-xl font-semibold mb-4">Reward Unlocked</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {unlockedRewards.map((reward) => (
              <motion.div key={reward.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
                <div className="w-14 h-14 rounded-2xl bg-neon-green/15 flex items-center justify-center mb-4">
                  <Icons.Gift className="w-7 h-7 text-neon-green" />
                </div>
                <div className="text-xs font-bold text-neon-green mb-2">REWARD UNLOCKED</div>
                <h3 className="font-semibold mb-1">{reward.title}</h3>
                <p className="text-sm text-white/60 mb-4">{reward.description}</p>
                <button
                  onClick={() => handleClaimUnlocked(reward.id)}
                  disabled={reward.claimed}
                  className={`w-full px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    reward.claimed ? 'bg-white/5 text-white/40 cursor-not-allowed' : 'btn-neon'
                  }`}
                >
                  {reward.claimed ? 'Claimed' : 'Claim Reward'}
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Reward cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {mockRewards.map((reward, i) => {
          const Icon = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[reward.icon] ?? Icons.Gift;
          const rarity = rarityColors[reward.rarity];
          const affordable = coins >= reward.cost;

          return (
            <motion.div
              key={reward.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              whileHover={{ y: -8 }}
              className="glass-card p-6 flex flex-col"
              style={{ borderColor: `${rarity.border}40` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center"
                  style={{ background: `${rarity.border}20`, boxShadow: `0 0 20px ${rarity.glow}`, color: rarity.border }}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
                  style={{ background: `${rarity.border}20`, color: rarity.border }}
                >
                  {rarity.label}
                </span>
              </div>
              <h3 className="font-semibold mb-1">{reward.title}</h3>
              <p className="text-sm text-white/60 mb-4 flex-1">{reward.description}</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-sm font-bold text-yellow-400">
                  <Icons.Coins className="w-4 h-4" />
                  {reward.cost.toLocaleString()}
                </div>
                <button
                  onClick={() => handleRedeem(reward)}
                  disabled={!affordable}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                    affordable ? 'btn-neon' : 'bg-white/5 text-white/40 cursor-not-allowed'
                  }`}
                >
                  {affordable ? 'Redeem' : 'Locked'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </PageWrapper>
  );
}
