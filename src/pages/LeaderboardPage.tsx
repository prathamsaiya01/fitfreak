import { motion } from 'framer-motion';
import { Crown, Award, Footprints, Zap } from 'lucide-react';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { mockLeaderboard } from '@/data/mockData';

const podiumColors = ['#FFD700', '#C0C0C0', '#CD7F32'];
const podiumHeights = ['h-32', 'h-24', 'h-20'];

export function LeaderboardPage() {
  const top3 = mockLeaderboard.slice(0, 3);
  const rest = mockLeaderboard.slice(3);

  return (
    <PageWrapper title="Leaderboard" subtitle="The fittest FitFreaks this week. Climb the ranks and claim your spot.">
      {/* Podium */}
      <div className="flex items-end justify-center gap-3 sm:gap-6 mb-12 max-w-3xl mx-auto">
        {[1, 0, 2].map((idx) => {
          const user = top3[idx];
          const place = idx + 1;
          return (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              className="flex flex-col items-center"
              style={{ width: '30%' }}
            >
              {/* Avatar */}
              <div className="relative mb-3">
                {place === 1 && (
                  <Crown className="absolute -top-7 left-1/2 -translate-x-1/2 w-7 h-7 text-yellow-400" fill="currentColor" />
                )}
                <div
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center text-3xl sm:text-4xl"
                  style={{
                    background: `linear-gradient(135deg, ${podiumColors[idx]}40, ${podiumColors[idx]}10)`,
                    border: `2px solid ${podiumColors[idx]}60`,
                    boxShadow: `0 0 25px ${podiumColors[idx]}40`,
                  }}
                >
                  {user.avatar}
                </div>
              </div>
              <p className="font-semibold text-sm sm:text-base">{user.username}</p>
              <p className="text-xs text-white/50 mb-3">Lv {user.level}</p>
              {/* Podium block */}
              <div
                className={`w-full ${podiumHeights[idx]} rounded-t-2xl flex flex-col items-center justify-center pt-2`}
                style={{
                  background: `linear-gradient(180deg, ${podiumColors[idx]}30, ${podiumColors[idx]}05)`,
                  border: `1px solid ${podiumColors[idx]}40`,
                  borderBottom: 'none',
                }}
              >
                <span className="text-3xl sm:text-4xl font-extrabold" style={{ color: podiumColors[idx] }}>
                  {place}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Rest of leaderboard */}
      <div className="max-w-3xl mx-auto space-y-3">
        {rest.map((user, i) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="glass-card p-4 flex items-center gap-4 hover:bg-white/[0.06] transition-colors"
          >
            <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center font-bold text-white/60 flex-shrink-0">
              {user.rank}
            </div>
            <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center text-2xl flex-shrink-0">
              {user.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{user.username}</p>
              <div className="flex items-center gap-3 text-xs text-white/50 mt-0.5">
                <span className="px-2 py-0.5 rounded-full bg-neon-green/15 text-neon-green font-bold">Lv {user.level}</span>
                <span>{user.badges.join(' ')}</span>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-6">
              <div className="text-right">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-neon-green">
                  <Footprints className="w-4 h-4" />
                  <AnimatedCounter value={user.steps} />
                </div>
                <div className="text-xs text-white/40">steps</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-neon-purple">
                  <Zap className="w-4 h-4" />
                  <AnimatedCounter value={user.xp} />
                </div>
                <div className="text-xs text-white/40">XP</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-yellow-400">
                  <Award className="w-4 h-4" />
                  <AnimatedCounter value={user.coins} />
                </div>
                <div className="text-xs text-white/40">coins</div>
              </div>
            </div>
            {/* Mobile stats */}
            <div className="sm:hidden text-right">
              <div className="text-sm font-semibold text-neon-green">
                <AnimatedCounter value={user.steps} />
              </div>
              <div className="text-xs text-white/40">steps</div>
            </div>
          </motion.div>
        ))}
      </div>
    </PageWrapper>
  );
}
