import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Footprints, Flame, Trophy, Heart, Activity, Droplets, ArrowRight, Sparkles } from 'lucide-react';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';

const floatingIcons = [
  { Icon: Footprints, x: '8%', y: '18%', delay: 0, duration: 6, color: 'text-neon-green' },
  { Icon: Flame, x: '85%', y: '15%', delay: 0.5, duration: 7, color: 'text-orange-400' },
  { Icon: Trophy, x: '78%', y: '65%', delay: 1, duration: 8, color: 'text-yellow-400' },
  { Icon: Heart, x: '15%', y: '70%', delay: 1.5, duration: 6.5, color: 'text-neon-pink' },
  { Icon: Activity, x: '50%', y: '12%', delay: 0.8, duration: 7.5, color: 'text-neon-blue' },
  { Icon: Droplets, x: '92%', y: '45%', delay: 1.2, duration: 6, color: 'text-cyan-400' },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Glowing background circles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-neon-green/20 rounded-full blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-neon-blue/20 rounded-full blur-[120px] animate-pulse-glow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-80 h-80 bg-neon-purple/20 rounded-full blur-[100px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
      </div>

      {/* Floating fitness icons */}
      {floatingIcons.map(({ Icon, x, y, delay, duration, color }, i) => (
        <motion.div
          key={i}
          className={`absolute opacity-20 ${color}`}
          style={{ left: x, top: y }}
          initial={{ opacity: 0 }}
          animate={{ y: [0, -25, 0], opacity: [0.15, 0.3, 0.15] }}
          transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Icon className="w-12 h-12 md:w-16 md:h-16" strokeWidth={1.5} />
        </motion.div>
      ))}

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
        >
          <Sparkles className="w-4 h-4 text-neon-green" />
          <span className="text-sm text-white/80">Gamified Fitness Reimagined</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-extrabold tracking-tight text-balance mb-6"
        >
          Level Up Your{' '}
          <span className="relative inline-block">
            <span className="neon-text-green">Fitness.</span>
            <motion.span
              className="absolute -inset-2 bg-neon-green/20 blur-2xl rounded-full"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg sm:text-xl text-white/60 mb-10 max-w-2xl mx-auto text-balance"
        >
          Walk. Run. Compete. Earn Rewards. Stay Healthy.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link to="/login" className="btn-neon group w-full sm:w-auto">
            Start Your Journey
            <ArrowRight className="inline ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link to="/map" className="btn-outline w-full sm:w-auto">
            Try Live Map
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="grid grid-cols-3 gap-4 sm:gap-8 max-w-2xl mx-auto mt-16"
        >
          {[
            { label: 'Active Users', value: 12500, suffix: '+' },
            { label: 'Steps Tracked', value: 8400000, suffix: '' },
            { label: 'Rewards Claimed', value: 32000, suffix: '+' },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-2xl sm:text-3xl md:text-4xl font-bold neon-text-green">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-xs sm:text-sm text-white/50 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2"
      >
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2"
        >
          <div className="w-1 h-2 bg-neon-green rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}
