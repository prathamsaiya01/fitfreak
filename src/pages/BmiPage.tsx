import { useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ruler, Weight, Calculator, Heart, Activity, Apple } from 'lucide-react';
import { PageWrapper } from '@/components/ui/PageWrapper';
import { useToast } from '@/components/ui/Toast';

interface BmiResult {
  score: number;
  category: string;
  color: string;
  suggestions: string[];
}

type HeightUnit = 'cm' | 'm' | 'in' | 'ft-in';
type WeightUnit = 'kg' | 'g' | 'lb' | 'st';

function toHeightCm(value: number, unit: HeightUnit, inches = 0): number {
  if (unit === 'm') return value * 100;
  if (unit === 'in') return value * 2.54;
  if (unit === 'ft-in') return (value * 12 + inches) * 2.54;
  return value;
}

function toWeightKg(value: number, unit: WeightUnit): number {
  if (unit === 'g') return value / 1000;
  if (unit === 'lb') return value * 0.45359237;
  if (unit === 'st') return value * 6.35029318;
  return value;
}

function calculateBmi(heightCm: number, weightKg: number): BmiResult {
  const h = heightCm / 100;
  const bmi = weightKg / (h * h);
  let category: string;
  let color: string;
  let suggestions: string[];

  if (bmi < 18.5) {
    category = 'Underweight';
    color = '#3B82F6';
    suggestions = [
      'Increase your calorie intake with nutrient-dense foods like nuts, avocados, and whole grains.',
      'Add strength training to build muscle mass.',
      'Eat 5-6 smaller meals throughout the day.',
      'Track your protein intake — aim for 1.5g per kg of body weight.',
    ];
  } else if (bmi < 25) {
    category = 'Healthy Weight';
    color = '#32FF7E';
    suggestions = [
      'Great work! Maintain your current activity level.',
      'Keep logging daily steps — aim for 10,000.',
      'Stay hydrated — drink at least 2L of water daily.',
      'Mix cardio with strength training for balanced fitness.',
    ];
  } else if (bmi < 30) {
    category = 'Overweight';
    color = '#FFD700';
    suggestions = [
      'Aim for 30 minutes of moderate exercise 5 days a week.',
      'Reduce processed foods and added sugars.',
      'Track your calorie intake — aim for a modest deficit.',
      'Increase daily steps gradually toward 10,000.',
    ];
  } else {
    category = 'Obese';
    color = '#FF6B35';
    suggestions = [
      'Consult a healthcare professional for a personalized plan.',
      'Start with low-impact activities like walking or swimming.',
      'Focus on whole foods — vegetables, lean protein, and whole grains.',
      'Set small, achievable weekly goals to build momentum.',
    ];
  }

  return { score: Math.round(bmi * 10) / 10, category, color, suggestions };
}

