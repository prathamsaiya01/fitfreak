import { Link } from 'react-router-dom';
import { Zap, Github, Twitter, Instagram, Mail, Heart } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-xl bg-neon-gradient flex items-center justify-center">
                <Zap className="w-5 h-5 text-black" fill="black" />
              </div>
              <span className="text-xl font-bold">
                Fit<span className="neon-text-green">Freak</span>
              </span>
            </Link>
            <p className="text-white/60 text-sm max-w-sm leading-relaxed">
              The gamified fitness platform that turns your daily movement into XP, rewards, and friendly competition. Level up your fitness journey.
            </p>
            <div className="flex items-center gap-3 mt-6">
              {[
                { icon: <Github className="w-5 h-5" />, label: 'GitHub' },
                { icon: <Twitter className="w-5 h-5" />, label: 'Twitter' },
                { icon: <Instagram className="w-5 h-5" />, label: 'Instagram' },
                { icon: <Mail className="w-5 h-5" />, label: 'Email' },
              ].map((s, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label={s.label}
                  className="w-10 h-10 rounded-xl glass flex items-center justify-center text-white/60 hover:text-neon-green hover:scale-110 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/80">Platform</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/challenges" className="text-white/60 hover:text-neon-green transition-colors">Challenges</Link></li>
              <li><Link to="/leaderboard" className="text-white/60 hover:text-neon-green transition-colors">Leaderboard</Link></li>
              <li><Link to="/rewards" className="text-white/60 hover:text-neon-green transition-colors">Rewards</Link></li>
              <li><Link to="/bmi" className="text-white/60 hover:text-neon-green transition-colors">BMI Calculator</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-white/80">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about" className="text-white/60 hover:text-neon-green transition-colors">About</Link></li>
              <li><a href="#" className="text-white/60 hover:text-neon-green transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="text-white/60 hover:text-neon-green transition-colors">Terms of Service</a></li>
              <li><a href="#" className="text-white/60 hover:text-neon-green transition-colors">Contact</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">© 2026 FitFreak. All rights reserved.</p>
          <p className="text-white/40 text-sm flex items-center gap-1.5">
            Made with <Heart className="w-4 h-4 text-neon-pink" fill="currentColor" /> for fitness enthusiasts
          </p>
        </div>
      </div>
    </footer>
  );
}
