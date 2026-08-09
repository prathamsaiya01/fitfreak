import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play } from 'lucide-react';

export function CtaBanner() {
  return (
    <section className="relative py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="relative overflow-hidden rounded-[2.5rem] p-12 sm:p-16 text-center"
        >
          <div className="absolute inset-0 bg-neon-gradient opacity-20" />
          <div className="absolute inset-0 glass-card" />
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-balance">
              Ready to Become a <span className="neon-text-green">FitFreak?</span>
            </h2>
            <p className="text-white/70 max-w-xl mx-auto mb-8 text-balance">
              Join thousands of fitness enthusiasts turning every step into progress. Your journey to a healthier, gamified life starts now.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/login" className="btn-neon group">
                Get Started Free
                <ArrowRight className="inline ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/about" className="btn-outline">
                <Play className="inline mr-2 w-4 h-4" />
                Learn More
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
