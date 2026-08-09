import { motion } from 'framer-motion';
import { Zap, Target, Users, Award, TrendingUp, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';

const stats = [
  { label: 'Active Users', value: 12500, suffix: '+', icon: Users, color: '#32FF7E' },
  { label: 'Steps Tracked', value: 8400000, suffix: '', icon: TrendingUp, color: '#3B82F6' },
  { label: 'Rewards Claimed', value: 32000, suffix: '+', icon: Award, color: '#A855F7' },
  { label: 'Daily Challenges', value: 50, suffix: '+', icon: Target, color: '#FFD700' },
];

const values = [
  { icon: Heart, title: 'Health First', desc: 'Every feature is designed to help you build sustainable, healthy habits that last a lifetime.', color: '#EC4899' },
  { icon: Zap, title: 'Gamified Fun', desc: 'We turn fitness into a game. Earn XP, level up, and unlock rewards for staying active.', color: '#32FF7E' },
  { icon: Users, title: 'Community Driven', desc: 'Compete with friends, climb leaderboards, and celebrate milestones together.', color: '#3B82F6' },
];

export function AboutPage() {
  return (
    <PageWrapper title="About FitFreak" subtitle="We're on a mission to make fitness fun, rewarding, and accessible to everyone.">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16 max-w-4xl mx-auto">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 text-center"
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
              style={{ background: `${stat.color}20` }}
            >
              <stat.icon className="w-6 h-6" style={{ color: stat.color }} />
            </div>
            <div className="text-2xl sm:text-3xl font-bold">
              <AnimatedCounter value={stat.value} suffix={stat.suffix} />
            </div>
            <div className="text-xs text-white/50 mt-1">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Mission */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-8 sm:p-12 mb-16 max-w-4xl mx-auto text-center"
      >
        <h2 className="text-2xl sm:text-3xl font-bold mb-4">Our Mission</h2>
        <p className="text-white/70 leading-relaxed text-balance">
          FitFreak was born from a simple idea: fitness should feel like a game, not a chore. We combine the addictive
          mechanics of gamification — XP, levels, streaks, and rewards — with real health tracking to keep you
          motivated every single day. Whether you're walking to the store or running a marathon, every step counts
          toward your next level up.
        </p>
      </motion.div>

      {/* Values */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 max-w-5xl mx-auto">
        {values.map((value, i) => (
          <motion.div
            key={value.title}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 + i * 0.1 }}
            className="glass-card p-7"
          >
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5"
              style={{ background: `${value.color}20`, boxShadow: `0 0 20px ${value.color}30` }}
            >
              <value.icon className="w-7 h-7" style={{ color: value.color }} />
            </div>
            <h3 className="text-lg font-semibold mb-2">{value.title}</h3>
            <p className="text-sm text-white/60 leading-relaxed">{value.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="text-center"
      >
        <Link to="/login" className="btn-neon group">
          Join the Movement
          <ArrowRight className="inline ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </motion.div>
    </PageWrapper>
  );
}