export function BmiPage() {
  const [height, setHeight] = useState('');
  const [heightInches, setHeightInches] = useState('');
  const [heightUnit, setHeightUnit] = useState<HeightUnit>('cm');
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  const [result, setResult] = useState<BmiResult | null>(null);
  const { toast } = useToast();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const primaryHeight = parseFloat(height);
    const secondaryHeight = parseFloat(heightInches) || 0;
    const primaryWeight = parseFloat(weight);
    const heightCm = toHeightCm(primaryHeight, heightUnit, secondaryHeight);
    const weightKg = toWeightKg(primaryWeight, weightUnit);

    if (!heightCm || !weightKg || heightCm < 50 || heightCm > 250 || weightKg < 20 || weightKg > 300) {
      toast('Please enter a realistic height and weight.', 'error');
      return;
    }
    setResult(calculateBmi(heightCm, weightKg));
    toast('BMI calculated successfully!', 'success');
  };

  return (
    <PageWrapper title="BMI Calculator" subtitle="Calculate your Body Mass Index and get personalized health suggestions.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
        {/* Input form */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-card p-8"
        >
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-neon-green" />
            Enter Your Details
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-sm text-white/70 mb-2 block">Height</label>
              <div className="grid grid-cols-[1fr_96px] gap-2">
                <div className="relative">
                  <Ruler className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="number"
                    placeholder={heightUnit === 'm' ? '1.70' : heightUnit === 'in' ? '66.9' : heightUnit === 'ft-in' ? '5' : '170'}
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-neon-green/50"
                    step={heightUnit === 'm' ? '0.01' : '0.1'}
                    required
                  />
                </div>
                <select
                  value={heightUnit}
                  onChange={(e) => setHeightUnit(e.target.value as HeightUnit)}
                  className="rounded-xl glass px-3 py-3.5 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-neon-green/50"
                >
                  <option value="cm">cm</option>
                  <option value="m">m</option>
                  <option value="in">in</option>
                  <option value="ft-in">ft/in</option>
                </select>
              </div>
              {heightUnit === 'ft-in' && (
                <input
                  type="number"
                  placeholder="inches"
                  value={heightInches}
                  onChange={(e) => setHeightInches(e.target.value)}
                  className="mt-2 w-full px-4 py-3.5 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-neon-green/50"
                  min={0}
                  max={11.9}
                  step="0.1"
                />
              )}
            </div>
            <div>
              <label className="text-sm text-white/70 mb-2 block">Weight</label>
              <div className="grid grid-cols-[1fr_96px] gap-2">
                <div className="relative">
                  <Weight className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="number"
                    placeholder={weightUnit === 'g' ? '65000' : weightUnit === 'lb' ? '143.3' : weightUnit === 'st' ? '10.2' : '65'}
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-neon-green/50"
                    step="0.1"
                    required
                  />
                </div>
                <select
                  value={weightUnit}
                  onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                  className="rounded-xl glass px-3 py-3.5 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-neon-green/50"
                >
                  <option value="kg">kg</option>
                  <option value="g">g</option>
                  <option value="lb">lb</option>
                  <option value="st">st</option>
                </select>
              </div>
            </div>
            <button type="submit" className="btn-neon w-full">
              Calculate BMI
            </button>
          </form>

          {/* BMI scale */}
          <div className="mt-8">
            <div className="flex h-3 rounded-full overflow-hidden">
              <div className="flex-1 bg-blue-500" />
              <div className="flex-1 bg-neon-green" />
              <div className="flex-1 bg-yellow-400" />
              <div className="flex-1 bg-orange-500" />
            </div>
            <div className="flex justify-between text-xs text-white/40 mt-2">
              <span>Underweight</span>
              <span>Healthy</span>
              <span>Overweight</span>
              <span>Obese</span>
            </div>
          </div>
        </motion.div>

        {/* Result */}
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.5 }}
              className="glass-card p-8"
            >
              <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Heart className="w-5 h-5" style={{ color: result.color }} />
                Your Result
              </h2>

              {/* Score */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="text-6xl font-extrabold mb-2"
                  style={{ color: result.color, textShadow: `0 0 30px ${result.color}60` }}
                >
                  {result.score}
                </motion.div>
                <span
                  className="px-4 py-1.5 rounded-full text-sm font-semibold"
                  style={{ background: `${result.color}20`, color: result.color }}
                >
                  {result.category}
                </span>
              </div>

              {/* Suggestions */}
              <div>
                <h3 className="text-sm font-semibold text-white/80 mb-4 flex items-center gap-2">
                  <Apple className="w-4 h-4 text-neon-green" />
                  Healthy Suggestions
                </h3>
                <ul className="space-y-3">
                  {result.suggestions.map((s, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="flex items-start gap-3 text-sm text-white/70"
                    >
                      <Activity className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: result.color }} />
                      {s}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card p-8 flex flex-col items-center justify-center text-center"
            >
              <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mb-4">
                <Calculator className="w-10 h-10 text-white/30" />
              </div>
              <p className="text-white/50">Enter your height and weight to see your BMI score, category, and personalized health tips.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageWrapper>
  );
}
