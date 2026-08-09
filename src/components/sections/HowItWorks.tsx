import { motion } from 'framer-motion';
import { UserPlus, Activity, Trophy } from 'lucide-react';

const steps = [
  { icon: UserPlus, title: 'Create Your Account', desc: 'Sign up in seconds and set up your fitness profile with personalized goals.', color: '#32FF7E' },
  { icon: Activity, title: 'Track Your Activity', desc: 'Log steps, runs, workouts, and water intake. Every move earns you XP and coins.', color: '#3B82F6' },
  { icon: Trophy, title: 'Compete & Earn', desc: 'Climb the leaderboard, complete challenges, and redeem rewards for real prizes.', color: '#A855F7' },
];

export function HowItWorks() {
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
          <span className="text-sm font-semibold text-neon-blue uppercase tracking-wider">How It Works</span>
          <h2 className="text-4xl sm:text-5xl font-bold mt-3">Three Steps to Greatness</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative"
            >
              <div className="glass-card p-8 h-full">
                <div className="flex items-center gap-4 mb-5">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg"
                    style={{ background: `${step.color}20`, color: step.color }}
                  >
                    {i + 1}
                  </div>
                  <step.icon className="w-6 h-6" style={{ color: step.color }} />
                </div>
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-white/60 text-sm leading-relaxed">{step.desc}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-0.5 bg-gradient-to-r from-white/20 to-transparent" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
