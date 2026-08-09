import { motion } from 'framer-motion';
import { Footprints, Trophy, Flame, Target, Heart, Map } from 'lucide-react';

const features = [
  { icon: Footprints, title: 'Step Counter', desc: 'Automatically tracks daily steps with real-time sync.', color: '#32FF7E' },
  { icon: Trophy, title: 'Daily Challenges', desc: 'Complete missions to earn XP and climb the ranks.', color: '#FFD700' },
  { icon: Flame, title: 'Streak System', desc: 'Build daily consistency and unlock streak bonuses.', color: '#FF6B35' },
  { icon: Map, title: 'Territory Conquest', desc: 'Walk to capture territory on a live GPS map — Paper.io style.', color: '#3B82F6' },
  { icon: Target, title: 'Fitness Goals', desc: 'Set personalized goals tailored to your lifestyle.', color: '#A855F7' },
  { icon: Heart, title: 'Health Monitoring', desc: 'Track calories, BMI, and water intake in one place.', color: '#EC4899' },
];

export function Features() {
  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-semibold text-neon-green uppercase tracking-wider">Features</span>
          <h2 className="text-4xl sm:text-5xl font-bold mt-3 mb-4">Everything You Need to Win</h2>
          <p className="text-white/60 max-w-2xl mx-auto">
            Powerful tools wrapped in a beautiful, game-like experience that keeps you coming back every day.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className="glass-card p-7 group cursor-default"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                style={{ background: `${feature.color}20`, boxShadow: `0 0 20px ${feature.color}30` }}
              >
                <feature.icon className="w-7 h-7" style={{ color: feature.color }} />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
