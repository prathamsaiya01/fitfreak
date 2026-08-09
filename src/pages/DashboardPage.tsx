import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Footprints, Flame, MapPin, Zap, TrendingUp, Award, Droplets,
  Crown, Target, ChevronRight,
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { CircularProgress } from '@/components/ui/CircularProgress';
import { mockWeeklyData, mockBadges, dailyQuotes, getLevelFromXp, xpForLevel } from '@/data/mockData';
import { fireSmallConfetti } from '@/lib/confetti';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler,
);

export function DashboardPage() {
  const { profile, user } = useAuth();
  const { toast } = useToast();
  const [todaySteps, setTodaySteps] = useState(0);
  const [todayCalories, setTodayCalories] = useState(0);
  const [todayDistance, setTodayDistance] = useState(0);
  const [todayXp, setTodayXp] = useState(0);
  const [todayWater, setTodayWater] = useState(0);
  const [todayGlasses, setTodayGlasses] = useState(0);
  const [waterHistory, setWaterHistory] = useState<string[]>([]);
  const [reminderScheduled, setReminderScheduled] = useState(false);
  const [reminderMinutes, setReminderMinutes] = useState(60);
  const [quote] = useState(() => dailyQuotes[Math.floor(Math.random() * dailyQuotes.length)]);
  const [streak, setStreak] = useState(0);

  const level = profile?.level ?? getLevelFromXp(todayXp + 2400);
  const xp = profile?.xp ?? 0;
  const coins = profile?.coins ?? 0;
  const xpToNext = xpForLevel(level);
  const xpProgress = xp % xpToNext;

  const stepGoal = 10000;
  const calorieGoal = 500;
  const distanceGoal = 5;
  const xpGoal = xpToNext;

  const storageKey = 'fitfreak-water-data';
  const todayKey = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return;

    try {
      const data = JSON.parse(raw) as {
        date: string;
        totalMl: number;
        glasses: number;
        history: string[];
      };
      if (data.date !== todayKey) return;
      setTodayWater(data.totalMl);
      setTodayGlasses(data.glasses);
      setWaterHistory(data.history ?? []);
    } catch {
      localStorage.removeItem(storageKey);
    }
  }, [todayKey]);

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ date: todayKey, totalMl: todayWater, glasses: todayGlasses, history: waterHistory }),
    );
  }, [todayWater, todayGlasses, waterHistory, todayKey]);

  useEffect(() => {
    if (!reminderScheduled) return;
    const interval = window.setInterval(() => {
      toast(`Time for a glass of water! Next reminder in ${reminderMinutes} minutes.`, 'info');
    }, reminderMinutes * 60 * 1000);

    return () => window.clearInterval(interval);
  }, [reminderScheduled, reminderMinutes, toast]);

  const logWater = (ml: number, glasses = 0) => {
    setTodayWater((w) => w + ml);
    setTodayGlasses((g) => g + glasses);
    setWaterHistory((history) => [
      `${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}: +${ml}ml`,
      ...history,
    ].slice(0, 7));
    fireSmallConfetti();
    toast(`Logged ${ml}ml water. Great job!`, 'success');
  };

  const addWater = () => {
    if (todayWater >= 2000) {
      toast('You’ve hit your water goal. Great job!', 'success');
      return;
    }
    logWater(200, 1);
  };

  const addGlass = () => {
    if (todayWater >= 2000) {
      toast('You’ve hit your water goal. Great job!', 'success');
      return;
    }
    logWater(250, 1);
  };

  const toggleReminder = () => {
    setReminderScheduled((value) => !value);
    toast(
      !reminderScheduled
        ? `Water reminder enabled every ${reminderMinutes} minutes.`
        : 'Water reminder disabled.',
      'info',
    );
  };

  const chartData = {
    labels: mockWeeklyData.map((d) => d.day),
    datasets: [
      {
        label: 'Steps',
        data: mockWeeklyData.map((d) => d.steps),
        backgroundColor: (ctx: { chart: { ctx: CanvasRenderingContext2D } }) => {
          const gradient = ctx.chart.ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(50, 255, 126, 0.6)');
          gradient.addColorStop(1, 'rgba(50, 255, 126, 0.05)');
          return gradient;
        },
        borderColor: '#32FF7E',
        borderWidth: 2,
        borderRadius: 8,
        borderSkew: true,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(10, 10, 15, 0.9)',
        borderColor: 'rgba(50, 255, 126, 0.3)',
        borderWidth: 1,
        padding: 12,
        titleColor: '#32FF7E',
        bodyColor: '#fff',
        callbacks: {
          label: (ctx: { parsed: { y: number | null } }) => `${(ctx.parsed.y ?? 0).toLocaleString()} steps`,
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.5)' } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.5)' } },
    },
  };

  const statCards = [
    { icon: Footprints, label: "Today's Steps", value: todaySteps, suffix: '', color: '#32FF7E', link: '/challenges' },
    { icon: Flame, label: 'Calories Burned', value: todayCalories, suffix: ' kcal', color: '#FF6B35', link: '/challenges' },
    { icon: MapPin, label: 'Distance Walked', value: todayDistance, suffix: ' km', color: '#3B82F6', decimals: 1, link: '/challenges' },
    { icon: Zap, label: 'XP Earned', value: todayXp, suffix: '', color: '#A855F7', link: '/leaderboard' },
  ];

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Welcome header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-white/50 text-sm">Welcome back,</p>
              <h1 className="text-3xl sm:text-4xl font-bold">
                {profile?.username ?? user?.email?.split('@')[0] ?? 'FitFreak'} 👋
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-400" />
                <span className="font-semibold">Level {level}</span>
              </div>
              <div className="glass px-4 py-2 rounded-2xl flex items-center gap-2">
                <Award className="w-5 h-5 text-neon-green" />
                <AnimatedCounter value={coins} suffix=" coins" className="font-semibold" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Daily quote */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="glass-card p-5 mb-8 flex items-center gap-4"
        >
          <div className="w-10 h-10 rounded-xl bg-neon-green/20 flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-5 h-5 text-neon-green" />
          </div>
          <p className="text-sm text-white/80 italic">"{quote}"</p>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Link to={stat.link} className="block glass-card p-5 group hover:border-white/20 transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${stat.color}20` }}
                  >
                    <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                  </div>
                  <ChevronRight className="w-4 h-4 text-white/30 group-hover:translate-x-1 transition-transform" />
                </div>
                <div className="text-2xl sm:text-3xl font-bold">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
                </div>
                <p className="text-xs text-white/50 mt-1">{stat.label}</p>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Circular progress + water tracker */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="glass-card p-8 lg:col-span-2"
          >
            <h2 className="text-xl font-semibold mb-6">Today's Progress</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 justify-items-center">
              <CircularProgress
                value={todaySteps}
                max={stepGoal}
                color="#32FF7E"
                label={`${Math.round((todaySteps / stepGoal) * 100)}%`}
                sublabel="Steps"
                icon={<Footprints className="w-5 h-5 text-neon-green" />}
              />
              <CircularProgress
                value={todayCalories}
                max={calorieGoal}
                color="#FF6B35"
                label={`${Math.round((todayCalories / calorieGoal) * 100)}%`}
                sublabel="Calories"
                icon={<Flame className="w-5 h-5 text-orange-400" />}
              />
              <CircularProgress
                value={todayDistance}
                max={distanceGoal}
                color="#3B82F6"
                label={`${Math.round((todayDistance / distanceGoal) * 100)}%`}
                sublabel="Distance"
                icon={<MapPin className="w-5 h-5 text-neon-blue" />}
              />
              <CircularProgress
                value={xpProgress}
                max={xpGoal}
                color="#A855F7"
                label={`${Math.round((xpProgress / xpGoal) * 100)}%`}
                sublabel="XP"
                icon={<Zap className="w-5 h-5 text-neon-purple" />}
              />
            </div>
          </motion.div>

          {/* Water tracker */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="glass-card p-8 flex flex-col items-center justify-center"
          >
            <h2 className="text-xl font-semibold mb-4">Water Intake</h2>
            <CircularProgress
              value={todayWater}
              max={2000}
              size={160}
              color="#06B6D4"
              label={`${(todayWater / 1000).toFixed(1)}L`}
              sublabel="of 2L goal"
              icon={<Droplets className="w-6 h-6 text-cyan-400" />}
            />
            <div className="mt-6 grid grid-cols-2 gap-3 w-full">
              <button
                onClick={addWater}
                className="btn-neon text-sm"
              >
                + 200ml
              </button>
              <button
                onClick={addGlass}
                className="btn-outline text-sm"
              >
                + 1 glass
              </button>
            </div>

            <div className="mt-6 w-full text-left">
              <p className="text-sm text-white/50 mb-2">Glasses today: <span className="text-white font-semibold">{todayGlasses}</span></p>
              <div className="text-sm text-white/50 mb-3">History</div>
              <div className="space-y-2 text-xs text-white/70">
                {waterHistory.length > 0 ? (
                  waterHistory.map((entry, index) => (
                    <div key={index} className="glass p-3 rounded-xl">
                      {entry}
                    </div>
                  ))
                ) : (
                  <div className="glass p-3 rounded-xl text-white/50">No water logged yet.</div>
                )}
              </div>
            </div>

            <div className="mt-6 w-full">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-white/50">Reminders</span>
                <button
                  onClick={toggleReminder}
                  className={`px-3 py-2 rounded-full text-xs font-semibold ${reminderScheduled ? 'bg-cyan-500/10 text-cyan-200' : 'bg-white/10 text-white/70'}`}
                >
                  {reminderScheduled ? 'On' : 'Off'}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={reminderMinutes}
                  onChange={(e) => setReminderMinutes(Number(e.target.value))}
                  className="w-24 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white"
                />
                <span className="text-sm text-white/50">minutes</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Weekly chart + streak */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="glass-card p-6 lg:col-span-2"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Weekly Activity</h2>
              <span className="text-sm text-white/50">Steps per day</span>
            </div>
            <div style={{ height: '280px' }}>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="glass-card p-6 flex flex-col"
          >
            <div className="flex items-center gap-2 mb-4">
              <Flame className="w-5 h-5 text-orange-400" />
              <h2 className="text-xl font-semibold">Streak</h2>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="text-6xl font-extrabold text-orange-400 mb-2"
                style={{ textShadow: '0 0 30px rgba(255, 107, 53, 0.5)' }}
              >
                {streak}
              </motion.div>
              <p className="text-white/60 text-sm">days in a row</p>
              <div className="flex gap-1.5 mt-4">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs ${
                      i < streak ? 'bg-orange-400/20 text-orange-400' : 'bg-white/5 text-white/30'
                    }`}
                  >
                    {i < streak ? '🔥' : ''}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="glass-card p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold">Achievements</h2>
            <Link to="/leaderboard" className="text-sm text-neon-green hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
            {mockBadges.map((badge) => (
              <div
                key={badge.id}
                className={`flex flex-col items-center text-center p-3 rounded-2xl transition-all ${
                  badge.unlocked ? 'bg-white/5 hover:bg-white/10' : 'opacity-30 grayscale'
                }`}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-2"
                  style={{ background: `${badge.color}20` }}
                >
                  <Award className="w-6 h-6" style={{ color: badge.color }} />
                </div>
                <span className="text-xs font-medium">{badge.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
