import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Zap, Sun, Moon, LogOut, LayoutDashboard } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'Live Map', path: '/map' },
  { label: 'Challenges', path: '/challenges' },
  { label: 'Leaderboard', path: '/leaderboard' },
  { label: 'Rewards', path: '/rewards' },
  { label: 'FitFreak AI', path: '/ai' },
  { label: 'BMI Calculator', path: '/bmi' },
  { label: 'About', path: '/about' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { session, profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'glass shadow-glass' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-neon-gradient flex items-center justify-center shadow-neon-green group-hover:scale-110 transition-transform">
              <Zap className="w-5 h-5 text-black" fill="black" />
            </div>
            <span className="text-xl font-bold tracking-tight">
              Fit<span className="neon-text-green">Freak</span>
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                  location.pathname === link.path
                    ? 'text-neon-green bg-neon-green/10'
                    : 'text-white/70 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="w-9 h-9 rounded-full glass flex items-center justify-center hover:scale-110 transition-transform"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-neon-blue" />}
            </button>

            {session ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-2 rounded-full glass text-sm font-medium hover:bg-white/10 transition-all"
                >
                  <LayoutDashboard className="w-4 h-4 text-neon-green" />
                  <span className="text-white/80">Dashboard</span>
                  {profile && (
                    <span className="px-2 py-0.5 rounded-full bg-neon-green/20 text-neon-green text-xs font-bold">
                      Lv{profile.level}
                    </span>
                  )}
                </Link>
                <button
                  onClick={handleSignOut}
                  className="w-9 h-9 rounded-full glass flex items-center justify-center hover:bg-red-500/20 transition-colors"
                  aria-label="Sign out"
                >
                  <LogOut className="w-4 h-4 text-red-400" />
                </button>
              </div>
            ) : (
              <Link to="/login" className="hidden sm:block btn-neon text-sm">
                Login
              </Link>
            )}

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden w-9 h-9 rounded-full glass flex items-center justify-center"
              aria-label="Menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden glass border-t border-white/10"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    location.pathname === link.path
                      ? 'text-neon-green bg-neon-green/10'
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {session ? (
                <>
                  <Link to="/dashboard" className="px-4 py-3 rounded-xl text-sm font-medium text-neon-green bg-neon-green/10">
                    Dashboard
                  </Link>
                  <button onClick={handleSignOut} className="px-4 py-3 rounded-xl text-sm font-medium text-red-400 text-left hover:bg-red-500/10">
                    Sign Out
                  </button>
                </>
              ) : (
                <Link to="/login" className="px-4 py-3 rounded-xl text-sm font-bold text-center btn-neon mt-2">
                  Login
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
