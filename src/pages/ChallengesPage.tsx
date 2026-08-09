import { useState } from 'react';
import { motion } from 'framer-motion';
import * as Icons from 'lucide-react';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { useToast } from '@/components/ui/Toast';
import { useAuth } from '@/context/AuthContext';
import { mockChallenges } from '@/data/mockData';
import { fireSmallConfetti } from '@/lib/confetti';
import type { Challenge } from '@/types';

const categoryColors: Record<string, string> = {
  steps: '#32FF7E',
  water: '#06B6D4',
  workout: '#FF6B35',
  running: '#A855F7',
  nutrition: '#EC4899',
};

export function ChallengesPage() {
  const { toast } = useToast();
  const { profile } = useAuth();
  const [challenges, setChallenges] = useState<Challenge[]>(mockChallenges);

  const handleComplete = (id: string) => {
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id === id && !c.completed) {
          fireSmallConfetti();
          toast(`Challenge complete! +${c.rewardXp} XP, +${c.rewardCoins} coins`, 'reward');
          return { ...c, completed: true, progress: c.target };
        }
        return c;
      })
    );
  };

  const completed = challenges.filter((c) => c.completed).length;
  const totalXp = challenges.filter((c) => c.completed).reduce((sum, c) => sum + c.rewardXp, 0);

  return (
    <PageWrapper title="Daily Challenges" subtitle="Complete missions to earn XP and coins. New challenges refresh every day.">
      {/* Summary bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto"
      >
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-neon-green">{completed}</div>
          <div className="text-xs text-white/50">Completed</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-neon-blue">{challenges.length}</div>
          <div className="text-xs text-white/50">Total</div>
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-bold text-neon-purple">{totalXp}</div>
          <div className="text-xs text-white/50">XP Earned</div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {challenges.map((challenge, i) => {
          const Icon = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[challenge.icon] ?? Icons.Target;
          const color = categoryColors[challenge.category];
          const pct = Math.min((challenge.progress / challenge.target) * 100, 100);

          return (
            <motion.div
              key={challenge.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={`glass-card p-6 ${challenge.completed ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-4 mb-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ background: `${color}20`, boxShadow: `0 0 20px ${color}30` }}
                >
                  <Icon className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{challenge.title}</h3>
                  <p className="text-sm text-white/60">{challenge.description}</p>
                </div>
                {challenge.completed && (
                  <div className="px-3 py-1 rounded-full bg-neon-green/20 text-neon-green text-xs font-bold">
                    DONE
                  </div>
                )}
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/70">
                    {challenge.progress.toLocaleString()} / {challenge.target.toLocaleString()} {challenge.unit}
                  </span>
                  <span className="font-semibold" style={{ color }}>{Math.round(pct)}%</span>
                </div>
                <div className="h-3 rounded-full bg-white/5 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${color}, ${color}80)`, boxShadow: `0 0 10px ${color}80` }}
                  />
                </div>
              </div>

              {/* Rewards + button */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-sm">
                    <Icons.Zap className="w-4 h-4 text-neon-purple" />
                    <span className="text-white/80">+{challenge.rewardXp} XP</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Icons.Award className="w-4 h-4 text-yellow-400" />
                    <span className="text-white/80">+{challenge.rewardCoins} coins</span>
                  </div>
                </div>
                <button
                  onClick={() => handleComplete(challenge.id)}
                  disabled={challenge.completed}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                    challenge.completed
                      ? 'bg-white/5 text-white/40 cursor-not-allowed'
                      : 'btn-neon'
                  }`}
                >
                  {challenge.completed ? 'Completed' : 'Complete'}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </PageWrapper>
  );
}
