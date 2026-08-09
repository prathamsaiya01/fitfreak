import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, HeartPulse, Activity, TimerReset, CalendarRange } from 'lucide-react';
import { PageWrapper } from '@/components/ui/PageWrapper';

type GoalKey =
  | 'diabetes'
  | 'blood-pressure'
  | 'weight-management'
  | 'general-fitness'
  | 'low-activity'
  | 'heart-health'
  | 'stamina';

const goalOptions: Record<GoalKey, {
  label: string;
  range: string;
  daily: number;
  weekly: number;
  monthly: number;
  note: string;
}> = {
  diabetes: {
    label: 'Diabetes',
    range: '6,000–8,000 steps/day',
    daily: 6500,
    weekly: 45500,
    monthly: 195000,
    note: 'Start conservatively and coordinate with your clinician, especially if medications or blood sugar swings affect activity tolerance.',
  },
  'blood-pressure': {
    label: 'High Blood Pressure',
    range: '5,000–7,500 steps/day',
    daily: 6000,
    weekly: 42000,
    monthly: 180000,
    note: 'Aim for steady moderate walking and watch symptoms such as dizziness, chest discomfort, or unusual shortness of breath.',
  },
  'weight-management': {
    label: 'Weight Management',
    range: '7,000–10,000 steps/day',
    daily: 8000,
    weekly: 56000,
    monthly: 240000,
    note: 'Pair walking with nutrition and recovery habits for a more sustainable plan.',
  },
  'general-fitness': {
    label: 'General Fitness',
    range: '6,000–9,000 steps/day',
    daily: 7500,
    weekly: 52500,
    monthly: 225000,
    note: 'A balanced walking target is a good foundation before layering in higher-intensity training.',
  },
  'low-activity': {
    label: 'Low Activity',
    range: '4,000–6,000 steps/day',
    daily: 4500,
    weekly: 31500,
    monthly: 135000,
    note: 'Consistency matters more than intensity. Build up gradually so the plan feels realistic.',
  },
  'heart-health': {
    label: 'Heart Health',
    range: '5,500–8,000 steps/day',
    daily: 6500,
    weekly: 45500,
    monthly: 195000,
    note: 'Stay in a comfortable effort zone unless a healthcare professional has cleared you for more.',
  },
  stamina: {
    label: 'Improving Stamina',
    range: '7,500–10,500 steps/day',
    daily: 8500,
    weekly: 59500,
    monthly: 255000,
    note: 'Use walking duration and pace progression together rather than pushing distance too fast.',
  },
};

export function AiCoachPage() {
  const [selectedGoal, setSelectedGoal] = useState<GoalKey>('general-fitness');
  const [dailyGoal, setDailyGoal] = useState(goalOptions['general-fitness'].daily);
  const [walkingDuration, setWalkingDuration] = useState(35);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Moderate' | 'Progressive'>('Moderate');

  const activeGoal = goalOptions[selectedGoal];

  useEffect(() => {
    setDailyGoal(activeGoal.daily);
  }, [activeGoal.daily]);

  const weeklyGoal = dailyGoal * 7;
  const monthlyGoal = dailyGoal * 30;

  return (
    <PageWrapper
      title="FitFreak AI"
      subtitle="What health goal or health condition would you like help planning around?"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1.1fr_0.9fr] gap-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 sm:p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-neon-green/15 flex items-center justify-center">
              <Brain className="w-6 h-6 text-neon-green" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Health Goal Planner</h2>
              <p className="text-sm text-white/60">General wellness guidance only — not a diagnosis or medical prescription.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(Object.keys(goalOptions) as GoalKey[]).map((key) => (
              <button
                key={key}
                onClick={() => setSelectedGoal(key)}
                className={`text-left rounded-2xl border p-4 transition-all ${
                  selectedGoal === key
                    ? 'bg-white/10 border-white/20'
                    : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.06]'
                }`}
              >
                <div className="font-semibold">{goalOptions[key].label}</div>
                <div className="text-sm text-white/55 mt-1">{goalOptions[key].range}</div>
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-5">
            <div className="rounded-3xl bg-white/[0.03] p-5">
              <div className="text-sm text-white/50 mb-2">Suggested starting goal</div>
              <div className="text-2xl font-bold">{activeGoal.range}</div>
              <p className="text-sm text-white/65 mt-3 leading-relaxed">{activeGoal.note}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block">
                <span className="text-sm text-white/60 mb-2 block">Daily step goal</span>
                <input
                  type="number"
                  min={2000}
                  max={30000}
                  step={250}
                  value={dailyGoal}
                  onChange={(event) => setDailyGoal(Number(event.target.value))}
                  className="w-full rounded-xl glass px-4 py-3 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm text-white/60 mb-2 block">Walking duration</span>
                <input
                  type="number"
                  min={10}
                  max={180}
                  step={5}
                  value={walkingDuration}
                  onChange={(event) => setWalkingDuration(Number(event.target.value))}
                  className="w-full rounded-xl glass px-4 py-3 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm text-white/60 mb-2 block">Difficulty</span>
                <select
                  value={difficulty}
                  onChange={(event) => setDifficulty(event.target.value as 'Easy' | 'Moderate' | 'Progressive')}
                  className="w-full rounded-xl glass px-4 py-3 text-sm bg-transparent"
                >
                  <option value="Easy">Easy</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Progressive">Progressive</option>
                </select>
              </label>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-6 sm:p-8"
        >
          <h2 className="text-xl font-semibold mb-5">Plan Snapshot</h2>
          <div className="space-y-4">
            {[
              { icon: Activity, label: 'Daily Goal', value: `${dailyGoal.toLocaleString()} steps` },
              { icon: CalendarRange, label: 'Weekly Goal', value: `${weeklyGoal.toLocaleString()} steps` },
              { icon: HeartPulse, label: 'Monthly Goal', value: `${monthlyGoal.toLocaleString()} steps` },
              { icon: TimerReset, label: 'Walking Duration', value: `${walkingDuration} minutes/day` },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl bg-white/[0.03] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-neon-green" />
                  </div>
                  <div>
                    <div className="text-sm text-white/55">{item.label}</div>
                    <div className="font-semibold">{item.value}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-3xl bg-white/[0.03] p-5">
            <div className="text-sm text-white/50 mb-2">Safety note</div>
            <p className="text-sm text-white/70 leading-relaxed">
              FitFreak AI offers general wellness guidance. Targets vary by age, fitness level, medications, symptoms, and clinician advice.
              If you have a medical condition or worsening symptoms, consult a healthcare professional before changing your activity plan.
            </p>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
